import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc
} from 'firebase/firestore';
import { db } from '../firebase/firebase';

const FALLBACK_IMAGE = '/images/poster-fallback.svg';

function usersCollection(userId, collectionName) {
  return collection(db, 'users', userId, collectionName);
}

export function getMediaDocumentId(mediaType, tmdbId) {
  return `${mediaType}-${Number(tmdbId)}`;
}

export function toLibraryItem(item = {}) {
  const mediaType = item.mediaType || item.media_type || 'movie';
  const tmdbId = Number(item.tmdbId || item.id);
  const releaseDate = item.release_date || item.first_air_date || item.releaseDate || '';
  const title = item.title || item.name || 'Untitled';

  return {
    docId: getMediaDocumentId(mediaType, tmdbId),
    tmdbId,
    id: tmdbId,
    mediaType,
    title,
    poster: item.poster || item.poster_path || FALLBACK_IMAGE,
    backdrop: item.backdrop || item.backdrop_path || FALLBACK_IMAGE,
    description: item.description || item.overview || 'A premium cinematic experience.',
    genre: item.genre || item.genres?.[0]?.name || 'Drama',
    year: item.year || releaseDate.slice(0, 4) || 'TBA',
    rating: item.rating || item.vote_average?.toFixed?.(1) || 'N/A'
  };
}

export function subscribeToWatchlist(userId, onData, onError) {
  const watchlistQuery = query(
    usersCollection(userId, 'watchlist'),
    orderBy('savedAtMs', 'desc')
  );

  return onSnapshot(
    watchlistQuery,
    (snapshot) => onData(snapshot.docs.map((entry) => entry.data())),
    onError
  );
}

export function subscribeToContinueWatching(userId, onData, onError) {
  const continueWatchingQuery = query(
    usersCollection(userId, 'continueWatching'),
    orderBy('lastOpenedAtMs', 'desc'),
    limit(20)
  );

  return onSnapshot(
    continueWatchingQuery,
    (snapshot) => onData(snapshot.docs.map((entry) => entry.data())),
    onError
  );
}

export async function saveWatchlistItem(userId, item) {
  const normalizedItem = toLibraryItem(item);

  await setDoc(
    doc(db, 'users', userId, 'watchlist', normalizedItem.docId),
    {
      ...normalizedItem,
      savedAt: serverTimestamp(),
      savedAtMs: Date.now()
    },
    { merge: true }
  );

  return normalizedItem;
}

export async function removeWatchlistItem(userId, item) {
  const normalizedItem = toLibraryItem(item);
  await deleteDoc(doc(db, 'users', userId, 'watchlist', normalizedItem.docId));
  return normalizedItem;
}

export async function saveContinueWatchingItem(userId, item) {
  const normalizedItem = toLibraryItem(item);
  const timestamp = Date.now();

  await setDoc(
    doc(db, 'users', userId, 'continueWatching', normalizedItem.docId),
    {
      docId: normalizedItem.docId,
      tmdbId: normalizedItem.tmdbId,
      id: normalizedItem.id,
      mediaType: normalizedItem.mediaType,
      poster: normalizedItem.poster,
      title: normalizedItem.title,
      backdrop: normalizedItem.backdrop,
      description: normalizedItem.description,
      genre: normalizedItem.genre,
      year: normalizedItem.year,
      rating: normalizedItem.rating,
      lastOpenedAt: serverTimestamp(),
      lastOpenedAtMs: timestamp
    },
    { merge: true }
  );

  const latestEntries = await getDocs(
    query(usersCollection(userId, 'continueWatching'), orderBy('lastOpenedAtMs', 'desc'), limit(21))
  );

  const overflowEntries = latestEntries.docs.slice(20);
  await Promise.all(overflowEntries.map((entry) => deleteDoc(entry.ref)));

  return {
    ...normalizedItem,
    lastOpenedAtMs: timestamp
  };
}
