import React from 'react';
import AlbumCover from './AlbumCover';
import {
  HeartIcon,
  NextIcon,
  PauseIcon,
  PlayIcon,
  PrevIcon,
} from './Icons';
import { formatTime } from '../utils/format';

export default function FullScreenPlayer({
  t,
  currentTrack,
  isPlaying,
  currentTime,
  isLiked,
  onClose,
  onTogglePlay,
  onPrev,
  onNext,
  onSeek,
  onToggleLike,
}) {
  if (!currentTrack) return null;

  const lyrics = currentTrack.lyrics || [];
  let activeLineIdx = -1;
  for (let i = 0; i < lyrics.length; i += 1) {
    if (currentTime >= lyrics[i].time) activeLineIdx = i;
  }

  const duration = currentTrack.duration || 0;
  const pct = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <div className="fullscreen-overlay">
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: 16,
        }}
      >
        <span
          style={{
            fontSize: '0.8rem',
            fontWeight: 800,
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
            color: 'var(--text-secondary)',
          }}
        >
          {t.nowPlaying} • {currentTrack.genre}
        </span>
        <button
          type="button"
          className="secondary-pill-btn"
          onClick={onClose}
        >
          ✕ {t.cancel === 'Bekor qilish' ? 'Yopish' : 'Close'}
        </button>
      </div>

      <div className="fullscreen-body">
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <div
            style={{
              boxShadow: '0 28px 80px rgba(0,0,0,0.65)',
              borderRadius: 24,
            }}
          >
            <AlbumCover
              colors={currentTrack.colors}
              motif={currentTrack.motif}
              size={300}
              radius={24}
            />
          </div>

          <div
            style={{
              marginTop: 22,
              textAlign: 'center',
              width: '100%',
              maxWidth: 360,
            }}
          >
            <div style={{ fontSize: '1.5rem', fontWeight: 800 }}>
              {currentTrack.title}
            </div>
            <div style={{ color: 'var(--text-secondary)', marginTop: 4 }}>
              {currentTrack.artist} • {currentTrack.album}
            </div>

            <div className="progress-row" style={{ marginTop: 18 }}>
              <span className="time-label">{formatTime(currentTime)}</span>
              <input
                type="range"
                className="range-slider"
                min={0}
                max={duration || 100}
                step={0.5}
                value={currentTime}
                onChange={(e) => onSeek(Number(e.target.value))}
                style={{
                  background: `linear-gradient(to right, #ffcc00 ${pct}%, rgba(255,255,255,0.16) ${pct}%)`,
                }}
              />
              <span className="time-label right">{formatTime(duration)}</span>
            </div>

            <div
              className="player-controls"
              style={{ justifyContent: 'center', marginTop: 14, gap: 22 }}
            >
              <button
                type="button"
                className={`like-btn ${isLiked ? 'liked' : ''}`}
                onClick={() => onToggleLike(currentTrack.id)}
              >
                <HeartIcon size={20} filled={isLiked} />
              </button>
              <button type="button" className="ctrl-btn" onClick={onPrev}>
                <PrevIcon size={24} />
              </button>
              <button
                type="button"
                className="play-main-btn"
                style={{ width: 52, height: 52 }}
                onClick={onTogglePlay}
              >
                {isPlaying ? <PauseIcon size={24} /> : <PlayIcon size={24} />}
              </button>
              <button type="button" className="ctrl-btn" onClick={onNext}>
                <NextIcon size={24} />
              </button>
            </div>
          </div>
        </div>

        <div className="fullscreen-lyrics-box">
          <h3
            style={{
              fontSize: '0.82rem',
              textTransform: 'uppercase',
              letterSpacing: '0.08em',
              color: 'var(--text-muted)',
              marginBottom: 16,
            }}
          >
            {t.lyrics}
          </h3>
          <div className="lyrics-list">
            {lyrics.length === 0 ? (
              <p style={{ color: 'var(--text-secondary)' }}>
                {currentTrack.isLocal ? t.localBadge : 'Instrumental'}
              </p>
            ) : (
              lyrics.map((line, idx) => (
                <button
                  key={`${line.time}-${idx}`}
                  type="button"
                  className={`lyric-line ${idx === activeLineIdx ? 'active' : ''}`}
                  onClick={() => onSeek(line.time)}
                >
                  {line.text}
                </button>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
