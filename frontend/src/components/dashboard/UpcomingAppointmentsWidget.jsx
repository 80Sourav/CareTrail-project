import React from 'react';
import { Link } from 'react-router-dom';

export default function UpcomingAppointmentsWidget({ next, unavailable }) {
  const date = next && new Date(next.appointmentDate);
  return (
    <section className="panel visit">
      <div className="bar">
        <h2>Next appointment</h2>
        <Link to="/appointments" className="jump">
          View all <span>→</span>
        </Link>
      </div>
      {unavailable ? (
        <p className="empty">Couldn’t load appointments.</p>
      ) : next ? (
        <Link className="booking" to="/appointments">
          <div className="dt">
            <span>{date.toLocaleString('en-GB', { month: 'short' })}</span>
            <b>{date.getDate()}</b>
            {date.getFullYear() !== new Date().getFullYear() && <span>{date.getFullYear()}</span>}
          </div>
          <div>
            <strong>{next.doctorName}</strong>
            <small>{next.specialization}</small>
            <p>
              {date.toLocaleDateString('en-GB', { weekday: 'short' })},{' '}
              {date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}
              {next.hospitalLocation && ' · ' + next.hospitalLocation}
            </p>
          </div>
        </Link>
      ) : (
        <Link className="empty" to="/appointments">
          Schedule your next visit →
        </Link>
      )}
    </section>
  );
}
