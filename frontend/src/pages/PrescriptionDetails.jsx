import React, { useState, useEffect } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { getPrescriptionById, deletePrescription } from '../services/prescriptionService';
import { formatDate } from '../utils/formatDate';
import OriginalPrescription from '../components/prescriptions/OriginalPrescription';
import PrescriptionChat from '../components/prescriptions/PrescriptionChat';
import { useNotification } from '../context/NotificationContext';
import LoadingSpinner from '../components/common/LoadingSpinner';

export default function PrescriptionDetails() {
  const { id } = useParams();
  const [record, setRecord] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const navigate = useNavigate();
  const { addNotification } = useNotification();
  useEffect(() => {
    let active = true;
    getPrescriptionById(id)
      .then((data) => {
        if (active) setRecord({ id, data });
      })
      .catch(() => {
        if (active) setRecord({ id, data: null });
      });
    return () => {
      active = false;
    };
  }, [id]);

  async function remove() {
    if (!window.confirm('Delete this prescription and its linked medicines?')) return;
    setDeleting(true);
    try {
      await deletePrescription(id);
      addNotification('Prescription deleted.');
      navigate('/');
    } catch {
      addNotification('Couldn’t delete this prescription.', 'error');
      setDeleting(false);
    }
  }
  if (record?.id !== id) return <LoadingSpinner message="Loading prescription…" />;
  const p = record.data;
  const back = (
    <Link className="jump" to="/">
      ← Overview
    </Link>
  );
  if (!p)
    return (
      <div className="subpage">
        {back}
        <p>Prescription unavailable.</p>
      </div>
    );
  const ai = p.aiSummary || {};
  const pdf = p.fileType === 'application/pdf';
  const failed = p.status === 'failed';
  const canChat = p.extractedText || (!failed && ai.simpleSummary);
  return (
    <div className="subpage">
      {back}
      <h1>{p.title || 'Prescription'}</h1>
      <p>
        {[p.doctorName, p.hospitalName, formatDate(p.datePrescribed || p.createdAt)]
          .filter((value) => value && value !== 'Not specified')
          .join(' · ')}
      </p>
      <section className="panel">
        <h2>Prescription summary</h2>
        {failed ? (
          <p className="warning">
            {pdf
              ? 'PDF saved for viewing. Upload a clear image for text recognition.'
              : p.extractedText
                ? 'AI analysis was unavailable. You can review the extracted text below.'
                : 'CareTrail couldn’t read this image. Try a clearer photo.'}
          </p>
        ) : (
          <p>{ai.simpleSummary || 'No summary available.'}</p>
        )}
        {!failed && <p>Verify all details against your original prescription.</p>}
        {ai.medicines?.length > 0 && (
          <Link className="jump" to="/medicines">
            View medicines →
          </Link>
        )}
      </section>
      {ai.medicines?.length > 0 && (
        <section className="panel">
          <h2>Medicines</h2>
          {ai.medicines.map((m, i) => (
            <div className="record" key={i}>
              <div>
                <strong>{m.name}</strong>
                <p>{[m.dosage, m.frequency, m.timing, m.duration].filter(Boolean).join(' · ')}</p>
                {m.purpose && <small>{m.purpose}</small>}
              </div>
            </div>
          ))}
        </section>
      )}
      {ai.precautions?.length > 0 && (
        <section className="panel">
          <h2>Precautions</h2>
          <ul className="list-disc pl-5">
            {ai.precautions.map((s, i) => (
              <li key={i}>{s}</li>
            ))}
          </ul>
        </section>
      )}
      <OriginalPrescription key={id} id={id} fileType={p.fileType} />
      {p.extractedText && (
        <details open={failed} className="panel">
          <summary>Extracted text</summary>
          <p className="whitespace-pre-wrap">{p.extractedText}</p>
        </details>
      )}
      {canChat && <PrescriptionChat key={id} prescriptionId={id} />}
      <button className="jump" disabled={deleting} onClick={remove}>
        {deleting ? 'Deleting…' : 'Delete prescription'}
      </button>
    </div>
  );
}
