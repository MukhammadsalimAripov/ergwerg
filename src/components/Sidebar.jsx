import React, { useRef } from 'react';
import AlbumCover from './AlbumCover';
import {
  HeartIcon,
  HomeIcon,
  LibraryIcon,
  PlusIcon,
  SearchIcon,
  UploadIcon,
} from './Icons';

export default function Sidebar({
  t,
  activeView,
  onNavigate,
  playlists,
  likedCount,
  onOpenCreatePlaylist,
  onUploadLocalFiles,
}) {
  const fileInputRef = useRef(null);

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length > 0) {
      onUploadLocalFiles(files);
    }
    e.target.value = '';
  };

  return (
    <aside className="sidebar">
      <div className="brand-header">
        <div className="brand-logo" aria-hidden="true">
          S
        </div>
        <span className="brand-name">{t.brand}</span>
        <span className="brand-badge">{t.beta}</span>
      </div>

      <nav className="nav-section" aria-label="Asosiy navigatsiya">
        <button
          type="button"
          className={`nav-btn ${activeView.type === 'home' ? 'active' : ''}`}
          onClick={() => onNavigate({ type: 'home' })}
        >
          <HomeIcon size={19} />
          <span>{t.home}</span>
        </button>

        <button
          type="button"
          className={`nav-btn ${activeView.type === 'search' ? 'active' : ''}`}
          onClick={() => onNavigate({ type: 'search' })}
        >
          <SearchIcon size={19} />
          <span>{t.search}</span>
        </button>

        <button
          type="button"
          className={`nav-btn ${activeView.type === 'library' ? 'active' : ''}`}
          onClick={() => onNavigate({ type: 'library' })}
        >
          <LibraryIcon size={19} />
          <span>{t.library}</span>
        </button>

        <button
          type="button"
          className={`nav-btn ${activeView.type === 'liked' ? 'active' : ''}`}
          onClick={() => onNavigate({ type: 'liked' })}
        >
          <HeartIcon size={19} filled={activeView.type === 'liked'} />
          <span>{t.liked}</span>
          <span className="nav-count">{likedCount}</span>
        </button>
      </nav>

      <div className="sidebar-divider" />

      <div className="sidebar-library-header">
        <span>{t.playlists}</span>
        <button
          type="button"
          className="icon-circle-btn"
          title={t.newPlaylist}
          onClick={onOpenCreatePlaylist}
        >
          <PlusIcon size={16} />
        </button>
      </div>

      <div className="playlist-scroll">
        {playlists.map((pl) => {
          const isActive =
            activeView.type === 'playlist' && activeView.id === pl.id;
          return (
            <button
              key={pl.id}
              type="button"
              className={`sidebar-playlist-item ${isActive ? 'active' : ''}`}
              onClick={() => onNavigate({ type: 'playlist', id: pl.id })}
            >
              <AlbumCover
                colors={pl.colors}
                motif={pl.motif}
                size={40}
                radius={8}
              />
              <div className="sidebar-playlist-meta">
                <div className="sidebar-playlist-title">{pl.title}</div>
                <div className="sidebar-playlist-sub">
                  {pl.trackIds.length} {t.tracks.toLowerCase()}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      <div className="sidebar-footer">
        <input
          ref={fileInputRef}
          type="file"
          accept="audio/*"
          multiple
          hidden
          onChange={handleFileChange}
        />
        <button
          type="button"
          className="upload-local-btn"
          onClick={() => fileInputRef.current?.click()}
        >
          <UploadIcon size={16} />
          <span>{t.addLocalTrack}</span>
        </button>
      </div>
    </aside>
  );
}
