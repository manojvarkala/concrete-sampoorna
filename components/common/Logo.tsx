import React from 'react';

/** Concrete Sampoorna final logo — same artwork used on LinkedIn Page,
 *  YouTube, Facebook and Blogger.
 *  variant='emblem' (default): square gold CS crop (public/logo-emblem.png,
 *    also the favicon) — readable at header size beside the title text.
 *  variant='wide': full wordmark (public/logo.png) for hero/login.
 *  Height is set from `size`, width follows aspect (no stretch). */
const Logo: React.FC<{ size?: number; variant?: 'emblem' | 'wide' }> = ({
  size = 44, variant = 'emblem',
}) => (
  <img
    src={variant === 'wide' ? '/logo.png' : '/logo-emblem.png'}
    alt="Concrete Sampoorna logo"
    style={{ height: size, width: 'auto', maxWidth: '70vw', objectFit: 'contain',
             borderRadius: variant === 'emblem' ? 8 : undefined }}
  />
);
export default Logo;
