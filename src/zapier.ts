/**
 * Posts scan results to a Zapier webhook so they land in a Drive folder. The
 * webhook URL is read from `ZAPIER_WEBHOOK_URL`; if unset, dispatch is a
 * no-op and the result still prints to stdout.
 */

import type { ScanRecord } from './types.js';

export interface ZapierDispatcher {
  dispatch(record: ScanRecord): Promise<void>;
}

export class NoopDispatcher implements ZapierDispatcher {
  async dispatch(_record: ScanRecord): Promise<void> {
    // Intentionally empty.
  }
}

export class WebhookDispatcher implements ZapierDispatcher {
  constructor(
    private readonly webhookUrl: string,
    private readonly fetcher: typeof fetch = fetch,
  ) {
    if (!webhookUrl) {
      throw new Error('webhookUrl is required.');
    }
  }

  async dispatch(record: ScanRecord): Promise<void> {
    const response = await this.fetcher(this.webhookUrl, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(record),
    });
    if (!response.ok) {
      throw new Error(`Zapier returned HTTP ${response.status}.`);
    }
  }
}

export function dispatcherFromEnv(env: Record<string, string | undefined> = process.env): ZapierDispatcher {
  const url = env['ZAPIER_WEBHOOK_URL'];
  if (!url || url.length === 0) {
    return new NoopDispatcher();
  }
  return new WebhookDispatcher(url);
}
