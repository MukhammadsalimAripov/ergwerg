import React from 'react';
import AlbumCover from './AlbumCover';
import TrackList from './TrackList';
import { PlayIcon, ShuffleIcon, SparkleIcon } from './Icons';

export function PlaylistDetailView({
  t,
  playlist,
  tracks,
  currentTrackId,
  isPlaying,
  likedIds,
  onPlayTrack,
  onPlayAll,
  onShuffleAll,
  onToggleLike,
  onOpenArtist,
  onOpenPlaylistPicker,
  onRemoveTrack,
}) {
  if (!playlist) return null;

  return (
    <div>
      <div className="detail-hero">
        <AlbumCover
          colors={playlist.colors}
          motif={playlist.motif}
          size={168}
          radius={16}
        />
        <div>
          <div className="detail-type">{t.playlists}</div>
          <h1 className="detail-title">{playlist.title}</h1>
          <p className="detail-desc">
            {playlist.description} • {tracks.length} {t.tracks.toLowerCase()}
          </p>
          <div className="detail-actions">
            <button
              type="button"
              className="primary-pill-btn"
              onClick={() => tracks.length && onPlayAll(tracks)}
            >
              <PlayIcon size={18} />
              <span>{t.playAll}</span>
            </button>
            <button
              type="button"
              className="secondary-pill-btn"
              onClick={() => tracks.length && onShuffleAll(tracks)}
            >
              <ShuffleIcon size={16} />
              <span>{t.shufflePlay}</span>
            </button>
          </div>
        </div>
      </div>

      <TrackList
        t={t}
        tracks={tracks}
        currentTrackId={currentTrackId}
        isPlaying={isPlaying}
        likedIds={likedIds}
        onPlayTrack={onPlayTrack}
        onToggleLike={onToggleLike}
        onOpenArtist={onOpenArtist}
        onOpenPlaylistPicker={onOpenPlaylistPicker}
        onRemoveFromPlaylist={onRemoveTrack}
      />
    </div>
  );
}

export function LikedView({
  t,
  tracks,
  currentTrackId,
  isPlaying,
  likedIds,
  onPlayTrack,
  onPlayAll,
  onShuffleAll,
  onToggleLike,
  onOpenArtist,
  onOpenPlaylistPicker,
}) {
  return (
    <div>
      <div className="detail-hero">
        <AlbumCover
          colors={['#ec4899', '#7c5cff', '#11111b']}
          motif="rings"
          size={168}
          radius={16}
        />
        <div>
          <div className="detail-type">{t.library}</div>
          <h1 className="detail-title">{t.liked}</h1>
          <p className="detail-desc">
            {tracks.length} {t.tracks.toLowerCase()}
          </p>
          <div className="detail-actions">
            <button
              type="button"
              className="primary-pill-btn"
              onClick={() => tracks.length && onPlayAll(tracks)}
            >
              <PlayIcon size={18} />
              <span>{t.playAll}</span>
            </button>
            <button
              type="button"
              className="secondary-pill-btn"
              onClick={() => tracks.length && onShuffleAll(tracks)}
            >
              <ShuffleIcon size={16} />
              <span>{t.shufflePlay}</span>
            </button>
          </div>
        </div>
      </div>

      <TrackList
        t={t}
        tracks={tracks}
        currentTrackId={currentTrackId}
        isPlaying={isPlaying}
        likedIds={likedIds}
        onPlayTrack={onPlayTrack}
        onToggleLike={onToggleLike}
        onOpenArtist={onOpenArtist}
        onOpenPlaylistPicker={onOpenPlaylistPicker}
      />
    </div>
  );
}

export function LibraryView({
  t,
  playlists,
  artists,
  likedCount,
  onOpenLiked,
  onOpenPlaylist,
  onPlayPlaylist,
  onOpenArtist,
  onOpenCreatePlaylist,
}) {
  return (
    <div>
      <div className="section-header">
        <h1 className="section-title" style={{ fontSize: '1.6rem' }}>
          {t.library}
        </h1>
        <button
          type="button"
          className="secondary-pill-btn"
          onClick={onOpenCreatePlaylist}
        >
          + {t.newPlaylist}
        </button>
      </div>

      <div className="cards-grid">
        <div
          className="media-card"
          style={{
            background:
              'linear-gradient(135deg, rgba(124,92,255,0.28), rgba(236,72,153,0.18))',
          }}
          onClick={onOpenLiked}
        >
          <div className="media-cover-wrap">
            <AlbumCover
              colors={['#ec4899', '#7c5cff', '#140f2d']}
              motif="rings"
              size="100%"
              radius={12}
            />
          </div>
          <div className="media-title">{t.liked}</div>
          <div className="media-sub">
            {likedCount} {t.tracks.toLowerCase()}
          </div>
        </div>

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
                onClick={(e) => {
                  e.stopPropagation();
                  onPlayPlaylist(pl);
                }}
              >
                <PlayIcon size={20} />
              </button>
            </div>
            <div className="media-title">{pl.title}</div>
            <div className="media-sub">
              {pl.trackIds.length} {t.tracks.toLowerCase()}
            </div>
          </div>
        ))}
      </div>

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
            <div className="media-sub">{artist.genre}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function ArtistDetailView({
  t,
  artist,
  tracks,
  currentTrackId,
  isPlaying,
  likedIds,
  onPlayTrack,
  onPlayAll,
  onToggleLike,
  onOpenPlaylistPicker,
}) {
  if (!artist) return null;

  return (
    <div>
      <div className="detail-hero">
        <AlbumCover
          colors={artist.colors}
          motif={artist.motif}
          size={168}
          radius={999}
        />
        <div>
          <div
            className="detail-type"
            style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: '#38bdf8' }}
          >
            <SparkleIcon size={13} />
            <span>{t.verifiedArtist}</span>
          </div>
          <h1 className="detail-title">{artist.name}</h1>
          <p className="detail-desc">
            {artist.listeners} {t.monthlyListeners} • {artist.bio}
          </p>
          <div className="detail-actions">
            <button
              type="button"
              className="primary-pill-btn"
              onClick={() => tracks.length && onPlayAll(tracks)}
            >
              <PlayIcon size={18} />
              <span>{t.playAll}</span>
            </button>
          </div>
        </div>
      </div>

      <TrackList
        t={t}
        tracks={tracks}
        currentTrackId={currentTrackId}
        isPlaying={isPlaying}
        likedIds={likedIds}
        onPlayTrack={onPlayTrack}
        onToggleLike={onToggleLike}
        onOpenArtist={() => {}}
        onOpenPlaylistPicker={onOpenPlaylistPicker}
      />
    </div>
  );
}
