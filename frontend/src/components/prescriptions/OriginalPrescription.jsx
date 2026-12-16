import React, { useEffect, useState } from 'react';
import { getPrescriptionFile } from '../../services/prescriptionService';

export default function OriginalPrescription({ id, fileType }) {
  const [url, setUrl] = useState(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!fileType) return;
    const controller = new AbortController();
    let objectUrl;
    getPrescriptionFile(id, controller.signal)
      .then((blob) => {
        if (controller.signal.aborted) return;
        objectUrl = URL.createObjectURL(blob);
        setUrl(objectUrl);
      })
      .catch(() => {
        if (!controller.signal.aborted) setFailed(true);
      });
    return () => {
      controller.abort();
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [id, fileType]);

  return (
    <section className="panel">
      <h2>Original prescription</h2>
      {!fileType || failed ? (
        <p>Original file unavailable.</p>
      ) : !url ? (
        <p>Loading original…</p>
      ) : (
        <>
          <a className="jump" href={url} target="_blank" rel="noreferrer">
            Open original file →
          </a>
          {fileType.startsWith('image/') && (
            <img className="max-h-80 object-contain" src={url} alt="Uploaded prescription" />
          )}
        </>
      )}
    </section>
  );
}
