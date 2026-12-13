import React from 'react';
export default function LoadingSpinner({ message = 'Loading…' }) {
  return (
    <p className="empty" role="status">
      {message}
    </p>
  );
}
