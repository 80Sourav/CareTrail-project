import React, { useEffect, useState, useRef } from 'react';
import { getPrescriptionChatHistory, sendPrescriptionChatMessage } from '../../services/prescriptionService';

export default function PrescriptionChat({ prescriptionId }) {
  const [messages, setMessages] = useState([]);
  const [question, setQuestion] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(true);
  const list = useRef(null);
  useEffect(() => {
    let active = true;
    getPrescriptionChatHistory(prescriptionId)
      .then((history) => {
        if (active) setMessages(history || []);
      })
      .catch(() => {
        if (active) setError('Couldn’t load previous messages.');
      })
      .finally(() => {
        if (active) setBusy(false);
      });
    return () => {
      active = false;
    };
  }, [prescriptionId]);
  useEffect(() => {
    if (list.current) list.current.scrollTop = list.current.scrollHeight;
  }, [messages]);
  async function ask(value) {
    const query = value.trim();
    if (!query || busy) return;
    setBusy(true);
    setQuestion(query);
    setError('');
    try {
      const response = await sendPrescriptionChatMessage(prescriptionId, query);
      if (!response?.answer) throw new Error();
      setMessages(
        (previous) =>
          response.messages || [
            ...previous,
            { role: 'user', content: query },
            { role: 'assistant', content: response.answer },
          ]
      );
      setQuestion('');
    } catch (err) {
      setError(err.response?.data?.message || 'Couldn’t get an answer. Try again later.');
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="panel">
      <h2>Ask about this prescription</h2>
      <p>
        AI answers may be inaccurate. Check the original prescription and confirm instructions with your
        clinician.
      </p>
      {!messages.length && (
        <div className="actions">
          {['Who wrote it?', 'Which medicines are listed?', 'What precautions are listed?'].map((q) => (
            <button key={q} disabled={busy} onClick={() => ask(q)}>
              {q}
            </button>
          ))}
        </div>
      )}
      {messages.length > 0 && (
        <div className="conversation" ref={list} role="log" aria-label="Conversation">
          {messages.map((m, i) => (
            <div key={i}>
              <strong>{m.role === 'user' ? 'You' : 'CareTrail AI'}</strong>
              <p>{m.content}</p>
            </div>
          ))}
        </div>
      )}
      {error && (
        <p className="warning" role="alert">
          {error}
        </p>
      )}
      <form
        className="ask"
        onSubmit={(e) => {
          e.preventDefault();
          ask(question);
        }}
      >
        <input
          aria-label="Question"
          value={question}
          disabled={busy}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Ask a question"
          required
        />
        <button className="primary" type="submit" disabled={busy || !question.trim()}>
          {busy ? 'Please wait…' : 'Ask'}
        </button>
      </form>
    </section>
  );
}
