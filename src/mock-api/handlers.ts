import type { ApiResponse, HttpMethod } from './types';
import { getDb } from './store';
import { parsePath } from './router';

const JSON_HEADERS = { 'Content-Type': 'application/json' };

function res(status: number, statusText: string, body: unknown): ApiResponse {
  return { status, statusText, headers: { ...JSON_HEADERS }, body };
}

const ok = (body: unknown) => res(200, 'OK', body);
const created = (body: unknown) => res(201, 'Created', body);
const badRequest = (msg = 'Bad request') => res(400, 'Bad Request', { error: msg });
const notFound = () => res(404, 'Not Found', { error: 'Not found' });
const methodNotAllowed = () => res(405, 'Method Not Allowed', { error: 'Method not allowed' });

const COLLECTIONS = ['users', 'posts', 'todos'] as const;
type Collection = (typeof COLLECTIONS)[number];

/** Collections that allow mutations (POST, PUT, PATCH, DELETE on items). */
const WRITABLE_COLLECTIONS: readonly string[] = ['posts'];

function isCollection(name: string): name is Collection {
  return (COLLECTIONS as readonly string[]).includes(name);
}

function nextId(items: { id: number }[]): number {
  return items.reduce((max, i) => Math.max(max, i.id), 0) + 1;
}

export function handle(method: HttpMethod, url: string, body?: unknown): ApiResponse {
  const { segments, query } = parsePath(url);
  if (segments.length === 0) return notFound();

  // Reject paths deeper than 3 segments (/resource/:id/sub is max)
  if (segments.length > 3) return notFound();

  const [resource, idStr, sub] = segments;
  if (!isCollection(resource)) return notFound();

  const db = getDb();
  const items = db[resource] as { id: number; userId?: number }[];
  const id = idStr !== undefined ? Number(idStr) : undefined;

  // Nested: /users/:id/posts
  if (sub !== undefined) {
    if (resource === 'users' && sub === 'posts' && method === 'GET') {
      if (Number.isNaN(id)) return badRequest('Invalid id');
      if (!db.users.some(u => u.id === id)) return notFound();
      return ok(db.posts.filter(p => p.userId === id));
    }
    return notFound();
  }

  // Collection: /resource
  if (id === undefined) {
    switch (method) {
      case 'GET': {
        if (Object.keys(query).length > 0) {
          return ok(items.filter(item =>
            Object.entries(query).every(([k, v]) => String((item as Record<string, unknown>)[k]) === v)
          ));
        }
        return ok(items);
      }
      case 'POST': {
        if (!WRITABLE_COLLECTIONS.includes(resource)) return methodNotAllowed();
        if (typeof body !== 'object' || body === null || Array.isArray(body)) {
          return badRequest('Request body must be a JSON object');
        }
        const record = { ...(body as object), id: nextId(items) } as { id: number };
        items.push(record);
        return created(record);
      }
      default:
        return methodNotAllowed();
    }
  }

  // Item: /resource/:id
  if (Number.isNaN(id)) return badRequest('Invalid id');
  const index = items.findIndex(i => i.id === id);

  switch (method) {
    case 'GET':
      return index === -1 ? notFound() : ok(items[index]);
    // PUT and PATCH share merge semantics intentionally — kept simple for beginners.
    case 'PUT':
    case 'PATCH': {
      if (!WRITABLE_COLLECTIONS.includes(resource)) return methodNotAllowed();
      if (index === -1) return notFound();
      if (typeof body !== 'object' || body === null || Array.isArray(body)) {
        return badRequest('Request body must be a JSON object');
      }
      items[index] = { ...items[index], ...(body as object), id };
      return ok(items[index]);
    }
    case 'DELETE':
      if (!WRITABLE_COLLECTIONS.includes(resource)) return methodNotAllowed();
      if (index === -1) return notFound();
      items.splice(index, 1);
      return ok({ deleted: true });
    default:
      return methodNotAllowed();
  }
}
