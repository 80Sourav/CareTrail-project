import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import { useAuth } from '../../hooks/useAuth';

export default function Navbar() {
  const { user } = useAuth();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  useEffect(() => {
    setOpen(false);
    window.scrollTo(0, 0);
  }, [pathname]);
  const show = user && !['/login', '/register'].includes(pathname);
  return (
    <header
      className="mast"
      onKeyDown={(e) => {
        if (e.key === 'Escape') setOpen(false);
      }}
    >
      <div className="mastin">
        <Link className="brand" to={user ? '/' : '/login'}>
          <span className="symbol" aria-hidden="true">
            <i />
            <i />
            <i />
            <i />
          </span>
          CareTrail
        </Link>
        {show ? (
          <>
            <button
              className="menu"
              aria-expanded={open}
              aria-controls="pages"
              onClick={() => setOpen(!open)}
            >
              {open ? 'Close' : 'Menu'} <span>{open ? '−' : '+'}</span>
            </button>
            <Sidebar open={open} close={() => setOpen(false)} />
            <Link to="/profile" className="identity" aria-label="Open profile" onClick={() => setOpen(false)}>
              <span>
                {(user.name || 'Profile')
                  .trim()
                  .split(/\s+/)
                  .map((n) => n[0])
                  .slice(0, 2)
                  .join('')}
              </span>
              <div>{user.name}</div>
              <b className="chevron" />
            </Link>
          </>
        ) : (
          <a className="inline-link" href="https://github.com/80Sourav" target="_blank" rel="noreferrer">
            Contact developer →
          </a>
        )}
      </div>
    </header>
  );
}
