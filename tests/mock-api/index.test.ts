import { describe, it, expect, beforeEach } from 'vitest';
import { request } from '../../src/mock-api';
import { resetDb } from '../../src/mock-api/store';

beforeEach(() => resetDb());

describe('request()', () => {
  it('resolves to a response (delay 0 in tests)', async () => {
    const res = await request('GET', '/users/1', undefined, { delayMs: 0 });
    expect(res.status).toBe(200);
    expect((res.body as { id: number }).id).toBe(1);
  });

  it('returns a 404 response object rather than throwing', async () => {
    const res = await request('GET', '/users/999', undefined, { delayMs: 0 });
    expect(res.status).toBe(404);
  });
});
