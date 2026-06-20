import { describe, it, expect } from 'vitest';
import { seed } from '../../src/mock-api/data';

describe('seed data', () => {
  it('has users, posts, and todos', () => {
    expect(seed.users.length).toBeGreaterThanOrEqual(3);
    expect(seed.posts.length).toBeGreaterThanOrEqual(3);
    expect(seed.todos.length).toBeGreaterThanOrEqual(3);
  });

  it('users have id, name, email, username', () => {
    const u = seed.users[0];
    expect(u).toMatchObject({
      id: expect.any(Number),
      name: expect.any(String),
      email: expect.any(String),
      username: expect.any(String),
    });
  });

  it('posts reference a userId', () => {
    expect(seed.posts.every(p => typeof p.userId === 'number')).toBe(true);
  });
});
