import { describe, it, expect, vi } from 'vitest';

import { runScans } from '../src/runner.js';
import type { ScanRecord, ScanSubmitter } from '../src/types.js';
import { NoopDispatcher } from '../src/zapier.js';

class FakeSubmitter implements ScanSubmitter {
  public readonly calls: Array<{ target: string; scan: string }> = [];
  constructor(private readonly result: (target: string, scan: string) => string) {}
  async submit(target: string, scan: 'whois' | 'dns' | 'reverseDns' | 'ping' | 'httpHeaders' | 'traceroute' | 'geoip'): Promise<string> {
    this.calls.push({ target, scan });
    return this.result(target, scan);
  }
}

describe('runScans', () => {
  it('cross-products targets with scans in order', async () => {
    const submitter = new FakeSubmitter((target, scan) => `${target}::${scan}`);
    const records = await runScans(['a.com', 'b.com'], ['whois', 'dns'], {
      submitter,
      dispatcher: new NoopDispatcher(),
    });

    expect(submitter.calls).toEqual([
      { target: 'a.com', scan: 'whois' },
      { target: 'a.com', scan: 'dns' },
      { target: 'b.com', scan: 'whois' },
      { target: 'b.com', scan: 'dns' },
    ]);

    expect(records.map((r) => r.result)).toEqual(['a.com::whois', 'a.com::dns', 'b.com::whois', 'b.com::dns']);
  });

  it('calls the dispatcher exactly once per record', async () => {
    const submitter = new FakeSubmitter(() => 'ok');
    const dispatcher = { dispatch: vi.fn(async () => {}) };
    await runScans(['a.com', 'b.com'], ['whois'], { submitter, dispatcher });
    expect(dispatcher.dispatch).toHaveBeenCalledTimes(2);
  });

  it('invokes onResult before dispatch so stdout precedes side effects', async () => {
    const submitter = new FakeSubmitter(() => 'ok');
    const order: string[] = [];
    const dispatcher = {
      dispatch: async (_: ScanRecord) => {
        order.push('dispatch');
      },
    };
    await runScans(['a.com'], ['whois'], {
      submitter,
      dispatcher,
      onResult: () => order.push('onResult'),
    });
    expect(order).toEqual(['onResult', 'dispatch']);
  });
});
