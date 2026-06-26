const TMDB = {
  apiBase: 'https://api.themoviedb.org/3',
  imageBase: 'https://image.tmdb.org/t/p',
  language: 'en-US',
  cacheTtl: 1000 * 60 * 15
};

const STORAGE = {
  watchlist: 'dailyvine-watchlist-v2',
  continueWatching: 'dailyvine-continue-watching-v1',
  token: 'dailyvine-tmdb-token',
  apiKey: 'dailyvine-tmdb-api-key',
  cache: 'dailyvine-cache:'
};

const state = {
  genres: new Map(),
  catalog: [],
  sections: {},
  heroIndex: 0,
  heroTimer: null,
  heroProgressTimer: null,
  currentListing: []
};

document.addEventListener('DOMContentLoaded', initApp);

async function initApp() {
  persistCredentialsFromUrl();
  bindNavigation();
  bindAuthForms();
  showSkeletons();

  if (!hasTmdbCredentials()) {
    renderMissingCredentials();
    return;
  }

  try {
    await loadGenres();
    await routePage();
    bindGlobalSearch();
    updateProfileStats();
  } catch (error) {
    renderLoadError(error);
  }
}

async function routePage() {
  const page = document.body.dataset.page || 'home';
  const routes = {
    home: renderHome,
    movies: () => renderDiscoverPage('movies-grid', 'movie'),
    anime: () => renderDiscoverPage('anime-grid', 'anime'),
    tvshows: () => renderDiscoverPage('tvshows-grid', 'tv'),
    movie: renderDetailsPage,
    search: renderSearchPage,
    watchlist: renderWatchlist,
    profile: renderProfile,
    login: async () => {},
    signup: async () => {}
  };

  if (routes[page]) await routes[page]();
}

async function renderHome() {
  const [trending, popular, newReleases, topRated, action, comedy, horror, sciFi, anime, tvShows] = await Promise.all([
    getList('/trending/movie/week', { page: 1 }, 'movie'),
    getList('/movie/popular', { page: 1 }, 'movie'),
    getList('/movie/now_playing', { page: 1 }, 'movie'),
    getList('/movie/top_rated', { page: 1 }, 'movie'),
    getDiscoverGenre(28),
    getDiscoverGenre(35),
    getDiscoverGenre(27),
    getDiscoverGenre(878),
    getAnime(),
    getList('/tv/popular', { page: 1 }, 'tv')
  ]);

  state.sections = { trending, popular, newReleases, topRated, action, comedy, horror, sciFi, anime, tvShows };
  state.catalog = uniqueById([...trending, ...popular, ...newReleases, ...topRated, ...action, ...comedy, ...horror, ...sciFi, ...anime, ...tvShows, ...getWatchlistItems(), ...getContinueWatching()]);

  renderHero(trending.slice(0, 6));
  renderRows('home-rows', [
    ['Continue Watching', 'Pick up from your last plays', getContinueWatching()],
    ['Trending', 'Most watched this week', trending],
    ['Popular', 'The films everyone is opening', popular],
    ['New Releases', 'Fresh theatrical and streaming arrivals', newReleases],
    ['Top Rated', 'Critic and audience favorites', topRated],
    ['Action', 'High-impact stories and set pieces', action],
    ['Comedy', 'Sharp, warm, and easy to rewatch', comedy],
    ['Horror', 'Dark discoveries and midnight tension', horror],
    ['Sci-Fi', 'Future worlds and impossible questions', sciFi],
    ['Anime', 'Japanese animation and genre hits', anime],
    ['TV Shows', 'Series worth settling into', tvShows],
    ['Your Watchlist', 'Saved in this browser', getWatchlistItems()]
  ]);
}

async function renderDiscoverPage(targetId, mode) {
  const target = document.getElementById(targetId);
  if (!target) return;

  const endpoint = mode === 'tv' ? '/tv/popular' : '/discover/movie';
  const params = mode === 'anime'
    ? { sort_by: 'popularity.desc', with_genres: '16', with_original_language: 'ja', 'vote_count.gte': 80, page: 1 }
    : mode === 'movie'
      ? { sort_by: 'popularity.desc', page: 1 }
      : { page: 1 };
  const mediaType = mode === 'tv' ? 'tv' : 'movie';
  const items = await getList(endpoint, params, mediaType);

  state.currentListing = items;
  state.catalog = uniqueById([...state.catalog, ...items]);
  injectGenreFilter(target, items, mode);
  renderGrid(target, items);
}

async function renderSearchPage() {
  const input = document.getElementById('search-input');
  const genre = document.getElementById('genre-filter');
  const results = document.getElementById('search-results');
  if (!input || !genre || !results) return;

  const params = new URLSearchParams(window.location.search);
  input.value = params.get('q') || '';
  genre.innerHTML = genreOptions();

  const render = debounce(async () => {
    const query = input.value.trim();
    const selectedGenre = genre.value;
    const normalizedQuery = query.toLowerCase();
    let items = [];

    if (query) {
      items = await searchMovies(query);
    } else {
      items = await getList('/trending/movie/week', { page: 1 }, 'movie');
    }

    if (selectedGenre !== 'all') {
      items = items.filter((item) => item.genreIds.includes(Number(selectedGenre)));
    }

    if (normalizedQuery) {
      items = items.filter((item) => {
        const fields = `${item.title} ${item.genre} ${item.year}`.toLowerCase();
        return fields.includes(normalizedQuery);
      });
    }

    state.catalog = uniqueById([...state.catalog, ...items]);
    results.innerHTML = items.length ? items.map((item) => renderCard(item, query)).join('') : '<div class="empty-state">No titles matched your search.</div>';
    bindCards(results);
  }, 260);

  input.addEventListener('input', render);
  genre.addEventListener('change', render);
  await render();
}

async function renderDetailsPage() {
  const params = new URLSearchParams(window.location.search);
  const rawId = params.get('id') || '';
  const media = params.get('type') || (rawId.startsWith('tv-') ? 'tv' : 'movie');
  const id = rawId.replace(/^(movie|tv)-/, '');
  const target = document.getElementById('movie-detail');

  if (!target || !id) {
    target.innerHTML = '<div class="empty-state">Choose a title to view details.</div>';
    return;
  }

  const detail = await getDetails(media, id);
  const trailer = getTrailer(detail);
  const imdbId = detail.external_ids?.imdb_id || '';
  const director = getDirector(detail);
  const cast = (detail.credits?.cast || []).slice(0, 6).map((person) => person.name).join(', ') || 'Cast unavailable';
  const runtime = media === 'tv'
    ? `${detail.number_of_seasons || 1} season${detail.number_of_seasons === 1 ? '' : 's'}`
    : `${detail.runtime || 0} min`;
  const releaseYear = getYear(detail);
  const item = normalizeItem(detail, media);

  document.title = `${item.title} | Dailyvine.eu.org`;
  target.style.setProperty('--detail-image', `url('${imageUrl(detail.backdrop_path, 'original')}')`);
  target.innerHTML = `
    <div class="detail-layout">
      <img class="detail-poster" src="${imageUrl(detail.poster_path, 'w500')}" alt="${escapeHtml(item.title)} poster" loading="eager" decoding="async">
      <div class="detail-copy">
        <p class="eyebrow">${media === 'tv' ? 'Series' : 'Movie'} Details</p>
        <h1>${escapeHtml(item.title)}</h1>
        <div class="meta-line">
          <span class="meta-pill">${escapeHtml(item.genre)}</span>
          <span class="meta-pill">TMDB ${item.rating}</span>
          <span class="meta-pill">${releaseYear || 'TBA'}</span>
          <span class="meta-pill">${escapeHtml(runtime)}</span>
        </div>
        <p class="detail-description">${escapeHtml(item.description || 'No overview is available yet.')}</p>
        <div class="detail-facts">
          <div class="fact"><span>Story</span>${escapeHtml(item.description || 'No overview is available yet.')}</div>
          <div class="fact"><span>Cast</span>${escapeHtml(cast)}</div>
          <div class="fact"><span>${media === 'tv' ? 'Created By' : 'Director'}</span>${escapeHtml(director)}</div>
          <div class="fact"><span>Runtime</span>${escapeHtml(runtime)}</div>
          <div class="fact"><span>IMDb</span>${imdbId ? `<a href="https://www.imdb.com/title/${escapeHtml(imdbId)}/" target="_blank" rel="noreferrer">${escapeHtml(imdbId)}</a>` : `TMDB ${item.rating}`}</div>
          <div class="fact"><span>Genre</span>${escapeHtml(item.genre)}</div>
          <div class="fact"><span>Release Year</span>${releaseYear || 'TBA'}</div>
        </div>
        <div class="detail-actions">
          <button class="btn btn-primary" data-watch-now="${item.key}">Watch Now</button>
          <a class="btn btn-secondary" href="${trailer}" target="_blank" rel="noreferrer">Trailer</a>
          <button class="btn btn-secondary watchlist-toggle ${isSaved(item.key) ? 'is-saved' : ''}" data-watchlist="${item.key}">
            ${isSaved(item.key) ? 'In Watchlist' : 'Add to Watchlist'}
          </button>
        </div>
      </div>
    </div>
  `;

  const recommendations = normalizeList(detail.recommendations?.results || detail.similar?.results || [], media);
  state.catalog = uniqueById([...state.catalog, item, ...recommendations]);
  bindCards(target);
  renderRows('related-rows', [
    ['More Like This', 'Recommended by TMDB', recommendations]
  ]);
}

function renderWatchlist() {
  const target = document.getElementById('watchlist-grid');
  if (!target) return;
  const items = getWatchlistItems();
  target.innerHTML = items.length
    ? items.map(renderCard).join('')
    : '<div class="empty-state">Your watchlist is empty. Add titles from any card or detail page.</div>';
  bindCards(target);
}

async function renderProfile() {
  updateProfileStats();
  const [trending, topRated] = await Promise.all([
    getList('/trending/movie/week', { page: 1 }, 'movie'),
    getList('/movie/top_rated', { page: 1 }, 'movie')
  ]);
  state.catalog = uniqueById([...state.catalog, ...trending, ...topRated]);
  updateProfileStats();
  renderRows('profile-rows', [
    ['Recommended For You', 'Top-rated titles with strong audience scores', topRated],
    ['Continue Watching', 'Your saved queue', getWatchlistItems()],
    ['Trending Now', 'Fresh from TMDB', trending]
  ]);
}

function renderHero(items) {
  const hero = document.querySelector('[data-hero]');
  const dots = document.querySelector('[data-hero-dots]');
  if (!hero || !items.length) return;
  ensureHeroControls(hero);

  const draw = () => {
    const item = items[state.heroIndex % items.length];
    hero.classList.remove('is-ready');
    hero.style.setProperty('--hero-image', `url('${item.backdrop}')`);
    hero.querySelector('[data-hero-title]').textContent = item.title;
    hero.querySelector('[data-hero-description]').textContent = item.description || 'Stream the latest titles with a premium cinematic experience.';
    hero.querySelector('[data-hero-genre]').textContent = item.genre;
    hero.querySelector('[data-hero-rating]').textContent = `TMDB ${item.rating}`;
    hero.querySelector('[data-hero-year]').textContent = item.year || 'TBA';
    hero.querySelector('[data-hero-runtime]').textContent = item.mediaType === 'tv' ? 'Series' : 'Movie';
    hero.querySelector('[data-hero-watch]').href = itemUrl(item);
    hero.querySelector('[data-hero-trailer]').href = `search.html?q=${encodeURIComponent(item.title)}`;
    hero.querySelector('[data-hero-watch]').dataset.watchNowLink = item.key;

    if (dots) {
      dots.innerHTML = items.map((movie, index) => (
        `<button class="hero-dot ${index === state.heroIndex ? 'is-active' : ''}" data-hero-dot="${index}" aria-label="Show ${escapeHtml(movie.title)}"></button>`
      )).join('');
    }
    requestAnimationFrame(() => hero.classList.add('is-ready'));
    restartHeroProgress(hero);
  };

  dots?.addEventListener('click', (event) => {
    const dot = event.target.closest('[data-hero-dot]');
    if (!dot) return;
    state.heroIndex = Number(dot.dataset.heroDot);
    draw();
    restartHero(items, draw);
  });

  hero.querySelector('[data-hero-prev]')?.addEventListener('click', () => {
    state.heroIndex = (state.heroIndex - 1 + items.length) % items.length;
    draw();
    restartHero(items, draw);
  });

  hero.querySelector('[data-hero-next]')?.addEventListener('click', () => {
    state.heroIndex = (state.heroIndex + 1) % items.length;
    draw();
    restartHero(items, draw);
  });

  hero.querySelector('[data-hero-watch]')?.addEventListener('click', () => {
    const item = items[state.heroIndex % items.length];
    markContinueWatching(item);
  });

  draw();
  restartHero(items, draw);
}

function renderRows(targetId, rows) {
  const target = document.getElementById(targetId);
  if (!target) return;

  target.innerHTML = rows.map(([title, subtitle, items], index) => `
    <section class="content-row">
      <div class="section-heading">
        <div>
          <p class="eyebrow">${escapeHtml(subtitle)}</p>
          <h2>${escapeHtml(title)}</h2>
        </div>
        <a class="text-link" href="${sectionLink(title)}">See all</a>
      </div>
      <div class="row-shell">
        <button class="scroll-btn scroll-left" data-scroll-row="${index}" data-direction="-1" aria-label="Scroll ${escapeHtml(title)} left">&lsaquo;</button>
        <div class="movie-row" id="row-${index}">
          ${items.length ? items.map(renderCard).join('') : '<div class="empty-state">No saved titles yet.</div>'}
        </div>
        <button class="scroll-btn scroll-right" data-scroll-row="${index}" data-direction="1" aria-label="Scroll ${escapeHtml(title)} right">&rsaquo;</button>
      </div>
    </section>
  `).join('');

  bindCards(target);
  target.querySelectorAll('[data-scroll-row]').forEach((button) => {
    button.addEventListener('click', () => {
      document.getElementById(`row-${button.dataset.scrollRow}`)?.scrollBy({
        left: Number(button.dataset.direction) * 520,
        behavior: 'smooth'
      });
    });
  });
}

function renderGrid(target, items) {
  target.innerHTML = items.length ? items.map(renderCard).join('') : '<div class="empty-state">No titles found.</div>';
  bindCards(target);
}

function renderCard(item, query = '') {
  return `
    <article class="movie-card" data-card="${item.key}" tabindex="0" aria-label="Open ${escapeHtml(item.title)}">
      <div class="card-preview" style="background-image: url('${item.backdrop}')"></div>
      <img class="movie-poster" src="${item.poster}" alt="${escapeHtml(item.title)} poster" loading="lazy" decoding="async" width="342" height="513">
      <div class="card-top">
        <span class="quality-badge">${item.mediaType === 'tv' ? 'SERIES' : '4K'}</span>
        <span class="rating-badge">${item.rating}</span>
      </div>
      <div class="card-content">
        <h3 class="card-title">${highlightMatch(item.title, query)}</h3>
        <div class="card-meta">
          <span>${highlightMatch(item.year || 'TBA', query)}</span>
          <span>${highlightMatch(item.genre, query)}</span>
        </div>
        ${item.progress ? `<div class="watch-progress"><span style="width: ${item.progress}%"></span></div>` : ''}
      </div>
      <div class="card-hover">
        <p class="card-description">${escapeHtml(item.description || 'No overview available.')}</p>
        <div class="card-actions">
          <a class="icon-btn play-action" href="${itemUrl(item)}" data-watch-now="${item.key}" aria-label="Play ${escapeHtml(item.title)}">Play</a>
          <button class="icon-btn watchlist-toggle ${isSaved(item.key) ? 'is-saved' : ''}" data-watchlist="${item.key}" aria-label="Toggle watchlist for ${escapeHtml(item.title)}">${isSaved(item.key) ? 'Saved' : 'List'}</button>
          <a class="icon-btn info-action" href="${itemUrl(item)}" aria-label="More info for ${escapeHtml(item.title)}">Info</a>
        </div>
      </div>
    </article>
  `;
}

function bindCards(scope = document) {
  scope.querySelectorAll('[data-card]').forEach((card) => {
    card.addEventListener('click', (event) => {
      if (event.target.closest('a, button')) return;
      const item = findCatalogItem(card.dataset.card);
      if (item) window.location.href = itemUrl(item);
    });
    card.addEventListener('keydown', (event) => {
      if (event.key !== 'Enter') return;
      const item = findCatalogItem(card.dataset.card);
      if (item) window.location.href = itemUrl(item);
    });
  });

  scope.querySelectorAll('[data-watchlist]').forEach((button) => {
    button.addEventListener('click', (event) => {
      event.preventDefault();
      event.stopPropagation();
      const item = findCatalogItem(button.dataset.watchlist);
      if (!item) return;
      const saved = toggleWatchlist(item);
      button.classList.toggle('is-saved', saved);
      button.textContent = saved ? (button.classList.contains('btn') ? 'In Watchlist' : 'Saved') : (button.classList.contains('btn') ? 'Add to Watchlist' : '+');
      showToast(saved ? 'Added to watchlist.' : 'Removed from watchlist.');
      updateProfileStats();
      if (document.body.dataset.page === 'watchlist') renderWatchlist();
    });
  });

  scope.querySelectorAll('[data-watch-now]').forEach((control) => {
    control.addEventListener('click', () => {
      const item = findCatalogItem(control.dataset.watchNow);
      if (item) markContinueWatching(item);
    });
  });
}

function bindNavigation() {
  const topbar = document.querySelector('.topbar');
  const menuToggle = document.querySelector('[data-menu-toggle]');
  const currentPage = document.body.dataset.page || 'home';

  document.querySelectorAll('[data-nav]').forEach((link) => {
    link.classList.toggle('is-active', link.dataset.nav === currentPage);
  });

  menuToggle?.addEventListener('click', () => {
    document.body.classList.toggle('menu-open');
    menuToggle.setAttribute('aria-expanded', String(document.body.classList.contains('menu-open')));
  });

  window.addEventListener('scroll', () => {
    topbar?.classList.toggle('is-scrolled', window.scrollY > 10);
  }, { passive: true });
}

function bindGlobalSearch() {
  document.querySelectorAll('[data-global-search]').forEach((input) => {
    const box = ensureSuggestionsBox(input);
    const renderSuggestions = debounce(async () => {
      const query = input.value.trim();
      if (query.length < 2) {
        box.hidden = true;
        box.innerHTML = '';
        return;
      }
      const items = (await searchMovies(query)).slice(0, 6);
      state.catalog = uniqueById([...state.catalog, ...items]);
      box.innerHTML = items.length
        ? items.map((item) => `
          <a class="suggestion-item" href="${itemUrl(item)}">
            <img src="${item.poster}" alt="" loading="lazy" decoding="async">
            <span><strong>${highlightMatch(item.title, query)}</strong><small>${highlightMatch(item.year || 'TBA', query)} - ${highlightMatch(item.genre, query)}</small></span>
          </a>
        `).join('')
        : '<div class="suggestion-empty">No matches found</div>';
      box.hidden = false;
    }, 220);

    input.addEventListener('input', renderSuggestions);
    input.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' && input.value.trim()) {
        window.location.href = `search.html?q=${encodeURIComponent(input.value.trim())}`;
      }
      if (event.key === 'Escape') box.hidden = true;
    });
    document.addEventListener('click', (event) => {
      if (!event.target.closest('.nav-search')) box.hidden = true;
    });
  });
}

function bindAuthForms() {
  document.querySelectorAll('[data-auth-form]').forEach((form) => {
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      showToast('Demo account saved locally.');
      window.setTimeout(() => {
        window.location.href = 'profile.html';
      }, 650);
    });
  });
}

function injectGenreFilter(target, items, mode) {
  const shell = target.closest('.shell');
  if (!shell || shell.querySelector('[data-listing-filter]')) return;

  const available = new Set(items.flatMap((item) => item.genreIds));
  const filter = document.createElement('div');
  filter.className = 'listing-filter';
  filter.dataset.listingFilter = 'true';
  filter.innerHTML = `
    <label>
      <span>Genre</span>
      <select class="select-filter" data-genre-listing>
        <option value="all">All Genres</option>
        ${[...available].map((id) => `<option value="${id}">${escapeHtml(state.genres.get(id) || 'Other')}</option>`).join('')}
      </select>
    </label>
  `;
  shell.insertBefore(filter, target);

  filter.querySelector('[data-genre-listing]').addEventListener('change', (event) => {
    const value = event.target.value;
    const filtered = value === 'all' ? state.currentListing : state.currentListing.filter((item) => item.genreIds.includes(Number(value)));
    renderGrid(target, mode === 'anime' ? filtered.filter((item) => item.genreIds.includes(16)) : filtered);
  });
}

async function loadGenres() {
  const [movieGenres, tvGenres] = await Promise.all([
    api('/genre/movie/list'),
    api('/genre/tv/list')
  ]);
  [...(movieGenres.genres || []), ...(tvGenres.genres || [])].forEach((genre) => {
    state.genres.set(genre.id, genre.name);
  });
}

async function getList(endpoint, params, mediaType) {
  const data = await api(endpoint, params);
  return normalizeList(data.results || [], mediaType);
}

async function getAnime() {
  return getList('/discover/movie', {
    sort_by: 'popularity.desc',
    with_genres: '16',
    with_original_language: 'ja',
    'vote_count.gte': 80,
    page: 1
  }, 'movie');
}

async function getDiscoverGenre(genreId) {
  return getList('/discover/movie', {
    sort_by: 'popularity.desc',
    with_genres: String(genreId),
    'vote_count.gte': 120,
    page: 1
  }, 'movie');
}

async function searchMovies(query) {
  const data = await api('/search/movie', { query, include_adult: false, page: 1 });
  return normalizeList(data.results || [], 'movie');
}

async function getDetails(mediaType, id) {
  return api(`/${mediaType}/${id}`, {
    append_to_response: 'credits,videos,recommendations,similar,external_ids'
  });
}

async function api(path, params = {}) {
  const url = new URL(`${TMDB.apiBase}${path}`);
  const query = { language: TMDB.language, ...params };
  Object.entries(query).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') url.searchParams.set(key, value);
  });

  const apiKey = getTmdbApiKey();
  const token = getTmdbToken();
  if (apiKey && !token) url.searchParams.set('api_key', apiKey);

  const cacheKey = STORAGE.cache + url.toString();
  const cached = readCache(cacheKey);
  if (cached) return cached;

  const response = await fetch(url, {
    headers: token ? { Authorization: `Bearer ${token}` } : {}
  });

  if (!response.ok) {
    throw new Error(response.status === 401 ? 'TMDB rejected the configured API credentials.' : `TMDB request failed (${response.status}).`);
  }

  const data = await response.json();
  writeCache(cacheKey, data);
  return data;
}

function normalizeList(items, fallbackMediaType) {
  return uniqueById(items.filter((item) => item.poster_path && item.backdrop_path).map((item) => normalizeItem(item, item.media_type || fallbackMediaType)));
}

function normalizeItem(item, mediaType = 'movie') {
  const title = item.title || item.name || item.original_title || item.original_name || 'Untitled';
  const date = item.release_date || item.first_air_date || '';
  const genreIds = item.genre_ids || (item.genres || []).map((genre) => genre.id);
  const primaryGenre = (item.genres?.[0]?.name) || state.genres.get(genreIds[0]) || (genreIds.includes(16) ? 'Animation' : 'Movie');
  const key = `${mediaType}-${item.id}`;

  return {
    id: item.id,
    key,
    tmdbId: item.id,
    mediaType,
    title,
    description: item.overview || '',
    genre: primaryGenre,
    genreIds,
    rating: Number(item.vote_average || 0).toFixed(1),
    year: date ? date.slice(0, 4) : '',
    poster: imageUrl(item.poster_path, 'w500'),
    backdrop: imageUrl(item.backdrop_path, 'w1280'),
    popularity: item.popularity || 0
  };
}

function imageUrl(path, size) {
  if (!path) return 'images/poster-fallback.svg';
  return `${TMDB.imageBase}/${size}${path}`;
}

function getTrailer(detail) {
  const videos = detail.videos?.results || [];
  const trailer = videos.find((video) => video.site === 'YouTube' && video.type === 'Trailer') || videos.find((video) => video.site === 'YouTube');
  return trailer ? `https://www.youtube.com/watch?v=${trailer.key}` : `https://www.youtube.com/results?search_query=${encodeURIComponent((detail.title || detail.name || '') + ' trailer')}`;
}

function getDirector(detail) {
  if (detail.created_by?.length) return detail.created_by.map((person) => person.name).join(', ');
  const crew = detail.credits?.crew || [];
  return crew.find((person) => person.job === 'Director')?.name || crew.find((person) => person.department === 'Directing')?.name || 'Unavailable';
}

function getYear(item) {
  return (item.release_date || item.first_air_date || '').slice(0, 4);
}

function getWatchlist() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE.watchlist)) || [];
  } catch {
    return [];
  }
}

function getWatchlistItems() {
  return getWatchlist();
}

function getContinueWatching() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE.continueWatching)) || [];
  } catch {
    return [];
  }
}

function markContinueWatching(item) {
  const saved = getContinueWatching();
  const withoutCurrent = saved.filter((entry) => entry.key !== item.key);
  const next = [{ ...item, watchedAt: Date.now(), progress: item.progress || randomProgress(item.id) }, ...withoutCurrent].slice(0, 20);
  localStorage.setItem(STORAGE.continueWatching, JSON.stringify(next));
}

function isSaved(key) {
  return getWatchlist().some((item) => item.key === key);
}

function toggleWatchlist(item) {
  const saved = getWatchlist();
  const exists = saved.some((entry) => entry.key === item.key);
  const next = exists ? saved.filter((entry) => entry.key !== item.key) : [item, ...saved];
  localStorage.setItem(STORAGE.watchlist, JSON.stringify(next));
  return !exists;
}

function updateProfileStats() {
  const saved = getWatchlist();
  const watchlistCount = document.querySelector('[data-watchlist-count]');
  const moviesCount = document.querySelector('[data-movies-count]');
  const animeCount = document.querySelector('[data-anime-count]');
  if (watchlistCount) watchlistCount.textContent = saved.length;
  if (moviesCount) moviesCount.textContent = state.catalog.filter((item) => item.mediaType === 'movie').length;
  if (animeCount) animeCount.textContent = state.catalog.filter((item) => item.genreIds?.includes(16)).length;
}

function findCatalogItem(key) {
  return state.catalog.find((item) => item.key === key) || getWatchlist().find((item) => item.key === key);
}

function itemUrl(item) {
  const type = item.mediaType === 'tv' ? '&type=tv' : '';
  return `movie.html?id=${encodeURIComponent(item.id)}${type}`;
}

function sectionLink(title) {
  const map = {
    Trending: 'search.html?q=trending',
    Popular: 'movies.html',
    'Top Rated': 'search.html?q=top+rated',
    'New Releases': 'search.html?q=2026',
    Action: 'search.html?q=Action',
    Comedy: 'search.html?q=Comedy',
    Horror: 'search.html?q=Horror',
    'Sci-Fi': 'search.html?q=Sci-Fi',
    Anime: 'anime.html',
    'TV Shows': 'tvshows.html',
    'Your Watchlist': 'watchlist.html',
    'Continue Watching': 'watchlist.html'
  };
  return map[title] || 'movies.html';
}

function genreOptions() {
  return '<option value="all">All Genres</option>' + [...state.genres.entries()]
    .sort((a, b) => a[1].localeCompare(b[1]))
    .map(([id, name]) => `<option value="${id}">${escapeHtml(name)}</option>`)
    .join('');
}

function ensureSuggestionsBox(input) {
  const host = input.closest('.nav-search');
  let box = host?.querySelector('.search-suggestions');
  if (!box && host) {
    box = document.createElement('div');
    box.className = 'search-suggestions';
    box.hidden = true;
    host.appendChild(box);
  }
  return box || document.createElement('div');
}

function showSkeletons() {
  document.querySelectorAll('[data-skeleton]').forEach((target) => {
    const count = target.classList.contains('grid-layout') ? 12 : 7;
    target.innerHTML = `<div class="${target.classList.contains('grid-layout') ? 'skeleton-grid' : 'skeleton-row'}">` +
      Array.from({ length: count }, () => '<div class="skeleton-card"></div>').join('') +
      '</div>';
  });
}

function ensureHeroControls(hero) {
  if (!hero.querySelector('[data-hero-prev]')) {
    hero.insertAdjacentHTML('beforeend', `
      <button class="hero-arrow hero-arrow-prev" data-hero-prev aria-label="Previous featured title">Prev</button>
      <button class="hero-arrow hero-arrow-next" data-hero-next aria-label="Next featured title">Next</button>
      <div class="hero-progress" aria-hidden="true"><span data-hero-progress></span></div>
    `);
  }
}

function restartHeroProgress(hero) {
  const progress = hero.querySelector('[data-hero-progress]');
  if (!progress) return;
  progress.style.animation = 'none';
  progress.offsetHeight;
  progress.style.animation = 'heroProgress 5s linear both';
}

function renderMissingCredentials() {
  const setup = `
    <div class="empty-state setup-state">
      <h2>Connect TMDB to load real titles</h2>
      <p>Add your TMDB Read Access Token in <code>js/config.js</code>, or open this app with <code>?tmdb_token=YOUR_TOKEN</code>. A v3 key also works with <code>?tmdb_key=YOUR_KEY</code>.</p>
    </div>
  `;
  document.querySelectorAll('[data-skeleton], .grid-layout, #movie-detail').forEach((target) => {
    target.innerHTML = setup;
  });
}

function renderLoadError(error) {
  document.querySelectorAll('[data-skeleton], .grid-layout, #movie-detail').forEach((target) => {
    target.innerHTML = `<div class="empty-state">${escapeHtml(error.message)}</div>`;
  });
}

function showToast(message) {
  let toast = document.querySelector('.toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.className = 'toast';
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.classList.add('is-visible');
  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => toast.classList.remove('is-visible'), 1800);
}

function restartHero(items, draw) {
  clearInterval(state.heroTimer);
  state.heroTimer = setInterval(() => {
    state.heroIndex = (state.heroIndex + 1) % items.length;
    draw();
  }, 5000);
}

function debounce(callback, wait) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    return new Promise((resolve) => {
      timer = setTimeout(() => resolve(callback(...args)), wait);
    });
  };
}

function uniqueById(items) {
  const seen = new Set();
  return items.filter((item) => {
    if (!item?.key || seen.has(item.key)) return false;
    seen.add(item.key);
    return true;
  });
}

function highlightMatch(value, query) {
  const text = String(value || '');
  const trimmed = String(query || '').trim();
  if (!trimmed) return escapeHtml(text);
  const index = text.toLowerCase().indexOf(trimmed.toLowerCase());
  if (index < 0) return escapeHtml(text);
  const before = escapeHtml(text.slice(0, index));
  const match = escapeHtml(text.slice(index, index + trimmed.length));
  const after = escapeHtml(text.slice(index + trimmed.length));
  return `${before}<mark>${match}</mark>${after}`;
}

function randomProgress(seed) {
  const value = Number(String(seed).slice(-2)) || 37;
  return Math.min(92, Math.max(14, value));
}

function readCache(key) {
  try {
    const cached = JSON.parse(sessionStorage.getItem(key));
    if (!cached || Date.now() - cached.time > TMDB.cacheTtl) return null;
    return cached.data;
  } catch {
    return null;
  }
}

function writeCache(key, data) {
  try {
    sessionStorage.setItem(key, JSON.stringify({ time: Date.now(), data }));
  } catch {
    // Storage can be full or unavailable; fresh network data still works.
  }
}

function persistCredentialsFromUrl() {
  const params = new URLSearchParams(window.location.search);
  const token = params.get('tmdb_token');
  const apiKey = params.get('tmdb_key');
  if (token) localStorage.setItem(STORAGE.token, token);
  if (apiKey) localStorage.setItem(STORAGE.apiKey, apiKey);
}

function hasTmdbCredentials() {
  return Boolean(getTmdbToken() || getTmdbApiKey());
}

function getTmdbToken() {
  return localStorage.getItem(STORAGE.token) || window.DAILYVINE_CONFIG?.TMDB_ACCESS_TOKEN || '';
}

function getTmdbApiKey() {
  return localStorage.getItem(STORAGE.apiKey) || window.DAILYVINE_CONFIG?.TMDB_API_KEY || '';
}

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}
