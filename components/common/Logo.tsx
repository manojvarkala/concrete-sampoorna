import React from 'react';

/** Concrete Sampoorna logo mark: a gold concrete cube with an "S" core
 *  on navy — drawn in SVG so it stays crisp at any size, no image file. */
const Logo: React.FC<{ size?: number }> = ({ size = 44 }) => (
  <svg width={size} height={size} viewBox="0 0 64 64" role="img" aria-label="Concrete Sampoorna logo">
    <rect x="2" y="2" width="60" height="60" rx="14" fill="#0b1f3a" />
    <path d="M32 10 L50 20 V42 L32 52 L14 42 V20 Z" fill="none" stroke="#c9a646" strokeWidth="3" strokeLinejoin="round" />
    <path d="M14 20 L32 30 L50 20 M32 30 V52" fill="none" stroke="#c9a646" strokeWidth="3" strokeLinejoin="round" />
    <circle cx="32" cy="41" r="4" fill="#c9a646" />
  </svg>
);
export default Logo;
