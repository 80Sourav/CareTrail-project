import React, { useState } from 'react';
export default function ReminderCard({ reminder: r, onToggle, onDelete }) {
  const [updating, setUpdating] = useState(false);

  async function toggle() {
    if (updating) return;
    setUpdating(true);
    try {
      await onToggle(r);
    } finally {
      setUpdating(false);
    }
  }

  const [hours, minutes] = r.time.split(':').map(Number);
  const display = Number.isFinite(minutes)
    ? new Date(2000, 0, 1, hours, minutes).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
    : r.time;
  return (
    <article className="record">
      <time>{display}</time>
      <div className="details">
        <strong>{r.title}</strong>
        <small>
          {r.days?.length === 7 ? 'Every day' : r.days?.join(', ')} · {r.isActive ? 'Active' : 'Paused'}
        </small>
      </div>
      <div className="actions">
        <button
          className="reminder-switch"
          role="switch"
          aria-label={`Reminder for ${r.title} at ${display}`}
          aria-checked={r.isActive}
          aria-disabled={updating}
          aria-busy={updating}
          onClick={toggle}
        >
          <span />
        </button>
        <button onClick={() => onDelete(r._id)}>Delete</button>
      </div>
    </article>
  );
}
