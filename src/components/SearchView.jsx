import React from 'react';
import AlbumCover from './AlbumCover';
import TrackList from './TrackList';
import { GENRE_CARDS } from '../data/musicData';
import { PlayIcon } from './Icons';

export default function SearchView({
  t,
  query,
  tracks,
  playlists,
  artists,
  currentTrackId,
  isPlaying,
  likedIds,
  onPlayTrack,
  onToggleLike,
  onOpenArtist,
  onOpenPlaylist,
  onPlayPlaylist,
  onOpenPlaylistPicker,
  onSelectGenreFilter,
}) {
  const normalized = query.trim().toLowerCase();

  if (!normalized) {
    return (
      <div>
        <div className="section-header">
          <h2 className="section-title">{t.browseGenres}</h2>
        </div>
        <div className="genre-grid">
          {GENRE_CARDS.map((g) => (
            <button
              key={g.id}
              type="button"
              className="genre-card"
              style={{ background: g.color }}
              onClick={() => onSelectGenreFilter(g.id)}
            >
              {g.title}
            </button>
          ))}
        </div>

        <div className="section-header">
          <h2 className="section-title">{t.popularTracks}</h2>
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

  const matchedTracks = tracks.filter(
    (tr) =>
      tr.title.toLowerCase().includes(normalized) ||
      tr.artist.toLowerCase().includes(normalized) ||
      tr.genre.toLowerCase().includes(normalized) ||
      tr.album.toLowerCase().includes(normalized),
  );

  const matchedArtists = artists.filter(
    (ar) =>
      ar.name.toLowerCase().includes(normalized) ||
      ar.genre.toLowerCase().includes(normalized),
  );

  const matchedPlaylists = playlists.filter(
    (pl) =>
      pl.title.toLowerCase().includes(normalized) ||
      pl.description.toLowerCase().includes(normalized),
  );

  const hasAny =
    matchedTracks.length > 0 ||
    matchedArtists.length > 0 ||
    matchedPlaylists.length > 0;

  return (
    <div>
      <div className="section-header">
        <h2 className="section-title">
          {t.searchResults}: “{query}”
        </h2>
      </div>

      {!hasAny && (
        <p style={{ color: 'var(--text-secondary)', marginTop: 12 }}>
          {t.noResults}
        </p>
      )}

      {matchedTracks.length > 0 && (
        <>
          <div className="section-header">
            <h3 className="section-title" style={{ fontSize: '1.08rem' }}>
              {t.tracks}
            </h3>
          </div>
          <TrackList
            t={t}
            tracks={matchedTracks}
            currentTrackId={currentTrackId}
            isPlaying={isPlaying}
            likedIds={likedIds}
            onPlayTrack={onPlayTrack}
            onToggleLike={onToggleLike}
            onOpenArtist={onOpenArtist}
            onOpenPlaylistPicker={onOpenPlaylistPicker}
          />
        </>
      )}

      {matchedArtists.length > 0 && (
        <>
          <div className="section-header">
            <h3 className="section-title" style={{ fontSize: '1.08rem' }}>
              {t.artists}
            </h3>
          </div>
          <div className="cards-grid">
            {matchedArtists.map((artist) => (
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
        </>
      )}

      {matchedPlaylists.length > 0 && (
        <>
          <div className="section-header">
            <h3 className="section-title" style={{ fontSize: '1.08rem' }}>
              {t.playlists}
            </h3>
          </div>
          <div className="cards-grid">
            {matchedPlaylists.map((pl) => (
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
                <div className="media-sub">{pl.description}</div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
