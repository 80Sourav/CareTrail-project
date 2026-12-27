import React, { useState } from 'react';
import SubmitButton from '../components/common/SubmitButton';
import { Link, useNavigate } from 'react-router-dom';
import { useNotification } from '../context/NotificationContext';
import { uploadPrescription } from '../services/prescriptionService';
import UploadZone from '../components/prescriptions/UploadZone';

export default function UploadPrescription() {
  const [file, setFile] = useState(null);
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  const { addNotification } = useNotification();
  async function submit(e) {
    e.preventDefault();
    if (!file || busy) return;
    const data = new FormData(e.currentTarget);
    data.set('prescription', file);
    setBusy(true);
    try {
      const result = await uploadPrescription(data);
      addNotification(
        result.status === 'processed'
          ? 'Prescription analyzed and saved.'
          : 'Prescription saved without analysis.'
      );
      navigate('/prescriptions/' + result._id);
    } catch (error) {
      addNotification(
        error.response?.data?.message || 'Couldn’t save this prescription. Try again.',
        'error'
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="subpage">
      <Link className="jump" to="/">
        ← Overview
      </Link>
      <h1>Upload prescription</h1>
      <p>
        Upload a clear image to read the text. When AI is configured, CareTrail sends that text to the
        provider for a summary.
      </p>
      <form className="panel journal-form" onSubmit={submit}>
        <UploadZone file={file} onFileSelect={setFile} isProcessing={busy} />
        <label>
          Prescription title (optional)
          <input name="title" placeholder="General checkup" disabled={busy} />
        </label>
        <label>
          Doctor’s name (optional)
          <input name="doctorName" disabled={busy} />
        </label>
        <SubmitButton busy={busy} pending="Processing…" disabled={!file}>Upload prescription</SubmitButton>
      </form>
    </div>
  );
}
