import React from 'react';

export default function RecordSkeleton({ message }) {
  return (
    <div className="recordlist skeleton">
      {message && <span role="status" className="sr-only">{message}</span>}
      {[0, 1, 2].map((row) => (
        <div className="record" key={row} aria-hidden="true">
          <div className="details">
            <div className="skeleton-title" />
            <div className="skeleton-text" />
          </div>
          <div className="skeleton-action" />
        </div>
      ))}
    </div>
  );
}
