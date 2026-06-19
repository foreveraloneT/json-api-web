import { describe, it, expect, beforeEach } from 'vitest';
import { getDb, resetDb } from '../../src/mock-api/store';

describe('store', () => {
  beforeEach(() => resetDb());

  it('returns a working copy seeded from data', () => {
    expect(getDb().users.length).toBe(3);
  });

  it('mutations persist until reset', () => {
    getDb().users.push({ id: 99, name: 'X', email: 'x@x.com', username: 'x' });
    expect(getDb().users.length).toBe(4);
    resetDb();
    expect(getDb().users.length).toBe(3);
  });

  it('does not mutate the original seed', async () => {
    getDb().users[0].name = 'CHANGED';
    resetDb();
    expect(getDb().users[0].name).toBe('Ada Lovelace');
  });
});
