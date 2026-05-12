import { readFile } from 'node:fs/promises';

/**
 * Parses a targets-file body into a deduplicated, trimmed list of targets.
 *
 * Lines starting with `#`, blank lines, and inline whitespace are stripped.
 * Order is preserved (first occurrence wins) so the operator can read the log
 * in submission order.
 */
export function parseTargetsBody(body: string): string[] {
  const seen = new Set<string>();
  const result: string[] = [];

  for (const rawLine of body.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (line.length === 0 || line.startsWith('#')) {
      continue;
    }
    if (!seen.has(line)) {
      seen.add(line);
      result.push(line);
    }
  }

  return result;
}

export async function loadTargetsFromFile(path: string): Promise<string[]> {
  const body = await readFile(path, 'utf8');
  return parseTargetsBody(body);
}

const HOSTNAME_RE = /^[A-Za-z0-9]([A-Za-z0-9-]{0,61}[A-Za-z0-9])?(\.[A-Za-z0-9]([A-Za-z0-9-]{0,61}[A-Za-z0-9])?)+$/;
const IPV4_RE = /^(\d{1,3}\.){3}\d{1,3}$/;
const DIGITS_AND_DOTS_RE = /^[\d.]+$/;

export function isPlausibleTarget(value: string): boolean {
  // Pure dots/digits must be a valid IPv4 — otherwise the hostname regex would
  // misclassify malformed IPs like '10.0.0' as TLD-less hostnames.
  if (DIGITS_AND_DOTS_RE.test(value)) {
    if (!IPV4_RE.test(value)) {
      return false;
    }
    return value.split('.').every((octet) => {
      const n = Number.parseInt(octet, 10);
      return Number.isFinite(n) && n >= 0 && n <= 255;
    });
  }
  return HOSTNAME_RE.test(value);
}
