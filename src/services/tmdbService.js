import axios from 'axios';

const TMDB_ACCESS_TOKEN = import.meta.env.VITE_TMDB_ACCESS_TOKEN
  || 'eyJhbGciOiJIUzI1NiJ9.eyJhdWQiOiJlZDEzMjJiMDUwMTM4NzNlYmE4ODZjNTM4OGZlN2ExZiIsIm5iZiI6MTc4MjQwOTY0MC4xMjk5OTk5LCJzdWIiOiI2YTNkNjlhN2MyZmJmNDcwMmI1MDVmMGMiLCJzY29wZXMiOlsiYXBpX3JlYWQiXSwidmVyc2lvbiI6MX0.87orrCXtwo7R9_Qv4s8EAVRbH_1LhvqAVYFiDfaKLqI';

const FALLBACK_IMAGE = '/images/poster-fallback.svg';
const cache = new Map();

export const TMDB_IMAGE_BASES = {
  poster: 'https://image.tmdb.org/t/p/w500',
  backdrop: 'https://image.tmdb.org/t/p/original',
  profile: 'https://image.tmdb.org/t/p/w185',
  profileLarge: 'https://image.tmdb.org/t/p/h632',
  gallery: 'https://image.tmdb.org/t/p/w780'
};

export const HOME_ROW_CONFIGS = [
  { title: 'Trending Movies', subtitle: 'Most watched this week', path: '/trending/movie/week', mediaType: 'movie', params: {}, count: 20 },
  { title: 'Popular Movies', subtitle: 'The films everyone is opening', path: '/movie/popular', mediaType: 'movie', params: {}, count: 20 },
  { title: 'Top Rated Movies', subtitle: 'Critic and audience favorites', path: '/movie/top_rated', mediaType: 'movie', params: {}, count: 20 },
  { title: 'Upcoming Movies', subtitle: 'Fresh arrivals on the horizon', path: '/movie/upcoming', mediaType: 'movie', params: {}, count: 20 },
  { title: 'Now Playing Movies', subtitle: 'Streaming and theatrical hits', path: '/movie/now_playing', mediaType: 'movie', params: {}, count: 20 },
  { title: 'Trending Anime', subtitle: 'Popular animated adventures', path: '/discover/movie', mediaType: 'movie', params: { with_genres: '16', sort_by: 'popularity.desc', page: 1 }, count: 20 },
  { title: 'Top Rated Anime', subtitle: 'Beloved anime classics', path: '/discover/movie', mediaType: 'movie', params: { with_genres: '16', sort_by: 'vote_average.desc', 'vote_count.gte': 80, page: 1 }, count: 20 },
  { title: 'Airing Anime', subtitle: 'TV anime currently airing', path: '/discover/tv', mediaType: 'tv', params: { with_genres: '16', sort_by: 'popularity.desc', page: 1 }, count: 20 },
  { title: 'Popular Anime Movies', subtitle: 'Anime favorites with big momentum', path: '/discover/movie', mediaType: 'movie', params: { with_genres: '16', sort_by: 'popularity.desc', page: 2 }, count: 20 },
  { title: 'Seasonal Anime', subtitle: 'Fresh seasonal picks', path: '/discover/movie', mediaType: 'movie', params: { with_genres: '16', sort_by: 'primary_release_date.desc', page: 1 }, count: 20 },
  { title: 'Trending TV Shows', subtitle: 'The buzziest series this week', path: '/trending/tv/week', mediaType: 'tv', params: {}, count: 20 },
  { title: 'Popular TV Shows', subtitle: 'Series everyone is watching', path: '/tv/popular', mediaType: 'tv', params: {}, count: 20 },
  { title: 'Top Rated TV Shows', subtitle: 'Critically acclaimed series', path: '/tv/top_rated', mediaType: 'tv', params: {}, count: 20 },
  { title: 'Airing Today', subtitle: 'New episodes airing now', path: '/tv/airing_today', mediaType: 'tv', params: {}, count: 20 },
  { title: 'On The Air', subtitle: 'Continuing series and fresh seasons', path: '/tv/on_the_air', mediaType: 'tv', params: {}, count: 20 }
];

export const CATALOG_CONFIGS = {
  movies: {
    title: 'Movies',
    eyebrow: 'Browse the catalog',
    rowTitle: 'Featured Movies',
    rowSubtitle: 'Popular picks from TMDB',
    path: '/discover/movie',
    mediaType: 'movie',
    params: { sort_by: 'popularity.desc', page: 1 }
  },
  tv: {
    title: 'TV Shows',
    eyebrow: 'Binge-worthy series',
    rowTitle: 'Popular Series',
    rowSubtitle: 'Fresh from TMDB',
    path: '/tv/popular',
    mediaType: 'tv',
    params: { page: 1 }
  },
  anime: {
    title: 'Anime',
    eyebrow: 'Animated stories',
    rowTitle: 'Anime Picks',
    rowSubtitle: 'Popular Japanese animation',
    path: '/discover/movie',
    mediaType: 'movie',
    params: { with_genres: '16', with_original_language: 'ja', sort_by: 'popularity.desc', page: 1 }
  }
};

const tmdbClient = axios.create({
  baseURL: 'https://api.themoviedb.org/3',
  headers: {
    Authorization: `Bearer ${TMDB_ACCESS_TOKEN}`
  }
});

function cacheKey(path, params) {
  return `${path}?${JSON.stringify(params || {})}`;
}

async function fetchCached(path, params = {}, cacheTtlMs = 1000 * 60 * 5) {
  const key = cacheKey(path, params);
  const cached = cache.get(key);

  if (cached && Date.now() - cached.timestamp < cacheTtlMs) {
    return cached.data;
  }

  const { data } = await tmdbClient.get(path, { params });
  cache.set(key, { data, timestamp: Date.now() });
  return data;
}

export function getImageUrl(path, type = 'poster') {
  if (!path) return FALLBACK_IMAGE;
  if (path.startsWith('http')) return path;
  return `${TMDB_IMAGE_BASES[type] || TMDB_IMAGE_BASES.poster}${path}`;
}

export function createMediaCard(item, fallbackMediaType) {
  const mediaType = item.media_type === 'tv' || fallbackMediaType === 'tv' ? 'tv' : 'movie';
  const releaseDate = item.release_date || item.first_air_date || '';

  return {
    id: item.id,
    tmdbId: item.id,
    key: `${mediaType}-${item.id}`,
    title: item.title || item.name || 'Untitled',
    description: item.overview || 'A premium cinematic experience.',
    genre: item.genres?.[0]?.name || (mediaType === 'tv' ? 'TV Show' : 'Movie'),
    year: releaseDate.slice(0, 4) || 'TBA',
    rating: item.vote_average?.toFixed?.(1) || 'N/A',
    poster: getImageUrl(item.poster || item.poster_path, 'poster'),
    backdrop: getImageUrl(item.backdrop || item.backdrop_path, 'backdrop'),
    mediaType
  };
}

export function createPersonCard(person) {
  const topCredit = person.known_for?.[0];

  return {
    id: person.id,
    key: `person-${person.id}`,
    name: person.name || 'Unknown Actor',
    image: getImageUrl(person.profile_path, 'profile'),
    knownForDepartment: person.known_for_department || 'Acting',
    popularity: Math.round(person.popularity || 0),
    knownFor: topCredit ? (topCredit.title || topCredit.name || 'Featured project') : 'Featured actor'
  };
}

function dedupeById(items) {
  const seen = new Set();
  return items.filter((item) => {
    const key = `${item.mediaType || item.media_type || 'person'}-${item.id}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

export async function fetchHomeRows() {
  const results = await Promise.all(
    HOME_ROW_CONFIGS.map(async (config) => {
      const data = await fetchCached(config.path, config.params);
      const items = (data.results || []).slice(0, config.count).map((item) => createMediaCard(item, config.mediaType));
      return {
        ...config,
        items,
        loading: false
      };
    })
  );

  return {
    rows: results,
    heroItems: results[0]?.items?.slice(0, 6) || [],
    catalog: dedupeById(results.flatMap((row) => row.items))
  };
}

export async function fetchCatalog(config) {
  const data = await fetchCached(config.path, config.params);
  return (data.results || []).slice(0, 18).map((item) => createMediaCard(item, config.mediaType));
}

export async function fetchTrendingSearches() {
  const [mediaData, peopleData] = await Promise.all([
    fetchCached('/trending/all/day'),
    fetchCached('/person/popular')
  ]);

  const titles = (mediaData.results || [])
    .filter((item) => item.media_type === 'movie' || item.media_type === 'tv')
    .slice(0, 5)
    .map((item) => item.title || item.name)
    .filter(Boolean);

  const actors = (peopleData.results || [])
    .slice(0, 5)
    .map((person) => person.name)
    .filter(Boolean);

  return [...new Set([...titles, ...actors])].slice(0, 8);
}

export async function searchMulti(query, page = 1) {
  const data = await fetchCached('/search/multi', {
    query,
    include_adult: false,
    page
  }, 1000 * 30);

  const results = data.results || [];
  const titles = results
    .filter((item) => item.media_type === 'movie' || item.media_type === 'tv')
    .map((item) => createMediaCard(item, item.media_type));
  const people = results
    .filter((item) => item.media_type === 'person')
    .map(createPersonCard);

  return {
    page: data.page || page,
    totalPages: Math.min(data.total_pages || page, 20),
    titles,
    people
  };
}

export async function fetchSearchSuggestions(query) {
  const [searchData, trending] = await Promise.all([
    query.trim() ? searchMulti(query, 1) : Promise.resolve({ titles: [], people: [] }),
    fetchTrendingSearches()
  ]);

  return {
    trending,
    suggestions: [
      ...searchData.titles.slice(0, 4).map((item) => ({
        id: item.id,
        key: item.key,
        title: item.title,
        subtitle: `${item.genre} • ${item.year}`,
        mediaType: item.mediaType,
        type: 'title'
      })),
      ...searchData.people.slice(0, 4).map((person) => ({
        id: person.id,
        key: person.key,
        title: person.name,
        subtitle: `${person.knownForDepartment} • ${person.knownFor}`,
        mediaType: 'person',
        type: 'person'
      }))
    ]
  };
}

export async function fetchMediaDetail(mediaType, id) {
  const [details, credits, videos, images, recommendations, similar, reviews, providers] = await Promise.all([
    fetchCached(`/${mediaType}/${id}`),
    fetchCached(`/${mediaType}/${id}/credits`),
    fetchCached(`/${mediaType}/${id}/videos`),
    fetchCached(`/${mediaType}/${id}/images`),
    fetchCached(`/${mediaType}/${id}/recommendations`),
    fetchCached(`/${mediaType}/${id}/similar`),
    fetchCached(`/${mediaType}/${id}/reviews`),
    fetchCached(`/${mediaType}/${id}/watch/providers`)
  ]);

  const videoResults = videos.results || [];
  const officialTrailer = videoResults.find((video) => video.site === 'YouTube' && video.type === 'Trailer' && video.official);
  const cast = (credits.cast || []).slice(0, 16).map((person) => ({
    ...person,
    image: getImageUrl(person.profile_path, 'profile')
  }));

  return {
    movie: {
      ...details,
      id: details.id,
      title: details.title || details.name,
      tagline: details.tagline,
      overview: details.overview,
      runtime: details.runtime || details.episode_run_time?.[0],
      release_date: details.release_date || details.first_air_date,
      vote_average: details.vote_average,
      genres: details.genres || [],
      production_companies: details.production_companies || [],
      spoken_languages: details.spoken_languages || [],
      production_countries: details.production_countries || [],
      poster: getImageUrl(details.poster_path, 'poster'),
      backdrop: getImageUrl(details.backdrop_path, 'backdrop'),
      year: (details.release_date || details.first_air_date || '').slice(0, 4) || 'TBA',
      genre: details.genres?.[0]?.name || 'Drama',
      belongs_to_collection: details.belongs_to_collection || null,
      budget: details.budget,
      revenue: details.revenue,
      status: details.status,
      homepage: details.homepage,
      imdb_id: details.imdb_id,
      original_language: details.original_language,
      mediaType
    },
    cast,
    crew: credits.crew || [],
    trailer: officialTrailer || videoResults[0] || null,
    trailers: videoResults.filter((video) => video.site === 'YouTube').slice(0, 4),
    gallery: (images.backdrops || []).slice(0, 10),
    recommendations: (recommendations.results || []).slice(0, 10).map((item) => createMediaCard(item, mediaType)),
    similar: (similar.results || []).slice(0, 10).map((item) => createMediaCard(item, mediaType)),
    reviews: (reviews.results || []).slice(0, 3),
    watchProviders: (providers.results?.US?.flatrate || providers.results?.US?.rent || providers.results?.US?.buy || []).slice(0, 6)
  };
}

function mapCredit(credit) {
  return {
    ...createMediaCard(credit, credit.media_type),
    character: credit.character || credit.job || 'Featured role',
    releaseDate: credit.release_date || credit.first_air_date || '',
    mediaType: credit.media_type === 'tv' ? 'tv' : 'movie'
  };
}

export async function fetchPersonDetail(personId) {
  const [details, combinedCredits, externalIds, images, popularPeople] = await Promise.all([
    fetchCached(`/person/${personId}`),
    fetchCached(`/person/${personId}/combined_credits`),
    fetchCached(`/person/${personId}/external_ids`),
    fetchCached(`/person/${personId}/images`),
    fetchCached('/person/popular')
  ]);

  const actingCredits = (combinedCredits.cast || [])
    .filter((credit) => credit.media_type === 'movie' || credit.media_type === 'tv')
    .sort((first, second) => new Date(second.release_date || second.first_air_date || 0) - new Date(first.release_date || first.first_air_date || 0));

  const movieCredits = actingCredits.filter((credit) => credit.media_type === 'movie').map(mapCredit);
  const tvCredits = actingCredits.filter((credit) => credit.media_type === 'tv').map(mapCredit);
  const alsoAppearsIn = actingCredits.slice(0, 20).map(mapCredit);

  return {
    person: {
      ...details,
      image: getImageUrl(details.profile_path, 'profileLarge'),
      knownForDepartment: details.known_for_department || 'Acting'
    },
    knownFor: actingCredits.slice(0, 10).map(mapCredit),
    popularMovies: movieCredits.slice(0, 10),
    popularTVShows: tvCredits.slice(0, 10),
    movieCredits,
    tvCredits,
    alsoAppearsIn,
    profiles: {
      instagram: externalIds.instagram_id ? `https://www.instagram.com/${externalIds.instagram_id}/` : '',
      facebook: externalIds.facebook_id ? `https://www.facebook.com/${externalIds.facebook_id}/` : '',
      x: externalIds.twitter_id ? `https://x.com/${externalIds.twitter_id}` : ''
    },
    gallery: (images.profiles || []).slice(0, 8).map((image) => getImageUrl(image.file_path, 'profileLarge')),
    similarActors: (popularPeople.results || [])
      .filter((person) => person.id !== Number(personId) && person.known_for_department === (details.known_for_department || 'Acting'))
      .slice(0, 10)
      .map(createPersonCard)
  };
}
