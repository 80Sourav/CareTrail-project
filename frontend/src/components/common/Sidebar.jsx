import React, { useLayoutEffect, useRef } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
const nav = [
  ['Overview', '/'],
  ['Medicines', '/medicines'],
  ['Appointments', '/appointments'],
  ['Reminders', '/reminders'],
  ['Medical history', '/medical-history'],
];
export default function Sidebar({ open, close }) {
  const { pathname } = useLocation();
  const pages = useRef(null);
  const underline = useRef(null);

  useLayoutEffect(() => {
    const active = pages.current.querySelector('[aria-current="page"]');
    const line = underline.current;
    if (!active) {
      line.hidden = true;
      return;
    }

    function align() {
      line.hidden = !active.offsetWidth;
      line.style.transform = `translateX(${active.offsetLeft}px)`;
      line.style.width = `${active.offsetWidth}px`;
    }

    align();
    // Keep the underline aligned when fonts load or navigation changes size.
    const observer = new ResizeObserver(align);
    observer.observe(pages.current);
    observer.observe(active);
    return () => observer.disconnect();
  }, [pathname]);

  return (
    <nav ref={pages} aria-label="Main" id="pages" className={open ? 'expanded' : ''}>
      <span ref={underline} className="nav-line" aria-hidden="true" />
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
