import { describe, it, expect, beforeEach } from 'vitest';
import { handle } from '../../src/mock-api/handlers';
import { resetDb } from '../../src/mock-api/store';

beforeEach(() => resetDb());

describe('GET collections and items', () => {
  it('GET /users returns 200 and an array', () => {
    const res = handle('GET', '/users');
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect((res.body as unknown[]).length).toBe(3);
    expect(res.headers['Content-Type']).toBe('application/json');
  });

  it('GET /users/2 returns the single user', () => {
    const res = handle('GET', '/users/2');
    expect(res.status).toBe(200);
    expect((res.body as { name: string }).name).toBe('Grace Hopper');
  });

  it('GET /users/999 returns 404 with an error body', () => {
    const res = handle('GET', '/users/999');
    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: 'Not found' });
  });

  it('GET /users/2/posts returns that user\'s posts', () => {
    const res = handle('GET', '/users/2/posts');
    expect(res.status).toBe(200);
    expect((res.body as unknown[]).length).toBe(1);
  });

  it('GET /users/1/posts returns all posts for user 1', () => {
    const res = handle('GET', '/users/1/posts');
    expect(res.status).toBe(200);
    expect((res.body as unknown[]).length).toBe(2);
  });

  it('GET /users/1/posts/1 returns 404 for 4-segment path', () => {
    const res = handle('GET', '/users/1/posts/1');
    expect(res.status).toBe(404);
  });

  it('GET /posts?userId=2 filters by query', () => {
    const res = handle('GET', '/posts?userId=2');
    expect(res.status).toBe(200);
    expect((res.body as { userId: number }[]).every(p => p.userId === 2)).toBe(true);
  });

  it('GET /widgets returns 404 for unknown resource', () => {
    expect(handle('GET', '/widgets').status).toBe(404);
  });
});

describe('POST / PUT / PATCH / DELETE', () => {
  it('POST /posts creates and returns 201 with a new id', () => {
    const res = handle('POST', '/posts', { userId: 1, title: 'New', body: 'Hi' });
    expect(res.status).toBe(201);
    const created = res.body as { id: number; title: string };
    expect(created.id).toBeGreaterThan(3);
    expect(created.title).toBe('New');
    // persisted
    expect((handle('GET', '/posts').body as unknown[]).length).toBe(4);
  });

  it('POST /posts with a non-object body returns 400', () => {
    expect(handle('POST', '/posts', 'not json').status).toBe(400);
  });

  it('PUT /posts/1 updates and returns 200', () => {
    const res = handle('PUT', '/posts/1', { title: 'Edited' });
    expect(res.status).toBe(200);
    expect((res.body as { title: string }).title).toBe('Edited');
  });

  it('PUT /posts/999 returns 404', () => {
    expect(handle('PUT', '/posts/999', { title: 'x' }).status).toBe(404);
  });

  it('DELETE /posts/1 returns 200 and removes it', () => {
    const res = handle('DELETE', '/posts/1');
    expect(res.status).toBe(200);
    expect(handle('GET', '/posts/1').status).toBe(404);
  });

  it('returns 405 for an unsupported method on a known path', () => {
    expect(handle('DELETE', '/users').status).toBe(405);
  });

  it('POST /users returns 405 (read-only collection)', () => {
    const res = handle('POST', '/users', { name: 'New User', email: 'new@example.com', username: 'new' });
    expect(res.status).toBe(405);
  });

  it('DELETE /todos/1 returns 405 (read-only collection)', () => {
    const res = handle('DELETE', '/todos/1');
    expect(res.status).toBe(405);
  });

  it('PATCH /posts/1 merges fields and preserves existing ones', () => {
    const res = handle('PATCH', '/posts/1', { title: 'Patched' });
    expect(res.status).toBe(200);
    const updated = res.body as { title: string; body: string };
    expect(updated.title).toBe('Patched');
    expect(updated.body).toBe('My first post about APIs.');
  });
});
