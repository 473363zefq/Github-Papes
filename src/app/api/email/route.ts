import { NextRequest, NextResponse } from 'next/server';

const GUERRILLA_API = 'https://api.guerrillamail.com/ajax.php';

export async function POST(req: NextRequest) {
  try {
    const { action, sid_token, email_user, email_id, offset } = await req.json();
    
    let url = `${GUERRILLA_API}?f=${action}&lang=en`;
    if (sid_token) url += `&sid_token=${sid_token}`;
    if (email_user) url += `&email_user=${encodeURIComponent(email_user)}`;
    if (email_id) url += `&email_id=${email_id}`;
    if (offset !== undefined) url += `&offset=${offset}`;
    
    const res = await fetch(url, {
      headers: { 'User-Agent': 'Mozilla/5.0' }
    });
    
    const data = await res.json();
    
    if (!res.ok) {
      return NextResponse.json(data, { status: res.status });
    }
    
    return NextResponse.json(data);
  } catch (error) {
    console.error('API Error:', error);
    return NextResponse.json({ error: 'Internal server error', details: error instanceof Error ? error.message : 'Unknown error' }, { status: 500 });
  }
}