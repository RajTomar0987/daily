export const ROUTES = {
  home: '/home',
  movies: '/movies',
  anime: '/anime',
  tvShows: '/tvshows',
  search: '/search',
  login: '/login',
  signup: '/signup',
  profile: '/profile',
  watchlist: '/watchlist',
  continueWatching: '/continue-watching',
  actor: (id) => `/actor/${id}`,
  mediaDetail: (mediaType, id) => `/${mediaType}/${id}`,
  offline: '/offline'
};
