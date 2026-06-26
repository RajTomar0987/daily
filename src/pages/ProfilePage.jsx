import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import { updateProfile } from 'firebase/auth';
import { useAuth } from '../contexts/AuthContext';
import { useMediaLibrary } from '../contexts/MediaLibraryContext';
import { auth, db } from '../firebase/firebase';
import { usePageMeta } from '../hooks/usePageMeta';

const FALLBACK_IMAGE = '/images/poster-fallback.svg';
const LEGACY_WATCHLIST_KEY = 'dailyvine-watchlist-v2';
const LEGACY_CONTINUE_KEY = 'dailyvine-continue-watching-v1';

function readJson(key, fallback = []) {
  if (typeof window === 'undefined') return fallback;

  try {
    const parsed = JSON.parse(localStorage.getItem(key) || JSON.stringify(fallback));
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

function formatJoinDate(value) {
  if (!value) return 'Recently joined';

  return new Date(value).toLocaleDateString('en', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });
}

function buildLocalStats(watchlistItems = null, continueWatchingItems = null) {
  const watchlistIds = readJson('watchlist', []);
  const legacyWatchlist = watchlistItems || readJson(LEGACY_WATCHLIST_KEY, []);
  const continueWatching = continueWatchingItems || readJson(LEGACY_CONTINUE_KEY, []);

  const genreCounts = [...legacyWatchlist, ...continueWatching].reduce((accumulator, item) => {
    if (!item?.genre) return accumulator;
    accumulator[item.genre] = (accumulator[item.genre] || 0) + 1;
    return accumulator;
  }, {});

  const favoriteGenres = Object.entries(genreCounts)
    .sort((first, second) => second[1] - first[1])
    .slice(0, 3)
    .map(([genre]) => genre);

  const recentlyViewed = continueWatching
    .slice(0, 4)
    .map((item, index) => ({
      id: item.id || item.tmdbId || item.key || `recent-${index}`,
      title: item.title || 'Untitled',
      subtitle: [item.genre, item.year].filter(Boolean).join(' • ') || 'Recently viewed title',
      poster: item.poster || FALLBACK_IMAGE
    }));

  return {
    watchlistCount: Math.max(watchlistIds.length, legacyWatchlist.length),
    continueWatchingCount: continueWatching.length,
    favoriteGenres,
    recentlyViewed
  };
}

function ProfilePage() {
  const navigate = useNavigate();
  const { currentUser, logout, refreshCurrentUser } = useAuth();
  const { watchlist, continueWatching } = useMediaLibrary();
  const [profileData, setProfileData] = useState(null);
  const [displayName, setDisplayName] = useState('');
  const [selectedPhoto, setSelectedPhoto] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const joinDate = useMemo(
    () => formatJoinDate(currentUser?.metadata?.creationTime),
    [currentUser?.metadata?.creationTime]
  );

  usePageMeta({
    title: 'Profile',
    canonicalPath: '/profile'
  });

  useEffect(() => {
    const loadProfile = async () => {
      if (!currentUser?.uid) return;

      setLoading(true);
      setError('');

      try {
        const localStats = buildLocalStats(watchlist, continueWatching);
        const profileRef = doc(db, 'profiles', currentUser.uid);
        const snapshot = await getDoc(profileRef);
        const existingData = snapshot.exists() ? snapshot.data() : {};

        const mergedProfile = {
          displayName: currentUser.displayName || existingData.displayName || 'Dailyvine Member',
          photoURL: currentUser.photoURL || existingData.photoURL || '',
          favoriteGenres: localStats.favoriteGenres.length ? localStats.favoriteGenres : (existingData.favoriteGenres || []),
          recentlyViewed: localStats.recentlyViewed.length ? localStats.recentlyViewed : (existingData.recentlyViewed || []),
          watchlistCount: localStats.watchlistCount,
          continueWatchingCount: localStats.continueWatchingCount,
          email: currentUser.email || existingData.email || '',
          updatedAt: serverTimestamp()
        };

        await setDoc(profileRef, mergedProfile, { merge: true });

        setProfileData(mergedProfile);
        setDisplayName(mergedProfile.displayName);
        setSelectedPhoto(mergedProfile.photoURL || '');
      } catch (err) {
        setError('We could not load your profile right now. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
  }, [continueWatching, currentUser?.uid, currentUser?.displayName, currentUser?.photoURL, currentUser?.email, watchlist]);

  const handlePhotoChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setError('Please choose an image file for your profile picture.');
      return;
    }

    if (file.size > 900 * 1024) {
      setError('Please choose an image smaller than 900 KB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setSelectedPhoto(reader.result?.toString() || '');
      setError('');
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async (event) => {
    event.preventDefault();
    if (!currentUser?.uid || !auth.currentUser) return;

    setSaving(true);
    setMessage('');
    setError('');

    try {
      const nextDisplayName = displayName.trim() || 'Dailyvine Member';
      const nextPhotoURL = selectedPhoto || profileData?.photoURL || '';
      const profileRef = doc(db, 'profiles', currentUser.uid);
      const nextProfile = {
        displayName: nextDisplayName,
        photoURL: nextPhotoURL,
        favoriteGenres: profileData?.favoriteGenres || [],
        recentlyViewed: profileData?.recentlyViewed || [],
        watchlistCount: profileData?.watchlistCount || 0,
        continueWatchingCount: profileData?.continueWatchingCount || 0,
        email: currentUser.email || '',
        updatedAt: serverTimestamp()
      };

      await updateProfile(auth.currentUser, {
        displayName: nextDisplayName,
        photoURL: nextPhotoURL || null
      });

      await setDoc(profileRef, nextProfile, { merge: true });
      await refreshCurrentUser();

      setProfileData((current) => ({
        ...(current || {}),
        ...nextProfile
      }));
      setMessage('Your profile has been updated.');
    } catch (err) {
      setError('We could not save your profile changes. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleSignOut = async () => {
    try {
      await logout();
      navigate('/login', { replace: true });
    } catch (err) {
      setError('We could not sign you out right now. Please try again.');
    }
  };

  if (loading) {
    return (
      <section className="page-shell auth-status" aria-live="polite">
        <div className="loading-spinner" aria-hidden="true" />
        <div className="empty-state">Loading your profile...</div>
      </section>
    );
  }

  const avatarSource = selectedPhoto || profileData?.photoURL || currentUser?.photoURL || '';
  const avatarLetter = (displayName || currentUser?.displayName || currentUser?.email || 'D').charAt(0).toUpperCase();

  return (
    <section className="page-shell profile-page">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Your profile</p>
          <h1>Profile</h1>
        </div>
      </div>

      <section className="profile-hero-card">
        <div className="profile-hero-card__identity">
          <div className="profile-page__avatar-shell">
            {avatarSource ? (
              <img className="profile-page__avatar" src={avatarSource} alt={displayName || 'Profile'} />
            ) : (
              <div className="profile-page__avatar profile-page__avatar--fallback">{avatarLetter}</div>
            )}
          </div>

          <div className="profile-hero-card__copy">
            <p className="eyebrow">Dailyvine account</p>
            <h2>{displayName || currentUser?.displayName || 'Dailyvine Member'}</h2>
            <p className="detail-description">{currentUser?.email}</p>
            <div className="meta-line">
              <span className="meta-pill">Joined {joinDate}</span>
              <span className="meta-pill">{profileData?.watchlistCount || 0} saved titles</span>
              <span className="meta-pill">{profileData?.continueWatchingCount || 0} in progress</span>
            </div>
          </div>
        </div>

        <div className="profile-hero-card__actions">
          <button type="button" className="btn btn-secondary" onClick={handleSignOut}>Sign Out</button>
        </div>
      </section>

      <div className="profile-layout">
        <div className="profile-main">
          <section className="detail-section">
            <h2>Edit profile</h2>
            <p className="detail-description">Update your public Dailyvine identity while keeping the same premium experience across devices.</p>

            {error ? <p className="profile-feedback profile-feedback--error">{error}</p> : null}
            {message ? <p className="profile-feedback profile-feedback--success">{message}</p> : null}

            <form className="profile-form" onSubmit={handleSave}>
              <div className="profile-form__grid">
                <label className="profile-field">
                  <span>Display name</span>
                  <input
                    type="text"
                    value={displayName}
                    onChange={(event) => setDisplayName(event.target.value)}
                    placeholder="Display name"
                    maxLength={40}
                  />
                </label>

                <label className="profile-field">
                  <span>Email</span>
                  <input type="email" value={currentUser?.email || ''} disabled />
                </label>

                <label className="profile-field profile-field--full">
                  <span>Profile picture</span>
                  <input type="file" accept="image/*" onChange={handlePhotoChange} />
                </label>
              </div>

              <div className="profile-form__actions">
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </section>

          <section className="detail-section">
            <h2>Recently viewed</h2>
            {profileData?.recentlyViewed?.length ? (
              <div className="profile-recent-list">
                {profileData.recentlyViewed.map((item) => (
                  <article className="profile-recent-card" key={item.id}>
                    <img src={item.poster || FALLBACK_IMAGE} alt={item.title} />
                    <div>
                      <h3>{item.title}</h3>
                      <p>{item.subtitle}</p>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <p className="detail-description">Your recently viewed titles will appear here once your watching activity grows.</p>
            )}
          </section>
        </div>

        <aside className="profile-side">
          <section className="detail-panel">
            <h3>Account overview</h3>
            <div className="panel-list">
              <div>
                <span>Watchlist count</span>
                <p>{profileData?.watchlistCount || 0}</p>
              </div>
              <div>
                <span>Continue Watching count</span>
                <p>{profileData?.continueWatchingCount || 0}</p>
              </div>
              <div>
                <span>Email</span>
                <p>{currentUser?.email || 'Unavailable'}</p>
              </div>
              <div>
                <span>Join date</span>
                <p>{joinDate}</p>
              </div>
            </div>
          </section>

          <section className="detail-panel">
            <h3>Favorite genres</h3>
            {profileData?.favoriteGenres?.length ? (
              <div className="profile-chip-list">
                {profileData.favoriteGenres.map((genre) => (
                  <span key={genre} className="meta-pill">{genre}</span>
                ))}
              </div>
            ) : (
              <p className="detail-description">Your favorite genres will appear here once you build up some viewing history.</p>
            )}
          </section>
        </aside>
      </div>
    </section>
  );
}

export default ProfilePage;
