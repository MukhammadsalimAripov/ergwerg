import React from 'react';
import { ChevronLeftIcon, ChevronRightIcon, SearchIcon } from './Icons';

export default function TopBar({
  t,
  lang,
  onChangeLang,
  searchQuery,
  onSearchChange,
  canGoBack,
  canGoForward,
  onBack,
  onForward,
  onFocusSearch,
}) {
  return (
    <header className="top-bar">
      <div className="history-controls">
        <button
          type="button"
          className="nav-circle"
          disabled={!canGoBack}
          onClick={onBack}
          aria-label="Orqaga"
        >
          <ChevronLeftIcon size={18} />
        </button>
        <button
          type="button"
          className="nav-circle"
          disabled={!canGoForward}
          onClick={onForward}
          aria-label="Oldinga"
        >
          <ChevronRightIcon size={18} />
        </button>
      </div>

      <div className="search-pill">
        <SearchIcon size={17} />
        <input
          type="text"
          value={searchQuery}
          onFocus={onFocusSearch}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder={t.searchPlaceholder}
        />
      </div>

      <div className="top-bar-right">
        <div className="lang-toggle" role="group" aria-label="Til">
          <button
            type="button"
            className={`lang-btn ${lang === 'uz' ? 'active' : ''}`}
            onClick={() => onChangeLang('uz')}
          >
            UZ
          </button>
          <button
            type="button"
            className={`lang-btn ${lang === 'en' ? 'active' : ''}`}
            onClick={() => onChangeLang('en')}
          >
            EN
          </button>
        </div>

        <div className="user-pill">
          <div className="user-avatar">U</div>
          <span>Pro</span>
        </div>
      </div>
    </header>
  );
}
