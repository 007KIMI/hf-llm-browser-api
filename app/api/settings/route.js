import { NextResponse } from 'next/server';
import { readSettings, writeSettings } from '../../../lib/settings';
export const dynamic = 'force-dynamic';
function authorized(request) { return request.headers.get('x-settings-password') === (process.env.SETTINGS_PASSWORD || 'admin123').trim(); }
export async function GET(request) { if (!authorized(request)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 }); return NextResponse.json(await readSettings()); }
export async function PUT(request) { if (!authorized(request)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 }); try { return NextResponse.json(await writeSettings(await request.json())); } catch (e) { return NextResponse.json({ error: e.message }, { status: 500 }); } }
