import React from 'react';

export default function SubmitButton({ busy, pending, disabled, children }) {
  return (
    <button className="primary submit-action" type="submit" disabled={busy || disabled} aria-busy={busy}>
      <span className={busy ? 'invisible' : undefined}>{children}</span>
      {busy && <span className="absolute">{pending}</span>}
    </button>
  );
}
