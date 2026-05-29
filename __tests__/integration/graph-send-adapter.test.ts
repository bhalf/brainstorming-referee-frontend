import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

// Stub env before importing the module under test
vi.stubEnv('SWIWO_EMAIL_DRY_RUN', 'true');
vi.stubEnv('SWIWO_EMAIL_CLIENT_ID', 'stub-client-id');
vi.stubEnv('SWIWO_EMAIL_CLIENT_SECRET', 'stub-client-secret');
vi.stubEnv('SWIWO_EMAIL_TENANT_ID', 'stub-tenant-id');
vi.stubEnv('SWIWO_EMAIL_SENDER_UPN', 'noreply@swissatwork.ch');

describe('graph-send-adapter — dry-run path', () => {
  let consoleSpy: ReturnType<typeof vi.spyOn>;
  let fetchSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(async () => {
    consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
    fetchSpy = vi.spyOn(globalThis, 'fetch');
  });

  afterEach(() => {
    vi.restoreAllMocks();
    // Re-clear module cache so env changes propagate between tests if needed
    vi.resetModules();
  });

  it('logs the payload and does NOT call fetch when SWIWO_EMAIL_DRY_RUN=true', async () => {
    const { sendMail } = await import('@/lib/email/graph-send-adapter');

    await sendMail('recipient@example.com', 'Test subject', '<p>Hello</p>');

    expect(consoleSpy).toHaveBeenCalledOnce();
    const logArg: string = consoleSpy.mock.calls[0][0];
    expect(logArg).toContain('[email:dry-run]');

    // Network must NOT be touched in dry-run mode
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('log output contains the recipient, subject, and body', async () => {
    const { sendMail } = await import('@/lib/email/graph-send-adapter');

    await sendMail('user@test.ch', 'Invitation', '<b>Welcome</b>');

    const logArg: string = consoleSpy.mock.calls[0][1];
    expect(logArg).toContain('user@test.ch');
    expect(logArg).toContain('Invitation');
    expect(logArg).toContain('<b>Welcome</b>');
  });
});
