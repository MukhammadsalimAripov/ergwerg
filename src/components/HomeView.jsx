import React from 'react';
import AlbumCover from './AlbumCover';
import TrackList from './TrackList';
import { PauseIcon, PlayIcon, SparkleIcon } from './Icons';

export default function HomeView({
  t,
  tracks,
  playlists,
  artists,
  selectedMood,
  onSelectMood,
  isVibeActive,
  isPlaying,
  currentTrackId,
  likedIds,
  onToggleVibe,
  onPlayTrack,
  onPlayPlaylist,
  onOpenPlaylist,
  onOpenArtist,
  onToggleLike,
  onOpenPlaylistPicker,
}) {
  const moods = [
    { id: 'all', label: t.moodAll },
    { id: 'energy', label: t.moodEnergy },
    { id: 'chill', label: t.moodChill },
    { id: 'focus', label: t.moodFocus },
    { id: 'night', label: t.moodNight },
  ];

  const visibleTracks =
    selectedMood === 'all'
      ? tracks
      : tracks.filter((tr) => tr.mood === selectedMood);

  return (
    <div>
      {/* Yandex Music inspired My Vibe Hero */}
      <section className="vibe-hero">
        <div>
          <div className="vibe-tag">
            <SparkleIcon size={13} />
            <span>{t.vibeTag}</span>
          </div>
          <h1 className="vibe-title">{t.vibeTitle}</h1>
          <p className="vibe-subtitle">{t.vibeSub}</p>

          <div className="vibe-actions">
            <button
              type="button"
              className="vibe-play-btn"
              onClick={onToggleVibe}
            >
              {isVibeActive && isPlaying ? (
                <PauseIcon size={18} />
              ) : (
                <PlayIcon size={18} />
              )}
              <span>
                {isVibeActive && isPlaying ? t.pauseVibe : t.playVibe}
              </span>
            </button>

            {moods.map((m) => (
              <button
                key={m.id}
                type="button"
                className={`mood-chip ${selectedMood === m.id ? 'active' : ''}`}
                onClick={() => onSelectMood(m.id)}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>

        <div className="vibe-orb-wrap">
          <div
            className={`vibe-orb ${isPlaying ? 'playing' : ''}`}
            onClick={onToggleVibe}
            role="button"
            tabIndex={0}
            aria-label={t.playVibe}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') onToggleVibe();
            }}
            style={{ cursor: 'pointer' }}
          >
            <div className="vibe-orb-inner">
              {isVibeActive && isPlaying ? (
                <PauseIcon size={30} />
              ) : (
                <PlayIcon size={30} />
              )}
              <span
                style={{
                  fontSize: '0.72rem',
                  fontWeight: 700,
                  color: 'var(--text-secondary)',
                }}
              >
                {moods.find((m) => m.id === selectedMood)?.label}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Spotify Quick Picks */}
      <div className="section-header">
        <h2 className="section-title">{t.quickPicks}</h2>
      </div>
      <div className="quick-grid">
        {tracks.slice(0, 6).map((track) => {
          const playingThis = track.id === currentTrackId && isPlaying;
          return (
            <div
              key={track.id}
              className={`quick-card ${playingThis ? 'playing' : ''}`}
              onClick={() => onPlayTrack(track, tracks)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter') onPlayTrack(track, tracks);
              }}
              style={{ cursor: 'pointer' }}
            >
              <AlbumCover
                colors={track.colors}
                motif={track.motif}
                size={56}
                radius={0}
              />
              <span className="quick-card-title">{track.title}</span>
              <span className="quick-play-fab">
                {playingThis ? <PauseIcon size={16} /> : <PlayIcon size={16} />}
              </span>
            </div>
          );
        })}
      </div>

      {/* Made For You Playlists */}
      <div className="section-header">
        <h2 className="section-title">{t.madeForYou}</h2>
      </div>
      <div className="cards-grid">
        {playlists.map((pl) => (
          <div
            key={pl.id}
            className="media-card"
            onClick={() => onOpenPlaylist(pl.id)}
          >
            <div className="media-cover-wrap">
              <AlbumCover
                colors={pl.colors}
                motif={pl.motif}
                size="100%"
                radius={12}
              />
              <button
                type="button"
                className="card-play-fab"
                aria-label={`${pl.title} ijro etish`}
                onClick={(e) => {
                  e.stopPropagation();
                  onPlayPlaylist(pl);
                }}
              >
                <PlayIcon size={20} />
              </button>
            </div>
            <div className="media-title">{pl.title}</div>
            <div className="media-sub">{pl.description}</div>
          </div>
        ))}
      </div>

      {/* Popular Tracks */}
      <div className="section-header">
        <h2 className="section-title">{t.popularTracks}</h2>
      </div>
      <TrackList
        t={t}
        tracks={visibleTracks}
        currentTrackId={currentTrackId}
        isPlaying={isPlaying}
        likedIds={likedIds}
        onPlayTrack={onPlayTrack}
        onToggleLike={onToggleLike}
        onOpenArtist={onOpenArtist}
        onOpenPlaylistPicker={onOpenPlaylistPicker}
      />

      {/* Artists */}
      <div className="section-header">
        <h2 className="section-title">{t.topArtists}</h2>
      </div>
      <div className="cards-grid">
        {artists.map((artist) => (
          <div
            key={artist.id}
            className="media-card"
            onClick={() => onOpenArtist(artist.id)}
          >
            <div className="artist-avatar-wrap">
              <AlbumCover
                colors={artist.colors}
                motif={artist.motif}
                size="100%"
                radius={999}
              />
            </div>
            <div className="media-title">{artist.name}</div>
            <div className="media-sub">
              {artist.genre} • {artist.listeners}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
