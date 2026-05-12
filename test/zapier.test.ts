import { describe, it, expect, vi } from 'vitest';

import { NoopDispatcher, WebhookDispatcher, dispatcherFromEnv } from '../src/zapier.js';
import type { ScanRecord } from '../src/types.js';

const SAMPLE: ScanRecord = {
  target: 'example.com',
  scan: 'whois',
  startedAt: '2026-05-12T00:00:00.000Z',
  finishedAt: '2026-05-12T00:00:01.000Z',
  result: 'Domain Name: EXAMPLE.COM',
};

describe('dispatcherFromEnv', () => {
  it('returns NoopDispatcher when ZAPIER_WEBHOOK_URL is unset', () => {
    expect(dispatcherFromEnv({})).toBeInstanceOf(NoopDispatcher);
  });

  it('returns NoopDispatcher when ZAPIER_WEBHOOK_URL is empty', () => {
    expect(dispatcherFromEnv({ ZAPIER_WEBHOOK_URL: '' })).toBeInstanceOf(NoopDispatcher);
  });

  it('returns WebhookDispatcher when ZAPIER_WEBHOOK_URL is set', () => {
    expect(dispatcherFromEnv({ ZAPIER_WEBHOOK_URL: 'https://hooks.zapier.com/abc' })).toBeInstanceOf(
      WebhookDispatcher,
    );
  });
});

describe('WebhookDispatcher', () => {
  it('POSTs the record as JSON to the configured URL', async () => {
    const fakeFetch = vi.fn(async () => new Response(null, { status: 200 })) as unknown as typeof fetch;
    const dispatcher = new WebhookDispatcher('https://hooks.zapier.com/abc', fakeFetch);

    await dispatcher.dispatch(SAMPLE);

    expect(fakeFetch).toHaveBeenCalledOnce();
    const [url, init] = (fakeFetch as unknown as ReturnType<typeof vi.fn>).mock.calls[0]!;
    expect(url).toBe('https://hooks.zapier.com/abc');
    expect(init?.method).toBe('POST');
    expect(JSON.parse(init?.body as string)).toEqual(SAMPLE);
  });

  it('throws on a non-2xx response', async () => {
    const fakeFetch = vi.fn(async () => new Response(null, { status: 500 })) as unknown as typeof fetch;
    const dispatcher = new WebhookDispatcher('https://hooks.zapier.com/abc', fakeFetch);

    await expect(dispatcher.dispatch(SAMPLE)).rejects.toThrow(/HTTP 500/);
  });
});
