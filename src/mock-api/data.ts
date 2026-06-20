import type { DbShape } from './types';

export const seed: DbShape = {
  users: [
    { id: 1, name: 'Ada Lovelace', email: 'ada@example.com', username: 'ada' },
    { id: 2, name: 'Grace Hopper', email: 'grace@example.com', username: 'grace' },
    { id: 3, name: 'Alan Turing', email: 'alan@example.com', username: 'alan' },
  ],
  posts: [
    { id: 1, userId: 1, title: 'Hello, world', body: 'My first post about APIs.' },
    { id: 2, userId: 1, title: 'What is JSON?', body: 'A text format for data.' },
    { id: 3, userId: 2, title: 'Loops everywhere', body: 'Thoughts on compilers.' },
  ],
  todos: [
    { id: 1, userId: 1, title: 'Learn JSON', completed: true },
    { id: 2, userId: 1, title: 'Send a GET request', completed: false },
    { id: 3, userId: 2, title: 'Read about status codes', completed: false },
  ],
};
