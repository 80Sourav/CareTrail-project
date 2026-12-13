import React from 'react';
export default function AppointmentCard({ appointment: a, onEdit, onDelete }) {
  const d = new Date(a.appointmentDate);
  return (
    <article className="record">
      <div className="dt">
        <span>{d.toLocaleDateString('en-GB', { month: 'short' })}</span>
        <b>{d.getDate()}</b>
      </div>
      <div className="details">
        <strong>{a.doctorName}</strong>
        <small>{[a.specialization, a.hospitalLocation, a.status].filter(Boolean).join(' · ')}</small>
        <p>
          {d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}{' '}
          · {d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}
        </p>
        {a.notes && <small>{a.notes}</small>}
      </div>
      <div className="actions">
        <button onClick={() => onEdit(a)}>Edit</button>
        <button onClick={() => onDelete(a._id)}>Delete</button>
      </div>
    </article>
  );
}
