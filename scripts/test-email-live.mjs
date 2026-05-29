#!/usr/bin/env node
// Live email pipeline smoke test — uses real Graph credentials.
// Usage:
//   1. vercel env pull .env.local          (pulls Vercel env vars)
//   2. node --env-file=.env.local scripts/test-email-live.mjs <to-address>
//
// Or inline:
//   SWIWO_EMAIL_TENANT_ID=xxx SWIWO_EMAIL_CLIENT_ID=xxx \
//   SWIWO_EMAIL_CLIENT_SECRET=xxx node scripts/test-email-live.mjs you@example.com

const to = process.argv[2];
if (!to) { console.error('Usage: node scripts/test-email-live.mjs <to-email>'); process.exit(1); }

const { SWIWO_EMAIL_TENANT_ID, SWIWO_EMAIL_CLIENT_ID, SWIWO_EMAIL_CLIENT_SECRET } = process.env;
const senderUpn = process.env.SWIWO_EMAIL_SENDER_UPN ?? 'noreply@swissatwork.ch';

if (!SWIWO_EMAIL_TENANT_ID || !SWIWO_EMAIL_CLIENT_ID || !SWIWO_EMAIL_CLIENT_SECRET) {
  console.error('Missing env vars: SWIWO_EMAIL_TENANT_ID, SWIWO_EMAIL_CLIENT_ID, SWIWO_EMAIL_CLIENT_SECRET');
  process.exit(1);
}

console.log(`[1/3] Acquiring token for tenant ${SWIWO_EMAIL_TENANT_ID}...`);
const tokenRes = await fetch(
  `https://login.microsoftonline.com/${SWIWO_EMAIL_TENANT_ID}/oauth2/v2.0/token`,
  {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'client_credentials',
      client_id: SWIWO_EMAIL_CLIENT_ID,
      client_secret: SWIWO_EMAIL_CLIENT_SECRET,
      scope: 'https://graph.microsoft.com/.default',
    }),
  }
);

if (!tokenRes.ok) {
  const body = await tokenRes.text();
  console.error(`Token request failed (${tokenRes.status}):`, body);
  process.exit(1);
}

const { access_token } = await tokenRes.json();
console.log('[1/3] Token acquired ✓');

console.log(`[2/3] Sending test email from ${senderUpn} to ${to}...`);
const sendRes = await fetch(
  `https://graph.microsoft.com/v1.0/users/${encodeURIComponent(senderUpn)}/sendMail`,
  {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${access_token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      message: {
        subject: '[SWIWO] Live email pipeline test',
        body: {
          contentType: 'HTML',
          content: '<p>This is a live test from the SWIWO email pipeline (SWI-59). If you received this, the Graph integration is working correctly.</p>',
        },
        toRecipients: [{ emailAddress: { address: to } }],
      },
    }),
  }
);

if (sendRes.status === 202) {
  console.log('[2/3] Graph accepted send (202 Accepted) ✓');
} else {
  const body = await sendRes.text();
  console.error(`sendMail failed (${sendRes.status}):`, body);
  process.exit(1);
}

console.log(`[3/3] Done. Check ${to} for the test email.`);
