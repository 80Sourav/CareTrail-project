import React, { useRef, useState } from 'react';
import { useNotification } from '../../context/NotificationContext';

export default function UploadZone({ file, onFileSelect, isProcessing }) {
  const [dragging, setDragging] = useState(false);
  const { addNotification } = useNotification();
  const input = useRef(null);
  function select(next) {
    if (!next || isProcessing) return;
    if (next.size > 10000000 || !/\.(jpe?g|png|webp|pdf)$/i.test(next.name)) {
      onFileSelect(null);
      addNotification('Choose a JPG, PNG, WebP or PDF up to 10 MB.', 'error');
      return;
    }
    onFileSelect(next);
  }
  return (
    <div
      className={'dropzone' + (dragging ? ' dragging' : '')}
      onDragOver={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragging(false);
        select(e.dataTransfer.files[0]);
      }}
    >
      <input
        hidden
        ref={input}
        type="file"
        accept=".jpg,.jpeg,.png,.webp,.pdf"
        disabled={isProcessing}
        onChange={(e) => {
          select(e.target.files[0]);
          e.target.value = '';
        }}
      />
      <h2>{file ? file.name : 'Drop a prescription here'}</h2>
      <p>JPG, PNG, WebP or PDF up to 10 MB. PDFs are saved for viewing only.</p>
      <button type="button" disabled={isProcessing} className="jump" onClick={() => input.current.click()}>
        {file ? 'Change file' : 'Choose a file'} →
      </button>
    </div>
  );
}
