import { describe, expect, it } from 'vitest';

import { isLocalOrigin } from '../../src/http/isLocalOrigin';

describe('isLocalOrigin', () => {
  it.each(['http://localhost:3000', 'http://127.0.0.1:5173', 'http://localhost'])('acepta %s', origin => {
    expect(isLocalOrigin(origin)).toBe(true);
  });

  it.each([
    undefined,
    '',
    'http://evil.com',
    'http://localhost.evil.com',
    'https://localhost:3000',
    'http://192.168.1.5:3000',
  ])('rechaza %s', origin => {
    expect(isLocalOrigin(origin)).toBe(false);
  });
});
