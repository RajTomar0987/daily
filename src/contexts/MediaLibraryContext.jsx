import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useAuth } from './AuthContext';
import {
  getMediaDocumentId,
  removeWatchlistItem,
  saveContinueWatchingItem,
  saveWatchlistItem,
  subscribeToContinueWatching,
  subscribeToWatchlist,
  toLibraryItem
} from '../services/mediaLibraryService';

const MediaLibraryContext = createContext(null);

function persistLocalMirrors(watchlist, continueWatching) {
  if (typeof window === 'undefined') return;

  localStorage.setItem('watchlist', JSON.stringify(watchlist.map((item) => Number(item.tmdbId))));
  localStorage.setItem('dailyvine-watchlist-v2', JSON.stringify(watchlist));
  localStorage.setItem('dailyvine-continue-watching-v1', JSON.stringify(continueWatching));
}

export function MediaLibraryProvider({ children }) {
  const { currentUser, initializing } = useAuth();
  const [watchlist, setWatchlist] = useState([]);
  const [continueWatching, setContinueWatching] = useState([]);
  const [libraryLoading, setLibraryLoading] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    if (initializing) return undefined;

    if (!currentUser?.uid) {
      setWatchlist([]);
      setContinueWatching([]);
      setLibraryLoading(false);
      return undefined;
    }

    setLibraryLoading(true);
    let remainingStreams = 2;

    const markReady = () => {
      remainingStreams -= 1;
      if (remainingStreams <= 0) {
        setLibraryLoading(false);
      }
    };

    const unsubscribeWatchlist = subscribeToWatchlist(
      currentUser.uid,
      (items) => {
        setWatchlist(items);
        markReady();
      },
      () => {
        markReady();
      }
    );

    const unsubscribeContinue = subscribeToContinueWatching(
      currentUser.uid,
      (items) => {
        setContinueWatching(items);
        markReady();
      },
      () => {
        markReady();
      }
    );

    return () => {
      unsubscribeWatchlist();
      unsubscribeContinue();
    };
  }, [currentUser?.uid, initializing]);

  useEffect(() => {
    if (!currentUser?.uid) return;
    persistLocalMirrors(watchlist, continueWatching);
  }, [watchlist, continueWatching, currentUser?.uid]);

  useEffect(() => {
    if (!toast) return undefined;

    const timeout = window.setTimeout(() => {
      setToast(null);
    }, 2400);

    return () => window.clearTimeout(timeout);
  }, [toast]);

  const showToast = useCallback((message) => {
    setToast({
      id: Date.now(),
      message
    });
  }, []);

  const watchlistKeys = useMemo(
    () => new Set(watchlist.map((item) => item.docId || getMediaDocumentId(item.mediaType, item.tmdbId || item.id))),
    [watchlist]
  );

  const isWatchlisted = useCallback(
    (item) => watchlistKeys.has(getMediaDocumentId(item.mediaType || item.media_type, item.tmdbId || item.id)),
    [watchlistKeys]
  );

  const toggleWatchlist = useCallback(async (item) => {
    if (!currentUser?.uid) {
      return { requiresAuth: true };
    }

    const normalizedItem = toLibraryItem(item);
    const exists = watchlistKeys.has(normalizedItem.docId);
    const previousWatchlist = watchlist;

    setWatchlist((currentItems) => (
      exists
        ? currentItems.filter((entry) => entry.docId !== normalizedItem.docId)
        : [normalizedItem, ...currentItems.filter((entry) => entry.docId !== normalizedItem.docId)]
    ));

    showToast(exists ? 'Removed from Watchlist' : 'Added to Watchlist');

    try {
      if (exists) {
        await removeWatchlistItem(currentUser.uid, normalizedItem);
      } else {
        await saveWatchlistItem(currentUser.uid, normalizedItem);
      }

      return { saved: !exists };
    } catch (error) {
      setWatchlist(previousWatchlist);
      showToast('We could not update your Watchlist right now');
      return { error: true };
    }
  }, [currentUser?.uid, showToast, watchlist, watchlistKeys]);

  const recordContinueWatching = useCallback(async (item) => {
    if (!currentUser?.uid) return { skipped: true };

    const normalizedItem = {
      ...toLibraryItem(item),
      lastOpenedAtMs: Date.now()
    };

    setContinueWatching((currentItems) => [
      normalizedItem,
      ...currentItems.filter((entry) => entry.docId !== normalizedItem.docId)
    ].slice(0, 20));

    try {
      await saveContinueWatchingItem(currentUser.uid, normalizedItem);
      return { saved: true };
    } catch (error) {
      return { error: true };
    }
  }, [currentUser?.uid]);

  const value = {
    watchlist,
    continueWatching,
    libraryLoading,
    isWatchlisted,
    toggleWatchlist,
    recordContinueWatching
  };

  return (
    <MediaLibraryContext.Provider value={value}>
      {children}
      {toast ? (
        <div className="toast-viewport" aria-live="polite">
          <div className="app-toast">{toast.message}</div>
        </div>
      ) : null}
    </MediaLibraryContext.Provider>
  );
}

export function useMediaLibrary() {
  const context = useContext(MediaLibraryContext);

  if (!context) {
    throw new Error('useMediaLibrary must be used within MediaLibraryProvider');
  }

  return context;
}
