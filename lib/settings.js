import { Redis } from '@upstash/redis';

export const defaults = { provider: 'huggingface', model: 'HuggingFaceTB/SmolLM2-1.7B-Instruct', siteUrl: 'https://chatgpt.com/', inputSelector: '#prompt-textarea', submitSelector: 'button[data-testid="send-button"]', responseSelector: '[data-message-author-role="assistant"]' };
function redis() { return process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN ? Redis.fromEnv() : null; }
export async function readSettings() { const r = redis(); return r ? { ...defaults, ...(await r.get('llm-settings') || {}) } : defaults; }
export async function writeSettings(settings) { const r = redis(); if (!r) throw new Error('Upstash Redis is not configured'); await r.set('llm-settings', { ...defaults, ...settings }); return readSettings(); }
