import { NextResponse } from 'next/server';

export async function POST(request) {
  try {
    const auth = request.headers.get('authorization');
    if (process.env.API_KEY && auth !== `Bearer ${process.env.API_KEY}`) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const body = await request.json();
    if (!body.prompt || typeof body.prompt !== 'string') return NextResponse.json({ error: 'prompt is required' }, { status: 400 });
    const provider = process.env.LLM_PROVIDER || 'huggingface';
    const model = process.env.LLM_MODEL || process.env.HF_MODEL || 'HuggingFaceTB/SmolLM2-1.7B-Instruct';
    const token = process.env.LLM_TOKEN || process.env.HF_TOKEN;
    if (!token) return NextResponse.json({ error: 'LLM_TOKEN (or HF_TOKEN) is not configured' }, { status: 500 });
    let endpoint, payload;
    if (provider === 'huggingface') {
      endpoint = `${process.env.LLM_BASE_URL || 'https://api-inference.huggingface.co/models'}/${model}`;
      payload = { inputs: body.prompt, parameters: { max_new_tokens: body.max_new_tokens || 256, temperature: body.temperature ?? 0.7, return_full_text: false } };
    } else if (provider === 'openai-compatible') {
      endpoint = `${(process.env.LLM_BASE_URL || 'https://api.openai.com/v1').replace(/\/$/, '')}/chat/completions`;
      payload = { model, messages: [{ role: 'user', content: body.prompt }], max_tokens: body.max_new_tokens || 256, temperature: body.temperature ?? 0.7 };
    } else return NextResponse.json({ error: 'Unsupported LLM_PROVIDER' }, { status: 500 });
    const upstream = await fetch(endpoint, { method: 'POST', headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
    const data = await upstream.json();
    if (!upstream.ok) return NextResponse.json({ error: data.error?.message || data.error || 'LLM provider request failed' }, { status: upstream.status });
    const text = provider === 'huggingface' ? (Array.isArray(data) ? data[0]?.generated_text : data.generated_text) : data.choices?.[0]?.message?.content;
    return NextResponse.json({ text: text || '', model, provider });
  } catch (error) { return NextResponse.json({ error: error.message || 'Internal server error' }, { status: 500 }); }
}

export async function OPTIONS() {
  return new Response(null, { status: 204, headers: corsHeaders() });
}

function corsHeaders() {
  return { 'Access-Control-Allow-Origin': process.env.ALLOWED_ORIGIN || '*', 'Access-Control-Allow-Headers': 'Authorization, Content-Type', 'Access-Control-Allow-Methods': 'POST, OPTIONS' };
}
