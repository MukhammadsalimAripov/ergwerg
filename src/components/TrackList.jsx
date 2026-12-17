import React from 'react';
import AlbumCover from './AlbumCover';
import { HeartIcon, MoreDotsIcon, PauseIcon, PlayIcon } from './Icons';
import { formatTime } from '../utils/format';

export default function TrackList({
  t,
  tracks,
  currentTrackId,
  isPlaying,
  likedIds,
  onPlayTrack,
  onToggleLike,
  onOpenArtist,
  onOpenPlaylistPicker,
  onRemoveFromPlaylist,
}) {
  return (
    <div className="track-table">
      <div className="track-table-header">
        <span style={{ textAlign: 'center' }}>#</span>
        <span>{t.trackCol}</span>
        <span className="track-album">{t.albumCol}</span>
        <span />
        <span style={{ textAlign: 'right' }}>{t.durationCol}</span>
      </div>

      {tracks.map((track, idx) => {
        const isCurrent = track.id === currentTrackId;
        const isLiked = likedIds.includes(track.id);

        return (
          <div
            key={track.id}
            className={`track-row ${isCurrent ? 'active' : ''}`}
            onDoubleClick={() => onPlayTrack(track, tracks)}
          >
            <div className="track-index">
              {isCurrent && isPlaying ? (
                <div className="eq-bars" aria-label="Ijro etilmoqda">
                  <span />
                  <span />
                  <span />
                </div>
              ) : (
                <span className="track-index-num">{idx + 1}</span>
              )}

              <button
                type="button"
                className="track-row-play-icon"
                onClick={() => onPlayTrack(track, tracks)}
                aria-label={`${track.title} ijro etish`}
              >
                {isCurrent && isPlaying ? (
                  <PauseIcon size={16} />
                ) : (
                  <PlayIcon size={16} />
                )}
              </button>
            </div>

            <div className="track-main">
              <AlbumCover
                colors={track.colors}
                motif={track.motif}
                size={42}
                radius={8}
              />
              <div className="track-info">
                <div
                  className="track-name"
                  style={{ cursor: 'pointer' }}
                  onClick={() => onPlayTrack(track, tracks)}
                >
                  {track.title}
                </div>
                <div className="track-artist">
                  {track.artistId ? (
                    <button
                      type="button"
                      className="track-artist-link"
                      onClick={() => onOpenArtist(track.artistId)}
                    >
                      {track.artist}
                    </button>
                  ) : (
                    <span>{track.artist}</span>
                  )}
                </div>
              </div>
            </div>

            <div className="track-album">
              {track.isLocal ? t.localBadge : track.album}
            </div>

            <div className="track-actions-cell">
              <button
                type="button"
                className={`like-btn ${isLiked ? 'liked' : ''}`}
                onClick={() => onToggleLike(track.id)}
                aria-label="Yoqtirish"
              >
                <HeartIcon size={16} filled={isLiked} />
              </button>
              <button
                type="button"
                className="like-btn"
                title={
                  onRemoveFromPlaylist ? t.removeFromPlaylist : t.addToPlaylist
                }
                onClick={(e) => {
                  if (onRemoveFromPlaylist) {
                    onRemoveFromPlaylist(track.id);
                  } else {
                    const rect = e.currentTarget.getBoundingClientRect();
                    onOpenPlaylistPicker(track.id, {
                      x: rect.left - 180,
                      y: rect.bottom + 6,
                    });
                  }
                }}
              >
                <MoreDotsIcon size={16} />
              </button>
            </div>

            <div className="track-duration">{formatTime(track.duration)}</div>
          </div>
        );
      })}
    </div>
  );
}
