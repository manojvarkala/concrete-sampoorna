import React from 'react';

/** Concrete Sampoorna final logo (public/logo.png) — same artwork used on
 *  LinkedIn Page, YouTube, Facebook and Blogger. Wide format; height is
 *  set from `size`, width follows the natural aspect ratio (no stretch). */
const Logo: React.FC<{ size?: number }> = ({ size = 44 }) => (
  <img
    src="/logo.png"
    alt="Concrete Sampoorna logo"
    style={{ height: size, width: 'auto', maxWidth: '70vw', objectFit: 'contain' }}
  />
);
export default Logo;
