import React from 'react';
import AlbumCover from './AlbumCover';
import {
  ExpandIcon,
  HeartIcon,
  LyricsIcon,
  NextIcon,
  PauseIcon,
  PlayIcon,
  PrevIcon,
  QueueIcon,
  RepeatIcon,
  ShuffleIcon,
  VolumeIcon,
} from './Icons';
import { formatTime } from '../utils/format';

export default function PlayerBar({
  t,
  currentTrack,
  isPlaying,
  currentTime,
  volume,
  muted,
  shuffle,
  repeatMode,
  isLiked,
  rightPanelOpen,
  rightPanelTab,
  onTogglePlay,
  onPrev,
  onNext,
  onSeek,
  onChangeVolume,
  onToggleMute,
  onToggleShuffle,
  onCycleRepeat,
  onToggleLike,
  onOpenPanelTab,
  onOpenFullScreen,
  onOpenArtist,
}) {
  const duration = currentTrack?.duration || 0;
  const progressPct = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  return (
    <footer className="player-bar">
      {/* Left: Track Info */}
      <div className="player-left">
        {currentTrack && (
          <>
            <div
              onClick={onOpenFullScreen}
              style={{ cursor: 'pointer', flexShrink: 0 }}
              title="To'liq ekran"
            >
              <AlbumCover
                colors={currentTrack.colors}
                motif={currentTrack.motif}
                size={54}
                radius={10}
              />
            </div>
            <div className="player-track-meta">
              <div className="player-track-title">{currentTrack.title}</div>
              <div className="player-track-artist">
                {currentTrack.artistId ? (
                  <button
                    type="button"
                    className="track-artist-link"
                    onClick={() => onOpenArtist(currentTrack.artistId)}
                  >
                    {currentTrack.artist}
                  </button>
                ) : (
                  <span>{currentTrack.artist}</span>
                )}
              </div>
            </div>
            <button
              type="button"
              className={`like-btn ${isLiked ? 'liked' : ''}`}
              onClick={() => onToggleLike(currentTrack.id)}
              aria-label={t.liked}
            >
              <HeartIcon size={18} filled={isLiked} />
            </button>
          </>
        )}
      </div>

      {/* Center: Playback Controls & Progress */}
      <div className="player-center">
        <div className="player-controls">
          <button
            type="button"
            className={`ctrl-btn ${shuffle ? 'active' : ''}`}
            onClick={onToggleShuffle}
            title="Aralash"
          >
            <ShuffleIcon size={17} />
          </button>
          <button
            type="button"
            className="ctrl-btn"
            onClick={onPrev}
            title="Oldingi"
          >
            <PrevIcon size={20} />
          </button>
          <button
            type="button"
            className="play-main-btn"
            onClick={onTogglePlay}
            aria-label={isPlaying ? 'Pauza' : 'Ijro'}
          >
            {isPlaying ? <PauseIcon size={20} /> : <PlayIcon size={20} />}
          </button>
          <button
            type="button"
            className="ctrl-btn"
            onClick={onNext}
            title="Keyingi"
          >
            <NextIcon size={20} />
          </button>
          <button
            type="button"
            className={`ctrl-btn ${repeatMode !== 'off' ? 'active' : ''}`}
            onClick={onCycleRepeat}
            title={`Takrorlash: ${repeatMode}`}
          >
            <RepeatIcon size={17} one={repeatMode === 'one'} />
          </button>
        </div>

        <div className="progress-row">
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
              background: `linear-gradient(to right, #1ed760 ${progressPct}%, rgba(255,255,255,0.16) ${progressPct}%)`,
            }}
            aria-label="Trek vaqti"
          />
          <span className="time-label right">{formatTime(duration)}</span>
        </div>
      </div>

      {/* Right: Panel toggles & Volume */}
      <div className="player-right">
        <button
          type="button"
          className={`ctrl-btn ${rightPanelOpen && rightPanelTab === 'lyrics' ? 'active' : ''}`}
          onClick={() => onOpenPanelTab('lyrics')}
          title={t.lyrics}
        >
          <LyricsIcon size={17} />
        </button>
        <button
          type="button"
          className={`ctrl-btn ${rightPanelOpen && rightPanelTab === 'queue' ? 'active' : ''}`}
          onClick={() => onOpenPanelTab('queue')}
          title={t.queue}
        >
          <QueueIcon size={18} />
        </button>

        <div className="volume-wrap">
          <button
            type="button"
            className="ctrl-btn"
            onClick={onToggleMute}
            aria-label="Ovoz"
          >
            <VolumeIcon size={18} muted={muted || volume === 0} />
          </button>
          <input
            type="range"
            className="range-slider"
            min={0}
            max={1}
            step={0.01}
            value={muted ? 0 : volume}
            onChange={(e) => onChangeVolume(Number(e.target.value))}
            style={{
              background: `linear-gradient(to right, #f5f6fa ${(muted ? 0 : volume) * 100}%, rgba(255,255,255,0.16) ${(muted ? 0 : volume) * 100}%)`,
            }}
            aria-label="Ovoz balandligi"
          />
        </div>

        <button
          type="button"
          className="ctrl-btn"
          onClick={onOpenFullScreen}
          title="To'liq ekran"
        >
          <ExpandIcon size={17} />
        </button>
      </div>
    </footer>
  );
}
