import React, { useState } from 'react';

export const Avatar = ({ user, size = 32 }) => {
  const [failedSrc, setFailedSrc] = useState(null);
  if (user?.avatar && failedSrc !== user.avatar) {
    return <img src={user.avatar} alt={user.name} onError={() => setFailedSrc(user.avatar)} style={{ width: size, height: size, borderRadius: '50%', objectFit: 'cover', flexShrink: 0 }} />;
  }
  const initials = (user?.name || '?').split(' ').filter(Boolean).map(w => w[0]).slice(0, 2).join('').toUpperCase();
  return (
    <div role="img" aria-label={user?.name || 'User'} style={{ width: size, height: size, borderRadius: '50%', background: 'var(--accent-lime)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.4, fontWeight: 800, flexShrink: 0 }}>{initials}</div>
  );
};
