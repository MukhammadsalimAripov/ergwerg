import React from 'react';

export default function AlbumCover({
  colors = ['#7c5cff', '#ff4d8d', '#11111a'],
  motif = 'rings',
  size = 48,
  radius = 10,
  label = '',
}) {
  const [c1, c2, c3 = '#12121a'] = colors;
  const style = {
    width: typeof size === 'number' ? `${size}px` : size,
    height: typeof size === 'number' ? `${size}px` : size,
    borderRadius: `${radius}px`,
    background: `radial-gradient(circle at 22% 20%, ${c1}, transparent 68%), radial-gradient(circle at 82% 82%, ${c2}, ${c3})`,
    position: 'relative',
    overflow: 'hidden',
    flexShrink: 0,
    boxShadow: 'inset 0 0 0 1px rgba(255,255,255,0.12)',
  };

  return (
    <div style={style} aria-hidden="true">
      <svg
        viewBox="0 0 100 100"
        style={{ width: '100%', height: '100%', display: 'block', opacity: 0.72 }}
      >
        {motif === 'rings' && (
          <>
            <circle cx="50" cy="50" r="34" fill="none" stroke="rgba(255,255,255,0.32)" strokeWidth="2" />
            <circle cx="50" cy="50" r="22" fill="none" stroke="rgba(255,255,255,0.45)" strokeWidth="2" />
            <circle cx="50" cy="50" r="9" fill="rgba(255,255,255,0.78)" />
          </>
        )}
        {motif === 'waves' && (
          <>
            <path d="M0 62 Q 25 42, 50 62 T 100 62" fill="none" stroke="rgba(255,255,255,0.48)" strokeWidth="3" />
            <path d="M0 74 Q 25 54, 50 74 T 100 74" fill="none" stroke="rgba(255,255,255,0.28)" strokeWidth="2.5" />
            <circle cx="72" cy="28" r="11" fill="rgba(255,255,255,0.4)" />
          </>
        )}
        {motif === 'prism' && (
          <>
            <polygon points="50,14 86,78 14,78" fill="none" stroke="rgba(255,255,255,0.55)" strokeWidth="2.5" />
            <polygon points="50,30 72,70 28,70" fill="rgba(255,255,255,0.16)" />
          </>
        )}
        {motif === 'orbit' && (
          <>
            <ellipse cx="50" cy="50" rx="38" ry="15" transform="rotate(-24 50 50)" fill="none" stroke="rgba(255,255,255,0.48)" strokeWidth="2.5" />
            <ellipse cx="50" cy="50" rx="38" ry="15" transform="rotate(34 50 50)" fill="none" stroke="rgba(255,255,255,0.3)" strokeWidth="2" />
            <circle cx="50" cy="50" r="10" fill="rgba(255,255,255,0.7)" />
          </>
        )}
        {motif === 'aurora' && (
          <>
            <path d="M-5 35 C 30 15, 70 55, 105 28" fill="none" stroke="rgba(255,255,255,0.55)" strokeWidth="6" strokeLinecap="round" />
            <path d="M-5 58 C 35 38, 65 78, 105 48" fill="none" stroke="rgba(255,255,255,0.28)" strokeWidth="5" strokeLinecap="round" />
          </>
        )}
        {motif === 'grid' && (
          <>
            <rect x="20" y="20" width="60" height="60" rx="12" fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth="2.5" />
            <line x1="20" y1="50" x2="80" y2="50" stroke="rgba(255,255,255,0.3)" strokeWidth="2" />
            <line x1="50" y1="20" x2="50" y2="80" stroke="rgba(255,255,255,0.3)" strokeWidth="2" />
          </>
        )}
      </svg>
      {label && (
        <span
          style={{
            position: 'absolute',
            bottom: 6,
            left: 8,
            right: 8,
            fontSize: '0.68rem',
            fontWeight: 800,
            color: 'rgba(255,255,255,0.88)',
            textShadow: '0 2px 6px rgba(0,0,0,0.65)',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
          }}
        >
          {label}
        </span>
      )}
    </div>
  );
}
