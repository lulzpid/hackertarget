import { describe, it, expect } from 'vitest';

import { SCANS, allScanNames, isScanName } from '../src/scans.js';

describe('scans registry', () => {
  it('exposes a stable list of scan names', () => {
    expect(allScanNames()).toEqual(['whois', 'dns', 'reverseDns', 'ping', 'httpHeaders', 'traceroute', 'geoip']);
  });

  it('every scan defines a path, input selector, and result selector', () => {
    for (const scan of allScanNames()) {
      const def = SCANS[scan];
      expect(def.path.length).toBeGreaterThan(0);
      expect(def.inputSelector.length).toBeGreaterThan(0);
      expect(def.resultSelector.length).toBeGreaterThan(0);
    }
  });

  it('isScanName narrows correctly for known and unknown names', () => {
    expect(isScanName('whois')).toBe(true);
    expect(isScanName('not-a-scan')).toBe(false);
  });
});
