import React from 'react';
import AlbumCover from './AlbumCover';
import { formatTime } from '../utils/format';

export default function RightPanel({
  t,
  tab,
  onChangeTab,
  currentTrack,
  currentTime,
  isPlaying,
  queue,
  onSelectTrack,
  onSeek,
  onOpenArtist,
  onClose,
}) {
  if (!currentTrack) return null;

  const lyrics = currentTrack.lyrics || [];
  let activeLineIdx = -1;
  for (let i = 0; i < lyrics.length; i += 1) {
    if (currentTime >= lyrics[i].time) {
      activeLineIdx = i;
    }
  }

  return (
    <aside className="right-panel">
      <div className="right-panel-tabs">
        <button
          type="button"
          className={`panel-tab ${tab === 'queue' ? 'active' : ''}`}
          onClick={() => onChangeTab('queue')}
        >
          {t.queue}
        </button>
        <button
          type="button"
          className={`panel-tab ${tab === 'lyrics' ? 'active' : ''}`}
          onClick={() => onChangeTab('lyrics')}
        >
          {t.lyrics}
        </button>
        <button
          type="button"
          className={`panel-tab ${tab === 'details' ? 'active' : ''}`}
          onClick={() => onChangeTab('details')}
        >
          {t.details}
        </button>
        <button
          type="button"
          className="icon-circle-btn"
          style={{ marginLeft: 'auto', fontSize: '1rem' }}
          onClick={onClose}
          aria-label="Yopish"
        >
          ×
        </button>
      </div>

      <div className="right-panel-body">
        {tab === 'queue' && (
          <div>
            <div
              style={{
                fontSize: '0.74rem',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.06em',
                color: 'var(--text-muted)',
                marginBottom: 10,
              }}
            >
              {t.nowPlaying}
            </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                padding: 10,
                borderRadius: 12,
                background: 'rgba(30, 215, 96, 0.1)',
                border: '1px solid rgba(30, 215, 96, 0.22)',
                marginBottom: 20,
              }}
            >
              <AlbumCover
                colors={currentTrack.colors}
                motif={currentTrack.motif}
                size={48}
                radius={8}
              />
              <div style={{ minWidth: 0, flex: 1 }}>
                <div
                  style={{
                    fontWeight: 700,
                    fontSize: '0.9rem',
                    color: 'var(--accent-spotify)',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}
                >
                  {currentTrack.title}
                </div>
                <div
                  style={{
                    fontSize: '0.78rem',
                    color: 'var(--text-secondary)',
                  }}
                >
                  {currentTrack.artist}
                </div>
              </div>
              {isPlaying && (
                <div className="eq-bars">
                  <span />
                  <span />
                  <span />
                </div>
              )}
            </div>

            <div
              style={{
                fontSize: '0.74rem',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.06em',
                color: 'var(--text-muted)',
                marginBottom: 10,
              }}
            >
              {t.upNext}
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              {queue.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTrack(item, queue)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    padding: '7px 8px',
                    borderRadius: 10,
                    textAlign: 'left',
                    background:
                      item.id === currentTrack.id
                        ? 'rgba(255,255,255,0.06)'
                        : 'transparent',
                  }}
                >
                  <AlbumCover
                    colors={item.colors}
                    motif={item.motif}
                    size={38}
                    radius={7}
                  />
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div
                      style={{
                        fontSize: '0.84rem',
                        fontWeight: 600,
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                    >
                      {item.title}
                    </div>
                    <div
                      style={{
                        fontSize: '0.74rem',
                        color: 'var(--text-muted)',
                      }}
                    >
                      {item.artist}
                    </div>
                  </div>
                  <span
                    style={{
                      fontSize: '0.74rem',
                      color: 'var(--text-muted)',
                      fontVariantNumeric: 'tabular-nums',
                    }}
                  >
                    {formatTime(item.duration)}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        {tab === 'lyrics' && (
          <div className="lyrics-list">
            {lyrics.length === 0 ? (
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                {currentTrack.isLocal
                  ? t.localBadge
                  : 'Instrumental / matn mavjud emas'}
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
        )}

        {tab === 'details' && (
          <div>
            <AlbumCover
              colors={currentTrack.colors}
              motif={currentTrack.motif}
              size="100%"
              radius={16}
            />
            <h3 style={{ marginTop: 14, fontSize: '1.15rem', fontWeight: 800 }}>
              {currentTrack.title}
            </h3>
            <button
              type="button"
              className="track-artist-link"
              style={{
                color: 'var(--text-secondary)',
                fontSize: '0.88rem',
                marginTop: 4,
              }}
              onClick={() =>
                currentTrack.artistId && onOpenArtist(currentTrack.artistId)
              }
            >
              {currentTrack.artist}
            </button>

            <div
              style={{
                marginTop: 16,
                padding: 14,
                borderRadius: 14,
                background: 'rgba(255,255,255,0.04)',
                border: '1px solid var(--border-subtle)',
                display: 'grid',
                gap: 8,
                fontSize: '0.82rem',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-muted)' }}>Janr</span>
                <span>{currentTrack.genre}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-muted)' }}>Albom</span>
                <span>{currentTrack.album}</span>
              </div>
              {currentTrack.bpm && (
                <div
                  style={{ display: 'flex', justifyContent: 'space-between' }}
                >
                  <span style={{ color: 'var(--text-muted)' }}>Temp</span>
                  <span>{currentTrack.bpm} BPM</span>
                </div>
              )}
              {currentTrack.musicalKey && (
                <div
                  style={{ display: 'flex', justifyContent: 'space-between' }}
                >
                  <span style={{ color: 'var(--text-muted)' }}>Tonallik</span>
                  <span>{currentTrack.musicalKey}</span>
                </div>
              )}
            </div>

            {!currentTrack.audioUrl && (
              <p
                style={{
                  marginTop: 14,
                  fontSize: '0.76rem',
                  color: 'var(--text-muted)',
                  lineHeight: 1.45,
                }}
              >
                {t.synthInfo}
              </p>
            )}
          </div>
        )}
      </div>
    </aside>
  );
}
