import React from 'react';

/**
 * Profile avatar — photo if uploaded, otherwise initials.
 */
export default function UserAvatar({ user, size = 'md', className = '' }) {
  const initials = user?.avatar || '?';
  const photo = user?.photoUrl;

  const sizeClass =
    size === 'lg' ? 'user-avatar--lg' : size === 'sm' ? 'user-avatar--sm' : 'user-avatar--md';

  if (photo) {
    return (
      <img
        src={photo}
        alt={`${user?.name || 'User'} profile`}
        className={`user-avatar user-avatar--photo ${sizeClass} ${className}`}
      />
    );
  }

  return (
    <div className={`user-avatar user-avatar--initials ${sizeClass} ${className} flex-center`}>
      {initials}
    </div>
  );
}
