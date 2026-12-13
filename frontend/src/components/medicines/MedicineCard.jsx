import React from 'react';
export default function MedicineCard({ medicine: m, onEdit, onDelete }) {
  return (
    <article className="record">
      <div className="details">
        <strong>{m.name}</strong>
        <small>
          {[m.dosage, m.frequency, m.timing, m.isActive ? 'Active' : 'Completed'].filter(Boolean).join(' · ')}
        </small>
        {m.purpose && <small>{m.purpose}</small>}
      </div>
      <div>
        <b>{m.refillStock == null ? 'Stock unknown' : m.refillStock + ' left'}</b>
        <small>{m.duration}</small>
      </div>
      <div className="actions">
        <button onClick={() => onEdit(m)}>Edit</button>
        <button onClick={() => onDelete(m._id)}>Delete</button>
      </div>
    </article>
  );
}
