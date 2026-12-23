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
      const res = await fetch('/api/browser-chat', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ prompt }) });
      const data = await res.json();
      setAnswer(res.ok ? data.text : `Error: ${data.error}${data.title ? ` (${data.title})` : ''}`);
    } catch { setAnswer('Error: could not reach the API.'); }
    finally { setBusy(false); }
  }
  return <main><div className="card"><p className="eyebrow">BROWSER CHAT</p><h1>LLM Browser API</h1><p className="intro">Chat with the website configured in <a href="/settings">Settings</a>.</p><form onSubmit={submit}><textarea value={prompt} onChange={e => setPrompt(e.target.value)} placeholder="Ask the model something..." rows={6} /><button disabled={busy}>{busy ? 'Thinking…' : 'Run model'}</button></form>{answer && <pre className="answer" role="status">{answer}</pre>}</div></main>;
}
