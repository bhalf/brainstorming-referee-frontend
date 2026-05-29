import { emailConfig } from './config';

export class EmailNetworkError extends Error {
  constructor(message: string, public readonly cause?: unknown) {
    super(message);
    this.name = 'EmailNetworkError';
  }
}

export class EmailAuthError extends Error {
  constructor(message: string, public readonly statusCode?: number) {
    super(message);
    this.name = 'EmailAuthError';
  }
}

export class EmailApiError extends Error {
  constructor(message: string, public readonly statusCode: number, public readonly body?: string) {
    super(message);
    this.name = 'EmailApiError';
  }
}

async function acquireAccessToken(): Promise<string> {
  const { tenantId, clientId, clientSecret } = emailConfig;
  const tokenUrl = `https://login.microsoftonline.com/${tenantId}/oauth2/v2.0/token`;

  let response: Response;
  try {
    response = await fetch(tokenUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        grant_type: 'client_credentials',
        client_id: clientId,
        client_secret: clientSecret,
        scope: 'https://graph.microsoft.com/.default',
      }),
    });
  } catch (err) {
    throw new EmailNetworkError('Failed to reach token endpoint', err);
  }

  if (!response.ok) {
    const body = await response.text().catch(() => '');
    throw new EmailAuthError(`Token request failed (${response.status}): ${body}`, response.status);
  }

  const json = await response.json() as { access_token?: string };
  if (!json.access_token) {
    throw new EmailAuthError('Token response missing access_token');
  }
  return json.access_token;
}

export async function sendMail(to: string, subject: string, bodyHtml: string): Promise<void> {
  const payload = {
    message: {
      subject,
      body: { contentType: 'HTML', content: bodyHtml },
      toRecipients: [{ emailAddress: { address: to } }],
    },
  };

  if (process.env.SWIWO_EMAIL_DRY_RUN === 'true') {
    console.log('[email:dry-run] Would send mail:', JSON.stringify({ to, subject, bodyHtml }, null, 2));
    return;
  }

  const token = await acquireAccessToken();
  const { graphEndpoint, senderUpn } = emailConfig;
  const url = `${graphEndpoint}/users/${encodeURIComponent(senderUpn)}/sendMail`;

  let response: Response;
  try {
    response = await fetch(url, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });
  } catch (err) {
    throw new EmailNetworkError('Failed to reach Microsoft Graph', err);
  }

  // 202 Accepted is the success status for sendMail
  if (response.status === 401 || response.status === 403) {
    const body = await response.text().catch(() => '');
    throw new EmailAuthError(`Graph auth error (${response.status}): ${body}`, response.status);
  }

  if (!response.ok) {
    const body = await response.text().catch(() => '');
    throw new EmailApiError(`Graph sendMail failed (${response.status})`, response.status, body);
  }
}
