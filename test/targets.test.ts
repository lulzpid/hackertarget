import { describe, it, expect } from 'vitest';

import { isPlausibleTarget, parseTargetsBody } from '../src/targets.js';

describe('parseTargetsBody', () => {
  it('strips blank lines and comments', () => {
    const body = `
      # comment
      example.com

      # another
      sub.example.com
    `;
    expect(parseTargetsBody(body)).toEqual(['example.com', 'sub.example.com']);
  });

  it('deduplicates while preserving first-seen order', () => {
    const body = ['a.example.com', 'b.example.com', 'a.example.com', 'c.example.com'].join('\n');
    expect(parseTargetsBody(body)).toEqual(['a.example.com', 'b.example.com', 'c.example.com']);
  });

  it('handles both LF and CRLF line endings', () => {
    expect(parseTargetsBody('a.com\r\nb.com\nc.com\r\n')).toEqual(['a.com', 'b.com', 'c.com']);
  });
});

describe('isPlausibleTarget', () => {
  it.each([
    'example.com',
    'sub.example.com',
    '10.0.0.1',
    '192.168.1.255',
  ])('accepts %s', (target) => {
    expect(isPlausibleTarget(target)).toBe(true);
  });

  it.each([
    '',
    '   ',
    'no_dots',
    '999.999.999.999',
    '256.0.0.1',
    '10.0.0',
    'http://example.com',
    'example..com',
  ])('rejects %s', (target) => {
    expect(isPlausibleTarget(target)).toBe(false);
  });
});
