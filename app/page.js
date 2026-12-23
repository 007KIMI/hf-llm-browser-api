'use client';
import { useState } from 'react';

export default function Home() {
  const [prompt, setPrompt] = useState('');
  const [answer, setAnswer] = useState('');
  const [busy, setBusy] = useState(false);
  async function submit(e) {
    e.preventDefault(); if (!prompt.trim()) return;
    setBusy(true); setAnswer('');
    try {
      const res = await fetch('/api/chat', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ prompt }) });
      const data = await res.json();
      setAnswer(res.ok ? data.text : `Error: ${data.error}`);
    } catch { setAnswer('Error: could not reach the API.'); }
    finally { setBusy(false); }
  }
  return <main><div className="card"><p className="eyebrow">VERCEL × HUGGING FACE</p><h1>LLM Browser API</h1><p className="intro">A private gateway for running an open model from a website or another app.</p><form onSubmit={submit}><textarea value={prompt} onChange={e => setPrompt(e.target.value)} placeholder="Ask the model something..." rows={6} /><button disabled={busy}>{busy ? 'Thinking…' : 'Run model'}</button></form>{answer && <pre className="answer">{answer}</pre>}</div></main>;
}
