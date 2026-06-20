import { describe, it, expect } from 'vitest';
import { getTask, validateTask } from '../../src/lib/tasks';
import type { ApiResponse } from '../../src/mock-api/types';

const userResponse: ApiResponse = {
  status: 200, statusText: 'OK', headers: {},
  body: { id: 2, name: 'Grace Hopper', email: 'grace@example.com', username: 'grace' },
};

describe('tasks', () => {
  it('returns a task definition by id', () => {
    const t = getTask('get-user-2');
    expect(t?.prompt).toMatch(/user/i);
    expect(t?.expected.method).toBe('GET');
  });

  it('passes when method and path match', () => {
    const r = validateTask('get-user-2', { method: 'GET', url: '/users/2' }, userResponse);
    expect(r.pass).toBe(true);
  });

  it('fails with a hint when the path is wrong', () => {
    const r = validateTask('get-user-2', { method: 'GET', url: '/users/1' }, userResponse);
    expect(r.pass).toBe(false);
    expect(r.message).toBeTruthy();
  });

  it('fails when the method is wrong', () => {
    const r = validateTask('get-user-2', { method: 'POST', url: '/users/2' }, userResponse);
    expect(r.pass).toBe(false);
  });

  it('fails when method+path match but the API returned an error status', () => {
    const errorResponse: ApiResponse = {
      status: 404, statusText: 'Not Found', headers: {},
      body: { error: 'Not found' },
    };
    const r = validateTask('get-user-2', { method: 'GET', url: '/users/2' }, errorResponse);
    expect(r.pass).toBe(false);
    expect(r.message).toMatch(/404/);
  });

  it('create-post task has a defaultBody that is valid JSON', () => {
    const t = getTask('create-post');
    expect(typeof t?.defaultBody).toBe('string');
    expect(() => JSON.parse(t!.defaultBody!)).not.toThrow();
  });
});
