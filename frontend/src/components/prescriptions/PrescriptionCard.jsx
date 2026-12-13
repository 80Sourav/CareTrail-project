import React from 'react';
import { Link } from 'react-router-dom';
export default function PrescriptionCard({ prescription: p, index }) {
  const date = new Date(p.datePrescribed || p.createdAt);
  return (
    <Link className="file" to={'/prescriptions/' + p._id}>
      <span className="num" aria-hidden="true">
        {String(index + 1).padStart(2, '0')}
      </span>
      <div>
        <strong>{p.title || 'Prescription'}</strong>
        <small>{p.status === 'failed' ? 'Saved without analysis' : p.doctorName || p.hospitalName}</small>
      </div>
      <time>
        {date.toLocaleDateString('en-GB', {
          day: 'numeric',
          month: 'short',
          ...(date.getFullYear() !== new Date().getFullYear() && { year: 'numeric' }),
        })}
      </time>
      <b className="paper-arrow" aria-hidden="true">
        →
      </b>
    </Link>
  );
}
