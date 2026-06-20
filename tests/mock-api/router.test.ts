import { describe, it, expect } from 'vitest';
import { parsePath } from '../../src/mock-api/router';

describe('parsePath', () => {
  it('splits pathname into segments', () => {
    const r = parsePath('/users/2');
    expect(r.pathname).toBe('/users/2');
    expect(r.segments).toEqual(['users', '2']);
    expect(r.query).toEqual({});
  });

  it('parses query params', () => {
    const r = parsePath('/posts?userId=1&x=2');
    expect(r.segments).toEqual(['posts']);
    expect(r.query).toEqual({ userId: '1', x: '2' });
  });

  it('tolerates a leading/trailing slash and full URLs', () => {
    expect(parsePath('users/2/').segments).toEqual(['users', '2']);
    expect(parsePath('https://api.test/users/2').segments).toEqual(['users', '2']);
  });

  it('returns empty segments for root', () => {
    expect(parsePath('/').segments).toEqual([]);
  });
});
