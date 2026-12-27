import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import RecordSkeleton from '../components/common/RecordSkeleton';
import TodayMedicinesWidget from '../components/dashboard/TodayMedicinesWidget';
import UpcomingAppointmentsWidget from '../components/dashboard/UpcomingAppointmentsWidget';
import PrescriptionCard from '../components/prescriptions/PrescriptionCard';
import { getPrescriptions } from '../services/prescriptionService';
import { getMedicines } from '../services/medicineService';
import { getAppointments } from '../services/appointmentService';
import { getReminders } from '../services/reminderService';

function clock(time) {
  const match = /^(\d{1,2}):(\d{2})\s*(am|pm)?$/i.exec(time.trim());
  if (!match) return null;
  const [, h, m, period] = match;
  if (+m > 59 || (period ? +h < 1 || +h > 12 : +h > 23)) return null;
  const hour = period ? (+h % 12) + (period.toLowerCase() === 'pm' ? 12 : 0) : +h;
  return new Date(2000, 0, 1, hour, +m);
}

function Schedule({ reminders, appointments, now }) {
  const weekday = now.toLocaleDateString('en-US', { weekday: 'short' });
  const events = reminders
    .filter((r) => r.isActive && (!r.days?.length || r.days.includes(weekday)))
    .map((r) => ({ id: r._id, path: '/reminders', title: r.title, time: clock(r.time), label: r.time }));
  for (const visit of appointments) {
    const date = new Date(visit.appointmentDate);
    if (date.toDateString() === now.toDateString()) {
      events.push({ id: visit._id, path: '/appointments', title: visit.doctorName, time: date });
    }
  }
  const minutes = (e) => (e.time ? e.time.getHours() * 60 + e.time.getMinutes() : Infinity);
  events.sort((a, b) => minutes(a) - minutes(b));
  return (
    <section className="panel agenda">
      <div className="bar">
        <h2>Today’s schedule</h2>
        <Link className="jump" to="/reminders">
          Reminders <span>→</span>
        </Link>
      </div>
      {events.map((e) => (
        <Link key={e.id} to={e.path} className="event">
          <time>
            {e.time?.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }) || e.label}
          </time>
          <strong>{e.title}</strong>
          <b className="chevron" />
        </Link>
      ))}
      {!events.length && <p className="empty">Nothing scheduled for today.</p>}
    </section>
  );
}

export default function Dashboard() {
  const [records, setRecords] = useState(null);
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    let active = true;
    Promise.allSettled([getPrescriptions(), getMedicines(), getAppointments(), getReminders()]).then(
      (results) => {
        if (active) setRecords(results.map((result) => (Array.isArray(result.value) ? result.value : null)));
      }
    );
    const timer = setInterval(() => setNow(new Date()), 60000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, []);
  return (
    <>
      <div className="intro">
        <div>
          <div className="kicker">Personal health journal</div>
          <h1>Your health records</h1>
          <p>Keep prescriptions and visits in one place.</p>
        </div>
        <Link to="/upload" className="primary">
          <span className="add" aria-hidden="true">
            +
          </span>
          Upload prescription
        </Link>
        <div className="photo" role="img" aria-label="Stethoscope beside a clinician’s laptop" />
      </div>
      {records ? (
        <DashboardPanels records={records} now={now} />
      ) : (
        <div className="layout">
          <RecordSkeleton message="Loading your health records…" />
          <RecordSkeleton />
        </div>
      )}
    </>
  );
}

function DashboardPanels({ records, now }) {
  const [all, setAll] = useState(false);
  const [prescriptions, medicines, appointments, reminders] = records;
  const visits = appointments
    ?.filter((a) => a.status === 'scheduled')
    .sort((a, b) => new Date(a.appointmentDate) - new Date(b.appointmentDate));
  const next = visits?.find((a) => new Date(a.appointmentDate) >= now);
  return (
    <div className="layout">
      <div>
        <section className="panel files">
          <div className="bar">
            <h2>Prescriptions</h2>
            {prescriptions?.length > 3 && (
              <button className="jump" onClick={() => setAll(!all)} aria-expanded={all}>
                {all ? 'Show less' : 'View all'} <span>{all ? '↑' : '→'}</span>
              </button>
            )}
          </div>
          {!prescriptions ? (
            <p className="empty">Couldn’t load prescriptions.</p>
          ) : prescriptions.length ? (
            prescriptions
              .slice(0, all ? undefined : 3)
              .map((p, i) => <PrescriptionCard key={p._id} prescription={p} index={i} />)
          ) : (
            <Link to="/upload" className="empty">
              Upload your first prescription →
            </Link>
          )}
        </section>
        <TodayMedicinesWidget medicines={medicines?.filter((m) => m.isActive)} />
      </div>
      <div>
        {visits && reminders ? (
          <Schedule reminders={reminders} appointments={visits} now={now} />
        ) : (
          <p className="empty">Couldn’t load today’s schedule.</p>
        )}
        <UpcomingAppointmentsWidget next={next} unavailable={!visits} />
      </div>
    </div>
  );
}
