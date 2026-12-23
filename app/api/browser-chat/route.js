import { NextResponse } from 'next/server';
import { readSettings } from '../../../lib/settings';
export async function POST(request) {
  try {
    if (process.env.API_KEY && request.headers.get('authorization') !== `Bearer ${process.env.API_KEY}`) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const { siteUrl, prompt, inputSelector, submitSelector, responseSelector } = { ...await readSettings(), ...await request.json() };
    if (!siteUrl || !prompt) return NextResponse.json({ error: 'siteUrl and prompt are required' }, { status: 400 });
    if (!/^https:\/\//i.test(siteUrl)) return NextResponse.json({ error: 'siteUrl must use HTTPS' }, { status: 400 });
    if (!process.env.BROWSERLESS_TOKEN) return NextResponse.json({ error: 'BROWSERLESS_TOKEN is not configured' }, { status: 500 });
    const code = `export default async ({ page, context }) => { await page.goto(context.siteUrl, { waitUntil: 'domcontentloaded', timeout: 45000 }); try { await page.waitForSelector(context.inputSelector, { timeout: 20000 }); } catch { return { error: 'Prompt field unavailable', title: await page.title(), url: page.url(), pageText: (await page.$eval('body', e => e.innerText)).slice(0, 1500) }; } await page.click(context.inputSelector); await page.type(context.inputSelector, context.prompt, { delay: 5 }); await page.click(context.submitSelector); await page.waitForFunction((s) => { const e = document.querySelector(s); return e && e.innerText.trim(); }, { timeout: 60000 }, context.responseSelector); return { text: await page.$eval(context.responseSelector, e => e.innerText.trim()), url: page.url() }; };`;
    const upstream = await fetch(`${process.env.BROWSERLESS_URL || 'https://production-sfo.browserless.io'}/chromium/function?token=${encodeURIComponent(process.env.BROWSERLESS_TOKEN)}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code, context: { siteUrl, prompt, inputSelector: inputSelector || 'textarea, input[type="text"]', submitSelector: submitSelector || 'button[type="submit"], button[aria-label*="send" i]', responseSelector: responseSelector || '[data-message-author-role="assistant"], .message.assistant, .prose' } }) });
    const raw = await upstream.text();
    let data;
    try { data = JSON.parse(raw); } catch {
      return NextResponse.json({ error: upstream.status === 401 || upstream.status === 403 ? 'Browserless rejected its API token. Check the token and deployment region.' : 'Browserless returned a non-JSON response.', upstreamStatus: upstream.status }, { status: 502 });
    }
    if (!upstream.ok) return NextResponse.json({ error: data.error || 'Browserless request failed', upstreamStatus: upstream.status }, { status: 502 });
    return NextResponse.json(data, { status: data.error ? 502 : 200 });
  } catch (error) { return NextResponse.json({ error: error.message || 'Internal server error' }, { status: 500 }); }
}
export async function OPTIONS() { return new Response(null, { status: 204 }); }
