import React from 'react';
import { Link } from 'react-router-dom';

export default function TodayMedicinesWidget({ medicines }) {
  return (
    <section className="panel meds">
      <div className="bar">
        <h2>Active medicines</h2>
        <Link to="/medicines" className="jump">
          Manage <span>→</span>
        </Link>
      </div>
      {medicines?.slice(0, 4).map((m) => (
        <Link className="medrow" to="/medicines" key={m._id}>
          <strong>{m.name}</strong>
          <span>{m.timing}</span>
          <span>{m.refillStock == null ? 'Stock unknown' : m.refillStock + ' left'}</span>
        </Link>
      ))}
      {!medicines?.length && (
        <p className="empty">{medicines ? 'No active medicines.' : 'Couldn’t load medicines.'}</p>
      )}
    </section>
  );
}
