import { NextRequest, NextResponse } from 'next/server';
import { sendMail } from '@/lib/email/graph-send-adapter';

// Temporary test route for SWI-183 email pipeline verification.
// Guarded by ENTRA_WORKFORCE_CLIENT_ID — not for production use.
// Remove after live-send is confirmed.
export async function GET(req: NextRequest) {
  const key = req.nextUrl.searchParams.get('key');
  if (!key || key !== process.env.ENTRA_WORKFORCE_CLIENT_ID) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const to = req.nextUrl.searchParams.get('to') ?? 'benjamin.halfar@swissatwork.ch';

  const clientId = process.env.SWIWO_EMAIL_CLIENT_ID;
  const clientSecret = process.env.SWIWO_EMAIL_CLIENT_SECRET;
  const tenantId = process.env.SWIWO_EMAIL_TENANT_ID;

  if (!clientId || !clientSecret || !tenantId) {
    return NextResponse.json({
      error: 'Missing SWIWO_EMAIL_* env vars',
      clientId: clientId ? 'set' : 'missing',
      clientSecret: clientSecret ? 'set' : 'missing',
      tenantId: tenantId ? 'set' : 'missing',
    }, { status: 500 });
  }

  try {
    await sendMail(
      to,
      '[SWIWO] Live email pipeline test — SWI-183',
      '<p>This is a live test from the SWIWO email pipeline. If you received this, the Graph integration is working correctly.</p><p>Source: SWI-183 / SWI-196</p>',
    );
    return NextResponse.json({ ok: true, to, message: 'Email sent via Graph (202 Accepted)' });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
