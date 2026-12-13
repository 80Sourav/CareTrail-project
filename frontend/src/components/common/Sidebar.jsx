import React from 'react';
import { NavLink } from 'react-router-dom';
const nav = [
  ['Overview', '/'],
  ['Medicines', '/medicines'],
  ['Appointments', '/appointments'],
  ['Reminders', '/reminders'],
  ['Medical history', '/medical-history'],
];
export default function Sidebar({ open, close }) {
  return (
    <nav aria-label="Main" id="pages" className={open ? 'expanded' : ''}>
      {nav.map(([text, path]) => (
        <NavLink key={path} end to={path} onClick={close}>
          {text}
        </NavLink>
      ))}
      <NavLink className="mobileupload" to="/upload" onClick={close}>
        Upload prescription
      </NavLink>
    </nav>
  );
}
