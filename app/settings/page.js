'use client';
import { useState } from 'react';
export default function Settings() {
  const [password, setPassword] = useState(''); const [form, setForm] = useState({ provider:'huggingface', model:'HuggingFaceTB/SmolLM2-1.7B-Instruct', siteUrl:'https://chatgpt.com/', inputSelector:'#prompt-textarea', submitSelector:'button[data-testid="send-button"]', responseSelector:'[data-message-author-role="assistant"]' }); const [message, setMessage] = useState('');
  const change = e => e.target.name === 'password' ? setPassword(e.target.value) : setForm({ ...form, [e.target.name]: e.target.value });
  async function save(e) { e.preventDefault(); const r = await fetch('/api/settings', { method:'PUT', headers:{'Content-Type':'application/json','x-settings-password':password}, body:JSON.stringify(form) }); const d=await r.json(); setMessage(r.ok?'Saved.':d.error||'Could not save.'); }
  return <main><div className="card"><p className="eyebrow">ADMIN SETTINGS</p><h1>Configure your LLM</h1><form onSubmit={save}>{[['password','Settings password'],['provider','Provider (huggingface or openai-compatible)'],['model','Model'],['siteUrl','Browser LLM website URL'],['inputSelector','Input CSS selector'],['submitSelector','Send button CSS selector'],['responseSelector','Response CSS selector']].map(([name,label])=><label key={name}>{label}<input name={name} type={name==='password'?'password':'text'} value={name==='password'?password:(form[name]||'')} onChange={change} /></label>)}<button>Save settings</button><p>{message}</p></form></div></main>;
}
