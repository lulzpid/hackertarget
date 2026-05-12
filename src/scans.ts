/**
 * The subset of hackertarget.com scans the CLI submits. Each entry encodes the
 * page-relative URL and the form input that takes the target value. Adding a
 * new scan is a one-line edit here; the runner is data-driven over this map.
 */

export interface ScanDefinition {
  readonly name: string;
  /** Path under hackertarget.com (without leading slash). */
  readonly path: string;
  /** CSS selector for the input that takes the target host or IP. */
  readonly inputSelector: string;
  /** CSS selector that contains the rendered result text. */
  readonly resultSelector: string;
}

export const SCANS: Readonly<Record<string, ScanDefinition>> = Object.freeze({
  whois: {
    name: 'whois',
    path: 'whois-lookup/',
    inputSelector: 'input[name="theinput"]',
    resultSelector: 'pre.scan-results',
  },
  dns: {
    name: 'dns',
    path: 'dns-lookup/',
    inputSelector: 'input[name="theinput"]',
    resultSelector: 'pre.scan-results',
  },
  reverseDns: {
    name: 'reverse-dns',
    path: 'reverse-dns/',
    inputSelector: 'input[name="theinput"]',
    resultSelector: 'pre.scan-results',
  },
  ping: {
    name: 'ping',
    path: 'online-ping-test/',
    inputSelector: 'input[name="theinput"]',
    resultSelector: 'pre.scan-results',
  },
  httpHeaders: {
    name: 'http-headers',
    path: 'http-header-check/',
    inputSelector: 'input[name="theinput"]',
    resultSelector: 'pre.scan-results',
  },
  traceroute: {
    name: 'traceroute',
    path: 'online-traceroute/',
    inputSelector: 'input[name="theinput"]',
    resultSelector: 'pre.scan-results',
  },
  geoip: {
    name: 'geoip',
    path: 'geoip-ip-location-lookup/',
    inputSelector: 'input[name="theinput"]',
    resultSelector: 'pre.scan-results',
  },
});

export type ScanName = keyof typeof SCANS;

export function isScanName(value: string): value is ScanName {
  return Object.prototype.hasOwnProperty.call(SCANS, value);
}

export function allScanNames(): readonly ScanName[] {
  return Object.keys(SCANS) as ScanName[];
}
