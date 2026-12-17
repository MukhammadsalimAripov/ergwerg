import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ARTISTS,
  INITIAL_PLAYLISTS,
  TRACKS,
  UI_TEXT,
} from './data/musicData';
import { audioEngine } from './utils/audioEngine';
import Sidebar from './components/Sidebar';
import TopBar from './components/TopBar';
import HomeView from './components/HomeView';
import SearchView from './components/SearchView';
import {
  ArtistDetailView,
  LibraryView,
  LikedView,
  PlaylistDetailView,
} from './components/DetailViews';
import RightPanel from './components/RightPanel';
import PlayerBar from './components/PlayerBar';
import FullScreenPlayer from './components/FullScreenPlayer';

const STORAGE_LIKED_KEY = 'sado_liked_tracks_v1';
const STORAGE_PLAYLISTS_KEY = 'sado_playlists_v1';

function loadStored(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [lang, setLang] = useState('uz');
  const t = UI_TEXT[lang];

  const [tracks, setTracks] = useState(TRACKS);
  const [playlists, setPlaylists] = useState(() =>
    loadStored(STORAGE_PLAYLISTS_KEY, INITIAL_PLAYLISTS),
  );
  const [likedIds, setLikedIds] = useState(() =>
    loadStored(STORAGE_LIKED_KEY, ['trk-1', 'trk-2', 'trk-4']),
  );

  // Navigation history stack
  const [history, setHistory] = useState([{ type: 'home' }]);
  const [historyIdx, setHistoryIdx] = useState(0);
  const activeView = history[historyIdx];

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedMood, setSelectedMood] = useState('all');

  // Playback state
  const [queue, setQueue] = useState(TRACKS);
  const [currentTrackId, setCurrentTrackId] = useState(TRACKS[0].id);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isVibeActive, setIsVibeActive] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [volume, setVolume] = useState(0.72);
  const [muted, setMuted] = useState(false);
  const [shuffle, setShuffle] = useState(false);
  const [repeatMode, setRepeatMode] = useState('all'); // 'off' | 'all' | 'one'

  // Panels & overlays
  const [rightPanelOpen, setRightPanelOpen] = useState(true);
  const [rightPanelTab, setRightPanelTab] = useState('queue'); // 'queue' | 'lyrics' | 'details'
  const [fullScreenOpen, setFullScreenOpen] = useState(false);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [newPlaylistName, setNewPlaylistName] = useState('');
  const [pickerState, setPickerState] = useState(null); // { trackId, x, y }

  const currentTrack = useMemo(
    () => tracks.find((tr) => tr.id === currentTrackId) || tracks[0],
    [tracks, currentTrackId],
  );

  // Persist user preferences
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_LIKED_KEY, JSON.stringify(likedIds));
    } catch {
      // ignore storage quota errors
    }
  }, [likedIds]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_PLAYLISTS_KEY, JSON.stringify(playlists));
    } catch {
      // ignore storage quota errors
    }
  }, [playlists]);

  const navigate = useCallback(
    (nextView) => {
      setHistory((prev) => {
        const current = prev[historyIdx];
        if (
          current?.type === nextView.type &&
          current?.id === nextView.id
        ) {
          return prev;
        }
        const sliced = prev.slice(0, historyIdx + 1);
        const updated = [...sliced, nextView];
        setHistoryIdx(updated.length - 1);
        return updated;
      });
    },
    [historyIdx],
  );

  const playTrack = useCallback(
    (track, sourceQueue = null, vibeMode = false) => {
      if (!track) return;
      if (sourceQueue && sourceQueue.length > 0) {
        setQueue(sourceQueue);
      }
      setIsVibeActive(vibeMode);

      if (track.id === currentTrackId) {
        if (isPlaying) {
          audioEngine.pause();
          setIsPlaying(false);
        } else {
          audioEngine.loadTrack(track, true);
          setIsPlaying(true);
        }
        return;
      }

      setCurrentTrackId(track.id);
      setCurrentTime(0);
      audioEngine.loadTrack(track, true);
      setIsPlaying(true);
    },
    [currentTrackId, isPlaying],
  );

  const handleNext = useCallback(() => {
    if (!queue.length) return;
    if (repeatMode === 'one') {
      audioEngine.seek(0);
      audioEngine.play();
      setIsPlaying(true);
      return;
    }

    const idx = queue.findIndex((tr) => tr.id === currentTrackId);
    let nextTrack = null;

    if (shuffle && queue.length > 1) {
      const candidates = queue.filter((tr) => tr.id !== currentTrackId);
      nextTrack = candidates[Math.floor(Math.random() * candidates.length)];
    } else if (idx >= 0 && idx < queue.length - 1) {
      nextTrack = queue[idx + 1];
    } else if (repeatMode === 'all') {
      nextTrack = queue[0];
    }

    if (nextTrack) {
      setCurrentTrackId(nextTrack.id);
      setCurrentTime(0);
      audioEngine.loadTrack(nextTrack, true);
      setIsPlaying(true);
    } else {
      audioEngine.pause();
      setIsPlaying(false);
    }
  }, [queue, repeatMode, shuffle, currentTrackId]);

  const handlePrev = useCallback(() => {
    if (!queue.length) return;
    if (currentTime > 4) {
      audioEngine.seek(0);
      return;
    }
    const idx = queue.findIndex((tr) => tr.id === currentTrackId);
    const prevIdx = idx > 0 ? idx - 1 : queue.length - 1;
    const prevTrack = queue[prevIdx];
    if (prevTrack) {
      setCurrentTrackId(prevTrack.id);
      setCurrentTime(0);
      audioEngine.loadTrack(prevTrack, true);
      setIsPlaying(true);
    }
  }, [queue, currentTrackId, currentTime]);

  // Keep audioEngine callbacks fresh
  const handleNextRef = useRef(handleNext);
  useEffect(() => {
    handleNextRef.current = handleNext;
  }, [handleNext]);

  useEffect(() => {
    audioEngine.setCallbacks({
      onTimeUpdate: (time) => setCurrentTime(time),
      onEnded: () => handleNextRef.current(),
    });
  }, []);

  // Spacebar play/pause shortcut
  const togglePlay = useCallback(() => {
    if (!currentTrack) return;
    if (isPlaying) {
      audioEngine.pause();
      setIsPlaying(false);
    } else {
      audioEngine.loadTrack(currentTrack, true);
      setIsPlaying(true);
    }
  }, [currentTrack, isPlaying]);

  useEffect(() => {
    const onKeyDown = (e) => {
      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (e.code === 'Space') {
        e.preventDefault();
        togglePlay();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [togglePlay]);

  // Close playlist picker on outside click
  useEffect(() => {
    if (!pickerState) return undefined;
    const close = () => setPickerState(null);
    window.addEventListener('click', close);
    return () => window.removeEventListener('click', close);
  }, [pickerState]);

  const handleToggleVibe = () => {
    const moodPool =
      selectedMood === 'all'
        ? tracks
        : tracks.filter((tr) => tr.mood === selectedMood);
    const pool = moodPool.length ? moodPool : tracks;

    if (isVibeActive && isPlaying) {
      audioEngine.pause();
      setIsPlaying(false);
      return;
    }

    if (isVibeActive && !isPlaying && currentTrack) {
      audioEngine.loadTrack(currentTrack, true);
      setIsPlaying(true);
      return;
    }

    const pick = pool[Math.floor(Math.random() * pool.length)];
    playTrack(pick, pool, true);
  };

  const handleSelectMood = (moodId) => {
    setSelectedMood(moodId);
    if (isVibeActive) {
      const moodPool =
        moodId === 'all' ? tracks : tracks.filter((tr) => tr.mood === moodId);
      if (moodPool.length) {
        playTrack(moodPool[0], moodPool, true);
      }
    }
  };

  const handleToggleLike = (trackId) => {
    setLikedIds((prev) =>
      prev.includes(trackId)
        ? prev.filter((id) => id !== trackId)
        : [trackId, ...prev],
    );
  };

  const handleSeek = (sec) => {
    audioEngine.seek(sec);
    setCurrentTime(sec);
  };

  const handleChangeVolume = (val) => {
    setVolume(val);
    setMuted(val === 0);
    audioEngine.setVolume(val, val === 0);
  };

  const handleToggleMute = () => {
    const nextMuted = !muted;
    setMuted(nextMuted);
    audioEngine.setVolume(volume, nextMuted);
  };

  const handleCycleRepeat = () => {
    setRepeatMode((prev) =>
      prev === 'off' ? 'all' : prev === 'all' ? 'one' : 'off',
    );
  };

  const handlePlayPlaylist = (playlist) => {
    const plTracks = playlist.trackIds
      .map((id) => tracks.find((tr) => tr.id === id))
      .filter(Boolean);
    if (plTracks.length > 0) {
      playTrack(plTracks[0], plTracks, false);
    }
  };

  const handleShufflePlay = (list) => {
    if (!list.length) return;
    setShuffle(true);
    const randomTrack = list[Math.floor(Math.random() * list.length)];
    playTrack(randomTrack, list, false);
  };

  const handleCreatePlaylist = (e) => {
    e.preventDefault();
    const title = newPlaylistName.trim();
    if (!title) return;
    const palettes = [
      ['#1ed760', '#0284c7', '#081c24'],
      ['#ff4d8d', '#ffcc00', '#241023'],
      ['#7c5cff', '#06b6d4', '#10142c'],
    ];
    const palette = palettes[playlists.length % palettes.length];
    const newPl = {
      id: `pl-${Date.now()}`,
      title,
      description: 'Shaxsiy pleylist',
      colors: palette,
      motif: 'aurora',
      trackIds: currentTrack ? [currentTrack.id] : [],
    };
    setPlaylists((prev) => [newPl, ...prev]);
    setNewPlaylistName('');
    setCreateModalOpen(false);
    navigate({ type: 'playlist', id: newPl.id });
  };

  const handleAddTrackToPlaylist = (playlistId, trackId) => {
    setPlaylists((prev) =>
      prev.map((pl) => {
        if (pl.id !== playlistId) return pl;
        if (pl.trackIds.includes(trackId)) return pl;
        return { ...pl, trackIds: [...pl.trackIds, trackId] };
      }),
    );
    setPickerState(null);
  };

  const handleRemoveFromPlaylist = (playlistId, trackId) => {
    setPlaylists((prev) =>
      prev.map((pl) =>
        pl.id === playlistId
          ? { ...pl, trackIds: pl.trackIds.filter((id) => id !== trackId) }
          : pl,
      ),
    );
  };

  const handleUploadLocalFiles = (files) => {
    files.forEach((file, idx) => {
      const url = URL.createObjectURL(file);
      const cleanName = file.name.replace(/\.[^/.]+$/, '');
      const tempAudio = new Audio(url);

      tempAudio.addEventListener('loadedmetadata', () => {
        const dur = Number.isFinite(tempAudio.duration)
          ? Math.round(tempAudio.duration)
          : 180;
        const newTrack = {
          id: `local-${Date.now()}-${idx}`,
          title: cleanName,
          artist: 'Lokal audio',
          artistId: null,
          album: 'Qurilmadan yuklangan',
          duration: dur,
          genre: 'Local MP3',
          mood: 'chill',
          colors: ['#1ed760', '#ffcc00', '#101418'],
          motif: 'waves',
          audioUrl: url,
          isLocal: true,
          lyrics: [],
        };
        setTracks((prev) => {
          const next = [newTrack, ...prev];
          if (idx === 0) {
            setQueue(next);
            setCurrentTrackId(newTrack.id);
            setCurrentTime(0);
            audioEngine.loadTrack(newTrack, true);
            setIsPlaying(true);
          }
          return next;
        });
      });
    });
  };

  const handleOpenPanelTab = (tabName) => {
    if (rightPanelOpen && rightPanelTab === tabName) {
      setRightPanelOpen(false);
    } else {
      setRightPanelTab(tabName);
      setRightPanelOpen(true);
    }
  };

  const likedTracks = useMemo(
    () => tracks.filter((tr) => likedIds.includes(tr.id)),
    [tracks, likedIds],
  );

  const activePlaylist = useMemo(() => {
    if (activeView.type !== 'playlist') return null;
    return playlists.find((pl) => pl.id === activeView.id) || null;
  }, [activeView, playlists]);

  const activePlaylistTracks = useMemo(() => {
    if (!activePlaylist) return [];
    return activePlaylist.trackIds
      .map((id) => tracks.find((tr) => tr.id === id))
      .filter(Boolean);
  }, [activePlaylist, tracks]);

  const activeArtist = useMemo(() => {
    if (activeView.type !== 'artist') return null;
    return ARTISTS.find((ar) => ar.id === activeView.id) || null;
  }, [activeView]);

  const activeArtistTracks = useMemo(() => {
    if (!activeArtist) return [];
    return tracks.filter((tr) => tr.artistId === activeArtist.id);
  }, [activeArtist, tracks]);

  const ambientColor = currentTrack?.colors?.[0] || '#7c5cff';

  return (
    <div className="app-shell">
      <div
        className={`workspace-grid ${rightPanelOpen ? 'with-right-panel' : ''}`}
      >
        <Sidebar
          t={t}
          activeView={activeView}
          onNavigate={navigate}
          playlists={playlists}
          likedCount={likedIds.length}
          onOpenCreatePlaylist={() => setCreateModalOpen(true)}
          onUploadLocalFiles={handleUploadLocalFiles}
        />

        <main className="main-pane">
          <div
            className="main-ambient-glow"
            style={{
              background: `radial-gradient(circle at 30% 0%, ${ambientColor}, transparent 70%)`,
            }}
          />

          <TopBar
            t={t}
            lang={lang}
            onChangeLang={setLang}
            searchQuery={searchQuery}
            onSearchChange={(val) => {
              setSearchQuery(val);
              if (activeView.type !== 'search') {
                navigate({ type: 'search' });
              }
            }}
            onFocusSearch={() => {
              if (activeView.type !== 'search') {
                navigate({ type: 'search' });
              }
            }}
            canGoBack={historyIdx > 0}
            canGoForward={historyIdx < history.length - 1}
            onBack={() => setHistoryIdx((i) => Math.max(0, i - 1))}
            onForward={() =>
              setHistoryIdx((i) => Math.min(history.length - 1, i + 1))
            }
          />

          <div className="main-scroll">
            {activeView.type === 'home' && (
              <HomeView
                t={t}
                tracks={tracks}
                playlists={playlists}
                artists={ARTISTS}
                selectedMood={selectedMood}
                onSelectMood={handleSelectMood}
                isVibeActive={isVibeActive}
                isPlaying={isPlaying}
                currentTrackId={currentTrackId}
                likedIds={likedIds}
                onToggleVibe={handleToggleVibe}
                onPlayTrack={(tr, list) => playTrack(tr, list, false)}
                onPlayPlaylist={handlePlayPlaylist}
                onOpenPlaylist={(id) => navigate({ type: 'playlist', id })}
                onOpenArtist={(id) => navigate({ type: 'artist', id })}
                onToggleLike={handleToggleLike}
                onOpenPlaylistPicker={(trackId, pos) =>
                  setPickerState({ trackId, ...pos })
                }
              />
            )}

            {activeView.type === 'search' && (
              <SearchView
                t={t}
                query={searchQuery}
                tracks={tracks}
                playlists={playlists}
                artists={ARTISTS}
                currentTrackId={currentTrackId}
                isPlaying={isPlaying}
                likedIds={likedIds}
                onPlayTrack={(tr, list) => playTrack(tr, list, false)}
                onToggleLike={handleToggleLike}
                onOpenArtist={(id) => navigate({ type: 'artist', id })}
                onOpenPlaylist={(id) => navigate({ type: 'playlist', id })}
                onPlayPlaylist={handlePlayPlaylist}
                onOpenPlaylistPicker={(trackId, pos) =>
                  setPickerState({ trackId, ...pos })
                }
                onSelectGenreFilter={(genre) => setSearchQuery(genre)}
              />
            )}

            {activeView.type === 'library' && (
              <LibraryView
                t={t}
                playlists={playlists}
                artists={ARTISTS}
                likedCount={likedIds.length}
                onOpenLiked={() => navigate({ type: 'liked' })}
                onOpenPlaylist={(id) => navigate({ type: 'playlist', id })}
                onPlayPlaylist={handlePlayPlaylist}
                onOpenArtist={(id) => navigate({ type: 'artist', id })}
                onOpenCreatePlaylist={() => setCreateModalOpen(true)}
              />
            )}

            {activeView.type === 'liked' && (
              <LikedView
                t={t}
                tracks={likedTracks}
                currentTrackId={currentTrackId}
                isPlaying={isPlaying}
                likedIds={likedIds}
                onPlayTrack={(tr, list) => playTrack(tr, list, false)}
                onPlayAll={(list) => playTrack(list[0], list, false)}
                onShuffleAll={handleShufflePlay}
                onToggleLike={handleToggleLike}
                onOpenArtist={(id) => navigate({ type: 'artist', id })}
                onOpenPlaylistPicker={(trackId, pos) =>
                  setPickerState({ trackId, ...pos })
                }
              />
            )}

            {activeView.type === 'playlist' && (
              <PlaylistDetailView
                t={t}
                playlist={activePlaylist}
                tracks={activePlaylistTracks}
                currentTrackId={currentTrackId}
                isPlaying={isPlaying}
                likedIds={likedIds}
                onPlayTrack={(tr, list) => playTrack(tr, list, false)}
                onPlayAll={(list) => playTrack(list[0], list, false)}
                onShuffleAll={handleShufflePlay}
                onToggleLike={handleToggleLike}
                onOpenArtist={(id) => navigate({ type: 'artist', id })}
                onOpenPlaylistPicker={(trackId, pos) =>
                  setPickerState({ trackId, ...pos })
                }
                onRemoveTrack={(trackId) =>
                  activePlaylist &&
                  handleRemoveFromPlaylist(activePlaylist.id, trackId)
                }
              />
            )}

            {activeView.type === 'artist' && (
              <ArtistDetailView
                t={t}
                artist={activeArtist}
                tracks={activeArtistTracks}
                currentTrackId={currentTrackId}
                isPlaying={isPlaying}
                likedIds={likedIds}
                onPlayTrack={(tr, list) => playTrack(tr, list, false)}
                onPlayAll={(list) => playTrack(list[0], list, false)}
                onToggleLike={handleToggleLike}
                onOpenPlaylistPicker={(trackId, pos) =>
                  setPickerState({ trackId, ...pos })
                }
              />
            )}
          </div>
        </main>

        {rightPanelOpen && (
          <RightPanel
            t={t}
            tab={rightPanelTab}
            onChangeTab={setRightPanelTab}
            currentTrack={currentTrack}
            currentTime={currentTime}
            isPlaying={isPlaying}
            queue={queue}
            onSelectTrack={(tr, list) => playTrack(tr, list, false)}
            onSeek={handleSeek}
            onOpenArtist={(id) => navigate({ type: 'artist', id })}
            onClose={() => setRightPanelOpen(false)}
          />
        )}
      </div>

      <PlayerBar
        t={t}
        currentTrack={currentTrack}
        isPlaying={isPlaying}
        currentTime={currentTime}
        volume={volume}
        muted={muted}
        shuffle={shuffle}
        repeatMode={repeatMode}
        isLiked={currentTrack ? likedIds.includes(currentTrack.id) : false}
        rightPanelOpen={rightPanelOpen}
        rightPanelTab={rightPanelTab}
        onTogglePlay={togglePlay}
        onPrev={handlePrev}
        onNext={handleNext}
        onSeek={handleSeek}
        onChangeVolume={handleChangeVolume}
        onToggleMute={handleToggleMute}
        onToggleShuffle={() => setShuffle((s) => !s)}
        onCycleRepeat={handleCycleRepeat}
        onToggleLike={handleToggleLike}
        onOpenPanelTab={handleOpenPanelTab}
        onOpenFullScreen={() => setFullScreenOpen(true)}
        onOpenArtist={(id) => navigate({ type: 'artist', id })}
      />

      {fullScreenOpen && (
        <FullScreenPlayer
          t={t}
          currentTrack={currentTrack}
          isPlaying={isPlaying}
          currentTime={currentTime}
          isLiked={currentTrack ? likedIds.includes(currentTrack.id) : false}
          onClose={() => setFullScreenOpen(false)}
          onTogglePlay={togglePlay}
          onPrev={handlePrev}
          onNext={handleNext}
          onSeek={handleSeek}
          onToggleLike={handleToggleLike}
        />
      )}

      {createModalOpen && (
        <div
          className="modal-backdrop"
          onClick={() => setCreateModalOpen(false)}
        >
          <form
            className="modal-card"
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleCreatePlaylist}
          >
            <h3 style={{ fontSize: '1.2rem', fontWeight: 800 }}>
              {t.createPlaylistTitle}
            </h3>
            <input
              type="text"
              className="modal-input"
              autoFocus
              value={newPlaylistName}
              onChange={(e) => setNewPlaylistName(e.target.value)}
              placeholder={t.playlistNamePlaceholder}
            />
            <div
              style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}
            >
              <button
                type="button"
                className="secondary-pill-btn"
                onClick={() => setCreateModalOpen(false)}
              >
                {t.cancel}
              </button>
              <button type="submit" className="primary-pill-btn">
                {t.create}
              </button>
            </div>
          </form>
        </div>
      )}

      {pickerState && (
        <div
          className="playlist-picker-menu"
          style={{
            left: Math.max(12, Math.min(window.innerWidth - 236, pickerState.x)),
            top: Math.max(12, Math.min(window.innerHeight - 240, pickerState.y)),
          }}
          onClick={(e) => e.stopPropagation()}
        >
          <div
            style={{
              padding: '6px 10px',
              fontSize: '0.72rem',
              fontWeight: 700,
              color: 'var(--text-muted)',
              textTransform: 'uppercase',
            }}
          >
            {t.addToPlaylist}
          </div>
          {playlists.map((pl) => (
            <button
              key={pl.id}
              type="button"
              className="picker-item"
              onClick={() =>
                handleAddTrackToPlaylist(pl.id, pickerState.trackId)
              }
            >
              + {pl.title}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
