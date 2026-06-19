# JSON & API Academy Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a static, interactive website that teaches complete beginners RESTful APIs and JSON through short guided lessons, each reinforced by a live in-browser mock-API playground.

**Architecture:** Astro renders lessons (MDX) as static HTML; interactive behavior lives in small Preact islands (Playground, KnowledgeCheck, ProgressMenu) that hydrate only where needed. A pure-TypeScript mock REST API (no network) powers every playground. Progress persists in `localStorage`.

**Tech Stack:** Astro, Vite, Tailwind CSS v4, Preact, MDX, Vitest, TypeScript.

**Reference spec:** `docs/superpowers/specs/2026-06-19-json-api-learning-site-design.md`

---

## File Structure (target)

```
json-api-web/
├─ astro.config.mjs                # integrations: preact, mdx, tailwind(vite)
├─ tsconfig.json
├─ vitest.config.ts
├─ package.json
├─ src/
│  ├─ content.config.ts            # lessons collection: glob loader + Zod schema
│  ├─ styles/global.css            # Tailwind import + friendly/playful theme tokens
│  ├─ layouts/BaseLayout.astro     # html shell, header, progress bar, fonts
│  ├─ pages/
│  │  ├─ index.astro               # homepage + course map
│  │  ├─ lessons/[...slug].astro   # renders each MDX lesson
│  │  └─ sandbox.astro             # freeform playground page
│  ├─ content/lessons/             # ~12 MDX lessons (4 modules)
│  ├─ components/
│  │  ├─ Callout.astro             # static "note/tip" box used in lessons
│  │  ├─ ProgressMenu.tsx          # Preact island: collapsible lesson menu + checks
│  │  ├─ Playground.tsx            # Preact island: guided + freeform sandbox
│  │  ├─ KnowledgeCheck.tsx        # Preact island: end-of-lesson quiz
│  │  └─ JsonView.tsx              # Preact: syntax-highlighted, collapsible JSON
│  ├─ mock-api/
│  │  ├─ types.ts                  # HttpMethod, ApiResponse, DbShape
│  │  ├─ data.ts                   # immutable seed users/posts/todos
│  │  ├─ store.ts                  # mutable db + resetDb()
│  │  ├─ router.ts                 # parsePath(url) → {pathname,segments,query}
│  │  ├─ handlers.ts              # handle(method,url,body) → ApiResponse (pure)
│  │  └─ index.ts                  # request(...) async wrapper (adds delay)
│  └─ lib/
│     ├─ lessons.ts                # ordered module/lesson metadata (single source)
│     ├─ tasks.ts                  # guided-task registry + validateTask()
│     ├─ quizzes.ts                # quiz registry
│     └─ progress.ts               # localStorage-backed progress store
└─ tests/                          # Vitest unit/component tests mirror src paths
```

Files that change together live together (mock-api as one unit, lib as one unit). Each file has one responsibility.

---

## Phase 1 — Project scaffold & configuration

### Task 1: Scaffold Astro project with integrations

**Files:**
- Create: `package.json`, `astro.config.mjs`, `tsconfig.json` (via scaffold)
- The working directory `/Users/sutee/Documents/Workspace/foreveraloneT/json-api-web` already exists, is a git repo, and contains `docs/` and `.gitignore`.

- [ ] **Step 1: Scaffold Astro into the current (non-empty) directory**

The dir already has `docs/` and `.gitignore`. Use the `npm create astro` minimal template, pointing at the current directory. When prompted that the directory is not empty, choose to continue (it only adds files, won't delete `docs/`).

Run:
```bash
npm create astro@latest -- . --template minimal --no-install --no-git --skip-houston
```
Expected: scaffolds `src/`, `astro.config.mjs`, `package.json`, `tsconfig.json` alongside existing `docs/`.

- [ ] **Step 2: Install dependencies**

Run:
```bash
npm install
```
Expected: `node_modules/` created, no errors.

- [ ] **Step 3: Add Preact, MDX, and Tailwind integrations**

Run (accept all prompts with `--yes`):
```bash
npx astro add preact mdx tailwind --yes
```
Expected: installs `@astrojs/preact`, `@astrojs/mdx`, `tailwindcss`, `@tailwindcss/vite`; updates `astro.config.mjs` integrations and Vite plugins; creates/updates a Tailwind CSS entry.

- [ ] **Step 4: Verify the dev server boots**

Run:
```bash
npm run build
```
Expected: build succeeds (the starter page builds). If it fails, fix config before proceeding.

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "chore: scaffold Astro project with Preact, MDX, Tailwind"
```

---

### Task 2: Add Vitest with Preact testing support

**Files:**
- Create: `vitest.config.ts`
- Modify: `package.json` (scripts + devDeps)
- Create: `tests/smoke.test.ts`

- [ ] **Step 1: Install test dependencies**

Run:
```bash
npm install -D vitest @testing-library/preact @testing-library/jest-dom jsdom
```
Expected: packages added to devDependencies.

- [ ] **Step 2: Create Vitest config**

Create `vitest.config.ts`:
```ts
import { defineConfig } from 'vitest/config';
import preact from '@preact/preset-vite';

export default defineConfig({
  plugins: [preact()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./tests/setup.ts'],
    include: ['tests/**/*.test.ts', 'tests/**/*.test.tsx'],
  },
});
```

- [ ] **Step 3: Install the Preact Vite preset and create the test setup file**

Run:
```bash
npm install -D @preact/preset-vite
```

Create `tests/setup.ts`:
```ts
import '@testing-library/jest-dom';
```

- [ ] **Step 4: Add test scripts to package.json**

In `package.json` `"scripts"`, add:
```json
"test": "vitest run",
"test:watch": "vitest"
```

- [ ] **Step 5: Write a smoke test**

Create `tests/smoke.test.ts`:
```ts
import { describe, it, expect } from 'vitest';

describe('test harness', () => {
  it('runs', () => {
    expect(1 + 1).toBe(2);
  });
});
```

- [ ] **Step 6: Run the smoke test (verify harness works)**

Run:
```bash
npm test
```
Expected: PASS, 1 test passed.

- [ ] **Step 7: Commit**

```bash
git add -A
git commit -m "test: add Vitest + Preact testing harness"
```

---

### Task 3: Tailwind theme tokens and base layout

**Files:**
- Modify: `src/styles/global.css` (created by `astro add tailwind`)
- Create: `src/layouts/BaseLayout.astro`

- [ ] **Step 1: Define the friendly/playful theme in global.css**

Replace `src/styles/global.css` contents with (Tailwind v4 `@theme` tokens):
```css
@import "tailwindcss";

@theme {
  --color-brand-50: #fff7ed;
  --color-brand-100: #ffedd5;
  --color-brand-300: #fdba74;
  --color-brand-500: #f97316;
  --color-brand-600: #ea580c;
  --color-brand-700: #c2410c;
  --color-ink-700: #7c2d12;
  --color-ink-900: #431407;
  --font-sans: "Nunito", ui-rounded, system-ui, sans-serif;
  --font-mono: "JetBrains Mono", ui-monospace, monospace;
  --radius-card: 1rem;
}

html { font-family: var(--font-sans); }
body { background: var(--color-brand-50); color: var(--color-ink-900); }
```

- [ ] **Step 2: Create BaseLayout**

Create `src/layouts/BaseLayout.astro`:
```astro
---
import '../styles/global.css';
import ProgressMenu from '../components/ProgressMenu.tsx';
const { title = 'JSON & API Academy' } = Astro.props;
---
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>{title}</title>
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link href="https://fonts.googleapis.com/css2?family=Nunito:wght@400;700;800&family=JetBrains+Mono&display=swap" rel="stylesheet" />
  </head>
  <body class="min-h-screen">
    <header class="sticky top-0 z-20 bg-brand-50/90 backdrop-blur border-b border-brand-100">
      <div class="mx-auto max-w-5xl flex items-center gap-3 px-4 py-3">
        <a href="/" class="flex items-center gap-2 font-extrabold text-brand-700">
          <span class="grid place-items-center w-9 h-9 rounded-xl bg-brand-500 text-white">{`{ }`}</span>
          JSON &amp; API Academy
        </a>
        <div class="ml-auto">
          <ProgressMenu client:load />
        </div>
      </div>
    </header>
    <main class="mx-auto max-w-3xl px-4 py-8">
      <slot />
    </main>
  </body>
</html>
```

- [ ] **Step 3: Verify build (ProgressMenu stub needed)**

This references `ProgressMenu.tsx`, created in Task 11. Until then, create a temporary stub `src/components/ProgressMenu.tsx`:
```tsx
export default function ProgressMenu() {
  return null;
}
```
Run:
```bash
npm run build
```
Expected: build succeeds.

- [ ] **Step 4: Commit**

```bash
git add -A
git commit -m "feat: add friendly theme tokens and base layout"
```

---

## Phase 2 — Mock API engine (TDD core)

### Task 4: Types and seed data

**Files:**
- Create: `src/mock-api/types.ts`
- Create: `src/mock-api/data.ts`
- Test: `tests/mock-api/data.test.ts`

- [ ] **Step 1: Write the failing test for seed data shape**

Create `tests/mock-api/data.test.ts`:
```ts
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
```

- [ ] **Step 2: Run test to verify it fails**

Run:
```bash
npx vitest run tests/mock-api/data.test.ts
```
Expected: FAIL — cannot find module `data`.

- [ ] **Step 3: Create types**

Create `src/mock-api/types.ts`:
```ts
export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

export interface User { id: number; name: string; email: string; username: string; }
export interface Post { id: number; userId: number; title: string; body: string; }
export interface Todo { id: number; userId: number; title: string; completed: boolean; }

export interface DbShape { users: User[]; posts: Post[]; todos: Todo[]; }

export interface ApiResponse {
  status: number;
  statusText: string;
  headers: Record<string, string>;
  body: unknown;
}
```

- [ ] **Step 4: Create seed data**

Create `src/mock-api/data.ts`:
```ts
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
```

- [ ] **Step 5: Run test to verify it passes**

Run:
```bash
npx vitest run tests/mock-api/data.test.ts
```
Expected: PASS, 3 tests.

- [ ] **Step 6: Commit**

```bash
git add -A
git commit -m "feat(mock-api): add types and seed data"
```

---

### Task 5: Mutable store with reset

**Files:**
- Create: `src/mock-api/store.ts`
- Test: `tests/mock-api/store.test.ts`

- [ ] **Step 1: Write the failing test**

Create `tests/mock-api/store.test.ts`:
```ts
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
```

- [ ] **Step 2: Run test to verify it fails**

Run:
```bash
npx vitest run tests/mock-api/store.test.ts
```
Expected: FAIL — cannot find module `store`.

- [ ] **Step 3: Implement the store**

Create `src/mock-api/store.ts`:
```ts
import type { DbShape } from './types';
import { seed } from './data';

function clone(db: DbShape): DbShape {
  return JSON.parse(JSON.stringify(db));
}

let db: DbShape = clone(seed);

export function getDb(): DbShape {
  return db;
}

export function resetDb(): void {
  db = clone(seed);
}
```

- [ ] **Step 4: Run test to verify it passes**

Run:
```bash
npx vitest run tests/mock-api/store.test.ts
```
Expected: PASS, 3 tests.

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "feat(mock-api): add mutable store with reset"
```

---

### Task 6: URL parser (router)

**Files:**
- Create: `src/mock-api/router.ts`
- Test: `tests/mock-api/router.test.ts`

- [ ] **Step 1: Write the failing test**

Create `tests/mock-api/router.test.ts`:
```ts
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
```

- [ ] **Step 2: Run test to verify it fails**

Run:
```bash
npx vitest run tests/mock-api/router.test.ts
```
Expected: FAIL — cannot find module `router`.

- [ ] **Step 3: Implement the parser**

Create `src/mock-api/router.ts`:
```ts
export interface ParsedPath {
  pathname: string;
  segments: string[];
  query: Record<string, string>;
}

export function parsePath(url: string): ParsedPath {
  // Accept full URLs or bare paths by resolving against a dummy base.
  const u = new URL(url, 'http://mock.local');
  const pathname = u.pathname.replace(/\/+$/, '') || '/';
  const segments = pathname.split('/').filter(Boolean);
  const query: Record<string, string> = {};
  u.searchParams.forEach((v, k) => { query[k] = v; });
  return { pathname: pathname === '' ? '/' : pathname, segments, query };
}
```

- [ ] **Step 4: Run test to verify it passes**

Run:
```bash
npx vitest run tests/mock-api/router.test.ts
```
Expected: PASS, 4 tests.

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "feat(mock-api): add URL parser"
```

---

### Task 7: Request handlers (the route logic)

**Files:**
- Create: `src/mock-api/handlers.ts`
- Test: `tests/mock-api/handlers.test.ts`

This is the most important logic in the project — it gets the most coverage.

- [ ] **Step 1: Write the failing tests (GET routes)**

Create `tests/mock-api/handlers.test.ts`:
```ts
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
    const res = handle('GET', '/users/1/posts');
    expect(res.status).toBe(200);
    expect((res.body as unknown[]).length).toBe(2);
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
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run:
```bash
npx vitest run tests/mock-api/handlers.test.ts
```
Expected: FAIL — cannot find module `handlers`.

- [ ] **Step 3: Implement the handlers**

Create `src/mock-api/handlers.ts`:
```ts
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

function isCollection(name: string): name is Collection {
  return (COLLECTIONS as readonly string[]).includes(name);
}

function nextId(items: { id: number }[]): number {
  return items.reduce((max, i) => Math.max(max, i.id), 0) + 1;
}

export function handle(method: HttpMethod, url: string, body?: unknown): ApiResponse {
  const { segments, query } = parsePath(url);
  if (segments.length === 0) return notFound();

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
    case 'PUT':
    case 'PATCH': {
      if (index === -1) return notFound();
      if (typeof body !== 'object' || body === null || Array.isArray(body)) {
        return badRequest('Request body must be a JSON object');
      }
      items[index] = { ...items[index], ...(body as object), id };
      return ok(items[index]);
    }
    case 'DELETE':
      if (index === -1) return notFound();
      items.splice(index, 1);
      return ok({ deleted: true });
    default:
      return methodNotAllowed();
  }
}
```

- [ ] **Step 4: Run tests to verify they pass**

Run:
```bash
npx vitest run tests/mock-api/handlers.test.ts
```
Expected: PASS, all tests.

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "feat(mock-api): add request handlers for all routes"
```

---

### Task 8: Async request() wrapper

**Files:**
- Create: `src/mock-api/index.ts`
- Test: `tests/mock-api/index.test.ts`

- [ ] **Step 1: Write the failing test**

Create `tests/mock-api/index.test.ts`:
```ts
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
```

- [ ] **Step 2: Run test to verify it fails**

Run:
```bash
npx vitest run tests/mock-api/index.test.ts
```
Expected: FAIL — cannot find module `index`.

- [ ] **Step 3: Implement the wrapper**

Create `src/mock-api/index.ts`:
```ts
import type { ApiResponse, HttpMethod } from './types';
import { handle } from './handlers';

export type { ApiResponse, HttpMethod } from './types';
export { resetDb } from './store';

export interface RequestOptions { delayMs?: number; }

export async function request(
  method: HttpMethod,
  url: string,
  body?: unknown,
  opts: RequestOptions = {}
): Promise<ApiResponse> {
  const delayMs = opts.delayMs ?? 300;
  if (delayMs > 0) await new Promise(r => setTimeout(r, delayMs));
  return handle(method, url, body);
}
```

- [ ] **Step 4: Run test to verify it passes**

Run:
```bash
npx vitest run tests/mock-api/index.test.ts
```
Expected: PASS, 2 tests.

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "feat(mock-api): add async request wrapper with delay"
```

---

## Phase 3 — Application logic (lib)

### Task 9: Lessons metadata (single source of order)

**Files:**
- Create: `src/lib/lessons.ts`
- Test: `tests/lib/lessons.test.ts`

- [ ] **Step 1: Write the failing test**

Create `tests/lib/lessons.test.ts`:
```ts
import { describe, it, expect } from 'vitest';
import { MODULES, ALL_LESSON_SLUGS, nextSlug } from '../../src/lib/lessons';

describe('lessons metadata', () => {
  it('has 4 modules', () => {
    expect(MODULES.length).toBe(4);
  });

  it('exposes every lesson slug in order', () => {
    expect(ALL_LESSON_SLUGS[0]).toBe('json-fundamentals/what-is-json');
    expect(ALL_LESSON_SLUGS.length).toBe(12);
  });

  it('nextSlug returns the following lesson or null at the end', () => {
    expect(nextSlug(ALL_LESSON_SLUGS[0])).toBe(ALL_LESSON_SLUGS[1]);
    expect(nextSlug(ALL_LESSON_SLUGS[11])).toBeNull();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run:
```bash
npx vitest run tests/lib/lessons.test.ts
```
Expected: FAIL — cannot find module `lessons`.

- [ ] **Step 3: Implement lessons metadata**

Create `src/lib/lessons.ts`:
```ts
export interface LessonRef { slug: string; title: string; }
export interface ModuleRef { id: string; title: string; lessons: LessonRef[]; }

export const MODULES: ModuleRef[] = [
  {
    id: 'json-fundamentals',
    title: 'JSON Fundamentals',
    lessons: [
      { slug: 'json-fundamentals/what-is-json', title: 'What is JSON?' },
      { slug: 'json-fundamentals/data-types', title: 'JSON Data Types' },
      { slug: 'json-fundamentals/nesting', title: 'Nesting & Reading Structure' },
    ],
  },
  {
    id: 'apis-and-rest',
    title: 'What is an API / REST',
    lessons: [
      { slug: 'apis-and-rest/client-and-server', title: 'Client & Server' },
      { slug: 'apis-and-rest/resources-and-endpoints', title: 'Resources & Endpoints' },
      { slug: 'apis-and-rest/rest-principles', title: 'REST Principles' },
    ],
  },
  {
    id: 'http-methods',
    title: 'HTTP Methods & Status Codes',
    lessons: [
      { slug: 'http-methods/get-requests', title: 'GET & Reading Data' },
      { slug: 'http-methods/crud', title: 'POST, PUT & DELETE (CRUD)' },
      { slug: 'http-methods/status-codes', title: 'Status Codes' },
    ],
  },
  {
    id: 'requests-in-depth',
    title: 'Requests in Depth',
    lessons: [
      { slug: 'requests-in-depth/urls-and-query', title: 'URLs & Query Params' },
      { slug: 'requests-in-depth/headers', title: 'Headers' },
      { slug: 'requests-in-depth/request-bodies', title: 'Request Bodies' },
    ],
  },
];

export const ALL_LESSON_SLUGS: string[] =
  MODULES.flatMap(m => m.lessons.map(l => l.slug));

export function nextSlug(slug: string): string | null {
  const i = ALL_LESSON_SLUGS.indexOf(slug);
  if (i === -1 || i === ALL_LESSON_SLUGS.length - 1) return null;
  return ALL_LESSON_SLUGS[i + 1];
}
```

- [ ] **Step 4: Run test to verify it passes**

Run:
```bash
npx vitest run tests/lib/lessons.test.ts
```
Expected: PASS, 3 tests.

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "feat(lib): add lessons metadata and ordering helpers"
```

---

### Task 10: Progress store (localStorage)

**Files:**
- Create: `src/lib/progress.ts`
- Test: `tests/lib/progress.test.ts`

- [ ] **Step 1: Write the failing test**

Create `tests/lib/progress.test.ts`:
```ts
import { describe, it, expect, beforeEach } from 'vitest';
import { getProgress, markComplete, isComplete, completionRatio, resetProgress } from '../../src/lib/progress';

beforeEach(() => {
  localStorage.clear();
  resetProgress();
});

describe('progress store', () => {
  it('starts empty', () => {
    expect(getProgress().completed).toEqual([]);
  });

  it('marks a lesson complete and persists to localStorage', () => {
    markComplete('json-fundamentals/what-is-json');
    expect(isComplete('json-fundamentals/what-is-json')).toBe(true);
    expect(localStorage.getItem('jaa.progress')).toContain('what-is-json');
  });

  it('is idempotent', () => {
    markComplete('a'); markComplete('a');
    expect(getProgress().completed.filter(s => s === 'a').length).toBe(1);
  });

  it('completionRatio reflects completed / total', () => {
    expect(completionRatio(4)).toBe(0);
    markComplete('a'); markComplete('b');
    expect(completionRatio(4)).toBe(0.5);
  });

  it('degrades gracefully if localStorage throws', () => {
    const orig = Storage.prototype.setItem;
    Storage.prototype.setItem = () => { throw new Error('blocked'); };
    expect(() => markComplete('x')).not.toThrow();
    Storage.prototype.setItem = orig;
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run:
```bash
npx vitest run tests/lib/progress.test.ts
```
Expected: FAIL — cannot find module `progress`.

- [ ] **Step 3: Implement the progress store**

Create `src/lib/progress.ts`:
```ts
const KEY = 'jaa.progress';

export interface Progress { completed: string[]; }

let memory: Progress = { completed: [] };

function load(): Progress {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) memory = JSON.parse(raw) as Progress;
  } catch {
    /* private mode or unavailable — fall back to memory */
  }
  return memory;
}

function save(p: Progress): void {
  memory = p;
  try {
    localStorage.setItem(KEY, JSON.stringify(p));
  } catch {
    /* ignore — progress degrades to in-memory only */
  }
}

export function getProgress(): Progress {
  return load();
}

export function isComplete(slug: string): boolean {
  return load().completed.includes(slug);
}

export function markComplete(slug: string): void {
  const p = load();
  if (!p.completed.includes(slug)) {
    save({ completed: [...p.completed, slug] });
  }
}

export function completionRatio(total: number): number {
  if (total <= 0) return 0;
  return load().completed.length / total;
}

export function resetProgress(): void {
  save({ completed: [] });
}
```

- [ ] **Step 4: Run test to verify it passes**

Run:
```bash
npx vitest run tests/lib/progress.test.ts
```
Expected: PASS, 5 tests.

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "feat(lib): add localStorage-backed progress store"
```

---

### Task 11: Guided-task registry and validator

**Files:**
- Create: `src/lib/tasks.ts`
- Test: `tests/lib/tasks.test.ts`

- [ ] **Step 1: Write the failing test**

Create `tests/lib/tasks.test.ts`:
```ts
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
});
```

- [ ] **Step 2: Run test to verify it fails**

Run:
```bash
npx vitest run tests/lib/tasks.test.ts
```
Expected: FAIL — cannot find module `tasks`.

- [ ] **Step 3: Implement tasks registry + validator**

Create `src/lib/tasks.ts`:
```ts
import type { ApiResponse, HttpMethod } from '../mock-api/types';
import { parsePath } from '../mock-api/router';

export interface AttemptedRequest { method: HttpMethod; url: string; }

export interface TaskDef {
  id: string;
  prompt: string;
  hint: string;
  successMessage: string;
  expected: { method: HttpMethod; path: string };
}

export interface ValidationResult { pass: boolean; message: string; }

const TASKS: Record<string, TaskDef> = {
  'get-user-2': {
    id: 'get-user-2',
    prompt: 'Fetch the user with id 2 and find their email.',
    hint: 'Use the GET method with the path /users/2.',
    successMessage: 'Nice! You fetched user #2.',
    expected: { method: 'GET', path: '/users/2' },
  },
  'list-users': {
    id: 'list-users',
    prompt: 'Get the full list of users.',
    hint: 'GET the /users collection (no id).',
    successMessage: 'That\'s the whole users collection.',
    expected: { method: 'GET', path: '/users' },
  },
  'create-post': {
    id: 'create-post',
    prompt: 'Create a new post by sending a POST to /posts with a JSON body.',
    hint: 'Choose POST, set the path to /posts, and add a body like {"userId":1,"title":"Hi","body":"..."}.',
    successMessage: 'You created a post — notice the 201 status and the new id!',
    expected: { method: 'POST', path: '/posts' },
  },
  'filter-posts': {
    id: 'filter-posts',
    prompt: 'Get only the posts written by user 2 using a query parameter.',
    hint: 'Add ?userId=2 to the /posts path.',
    successMessage: 'Query parameters let you filter a collection.',
    expected: { method: 'GET', path: '/posts?userId=2' },
  },
  'delete-post': {
    id: 'delete-post',
    prompt: 'Delete the post with id 1.',
    hint: 'Use the DELETE method on /posts/1.',
    successMessage: 'Deleted! A follow-up GET would now return 404.',
    expected: { method: 'DELETE', path: '/posts/1' },
  },
};

export function getTask(id: string): TaskDef | undefined {
  return TASKS[id];
}

function normalize(path: string): string {
  const { pathname, query } = parsePath(path);
  const keys = Object.keys(query).sort();
  const qs = keys.map(k => `${k}=${query[k]}`).join('&');
  return qs ? `${pathname}?${qs}` : pathname;
}

export function validateTask(
  id: string,
  attempt: AttemptedRequest,
  _response: ApiResponse
): ValidationResult {
  const task = TASKS[id];
  if (!task) return { pass: false, message: 'Unknown task.' };

  if (attempt.method !== task.expected.method) {
    return { pass: false, message: `Try a different HTTP method. ${task.hint}` };
  }
  if (normalize(attempt.url) !== normalize(task.expected.path)) {
    return { pass: false, message: `The path isn't quite right. ${task.hint}` };
  }
  return { pass: true, message: task.successMessage };
}
```

- [ ] **Step 4: Run test to verify it passes**

Run:
```bash
npx vitest run tests/lib/tasks.test.ts
```
Expected: PASS, 4 tests.

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "feat(lib): add guided-task registry and validator"
```

---

### Task 12: Quiz registry

**Files:**
- Create: `src/lib/quizzes.ts`
- Test: `tests/lib/quizzes.test.ts`

- [ ] **Step 1: Write the failing test**

Create `tests/lib/quizzes.test.ts`:
```ts
import { describe, it, expect } from 'vitest';
import { getQuiz, isCorrect } from '../../src/lib/quizzes';

describe('quizzes', () => {
  it('returns a quiz by id with at least one question', () => {
    const q = getQuiz('json-types');
    expect(q?.questions.length).toBeGreaterThanOrEqual(1);
  });

  it('each question has a valid correct index', () => {
    const q = getQuiz('json-types')!;
    for (const question of q.questions) {
      expect(question.options[question.correctIndex]).toBeTruthy();
    }
  });

  it('isCorrect checks the chosen option', () => {
    const q = getQuiz('json-types')!;
    const first = q.questions[0];
    expect(isCorrect(first, first.correctIndex)).toBe(true);
    expect(isCorrect(first, (first.correctIndex + 1) % first.options.length)).toBe(false);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run:
```bash
npx vitest run tests/lib/quizzes.test.ts
```
Expected: FAIL — cannot find module `quizzes`.

- [ ] **Step 3: Implement the quiz registry**

Create `src/lib/quizzes.ts`:
```ts
export interface QuizQuestion {
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}
export interface Quiz { id: string; questions: QuizQuestion[]; }

const QUIZZES: Record<string, Quiz> = {
  'json-types': {
    id: 'json-types',
    questions: [
      {
        prompt: 'Which of these is NOT a JSON data type?',
        options: ['string', 'boolean', 'date', 'null'],
        correctIndex: 2,
        explanation: 'JSON has no date type — dates are written as strings.',
      },
      {
        prompt: 'How do you write text in JSON?',
        options: ['In double quotes', 'In single quotes', 'With no quotes', 'In backticks'],
        correctIndex: 0,
        explanation: 'JSON strings must use double quotes.',
      },
    ],
  },
  'http-methods': {
    id: 'http-methods',
    questions: [
      {
        prompt: 'Which method is used to READ data without changing it?',
        options: ['POST', 'GET', 'DELETE', 'PUT'],
        correctIndex: 1,
        explanation: 'GET retrieves data and should not modify anything.',
      },
      {
        prompt: 'A successful POST that creates a resource usually returns…',
        options: ['200 OK', '201 Created', '404 Not Found', '500 Error'],
        correctIndex: 1,
        explanation: '201 Created signals a new resource was made.',
      },
    ],
  },
};

export function getQuiz(id: string): Quiz | undefined {
  return QUIZZES[id];
}

export function isCorrect(question: QuizQuestion, chosenIndex: number): boolean {
  return question.correctIndex === chosenIndex;
}
```

- [ ] **Step 4: Run test to verify it passes**

Run:
```bash
npx vitest run tests/lib/quizzes.test.ts
```
Expected: PASS, 3 tests.

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "feat(lib): add quiz registry"
```

---

## Phase 4 — Preact islands

### Task 13: JsonView component (syntax-highlighted JSON)

**Files:**
- Create: `src/components/JsonView.tsx`
- Test: `tests/components/JsonView.test.tsx`

- [ ] **Step 1: Write the failing test**

Create `tests/components/JsonView.test.tsx`:
```tsx
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/preact';
import JsonView from '../../src/components/JsonView';

describe('JsonView', () => {
  it('renders object keys and values', () => {
    render(<JsonView value={{ id: 2, name: 'Grace', active: true }} />);
    expect(screen.getByText(/"name"/)).toBeInTheDocument();
    expect(screen.getByText(/"Grace"/)).toBeInTheDocument();
    expect(screen.getByText(/true/)).toBeInTheDocument();
  });

  it('renders an array of values', () => {
    render(<JsonView value={[1, 2, 3]} />);
    expect(screen.getByText(/1/)).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run:
```bash
npx vitest run tests/components/JsonView.test.tsx
```
Expected: FAIL — cannot find module `JsonView`.

- [ ] **Step 3: Implement JsonView**

Create `src/components/JsonView.tsx`. Renders pretty-printed JSON with token classes; tokenizes the serialized string so highlighting is simple and reliable:
```tsx
import { useMemo } from 'preact/hooks';

interface Props { value: unknown; }

const TOKEN = /("(\\.|[^"\\])*"\s*:)|("(\\.|[^"\\])*")|(\b\d+(\.\d+)?\b)|\b(true|false|null)\b/g;

function highlight(json: string): string {
  return json
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(TOKEN, (match) => {
      let cls = 'text-emerald-300'; // string
      if (/:$/.test(match)) cls = 'text-sky-300';            // key
      else if (/^(true|false|null)$/.test(match)) cls = 'text-amber-300'; // literal
      else if (/^-?\d/.test(match)) cls = 'text-fuchsia-300'; // number
      return `<span class="${cls}">${match}</span>`;
    });
}

export default function JsonView({ value }: Props) {
  const html = useMemo(() => highlight(JSON.stringify(value, null, 2)), [value]);
  return (
    <pre class="overflow-auto rounded-xl bg-slate-900 p-4 text-sm font-mono leading-relaxed text-slate-100">
      <code dangerouslySetInnerHTML={{ __html: html }} />
    </pre>
  );
}
```

- [ ] **Step 4: Run test to verify it passes**

Run:
```bash
npx vitest run tests/components/JsonView.test.tsx
```
Expected: PASS, 2 tests.

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "feat(ui): add syntax-highlighted JsonView component"
```

---

### Task 14: Playground island (guided + freeform)

**Files:**
- Create: `src/components/Playground.tsx`
- Test: `tests/components/Playground.test.tsx`

- [ ] **Step 1: Write the failing test**

Create `tests/components/Playground.test.tsx`:
```tsx
import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/preact';
import Playground from '../../src/components/Playground';
import { resetDb } from '../../src/mock-api/store';

beforeEach(() => resetDb());

describe('Playground (guided)', () => {
  it('shows the task prompt', () => {
    render(<Playground task="get-user-2" />);
    expect(screen.getByText(/Fetch the user with id 2/i)).toBeInTheDocument();
  });

  it('sends a request and renders the response + success', async () => {
    render(<Playground task="get-user-2" />);
    // default path prefilled to /users/2 for this task
    fireEvent.click(screen.getByRole('button', { name: /send/i }));
    await waitFor(() => expect(screen.getByText(/200/)).toBeInTheDocument());
    expect(screen.getByText(/Nice! You fetched user #2/i)).toBeInTheDocument();
  });
});

describe('Playground (freeform)', () => {
  it('renders without a task prompt', () => {
    render(<Playground freeform />);
    expect(screen.queryByText(/Mission/i)).toBeNull();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run:
```bash
npx vitest run tests/components/Playground.test.tsx
```
Expected: FAIL — cannot find module `Playground`.

- [ ] **Step 3: Implement Playground**

Create `src/components/Playground.tsx`:
```tsx
import { useState } from 'preact/hooks';
import { request } from '../mock-api';
import type { ApiResponse, HttpMethod } from '../mock-api/types';
import { getTask, validateTask } from '../lib/tasks';
import JsonView from './JsonView';

interface Props { task?: string; freeform?: boolean; }

const METHODS: HttpMethod[] = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'];

export default function Playground({ task, freeform }: Props) {
  const taskDef = task ? getTask(task) : undefined;
  const [method, setMethod] = useState<HttpMethod>(taskDef?.expected.method ?? 'GET');
  const [url, setUrl] = useState<string>(taskDef?.expected.path ?? '/users');
  const [bodyText, setBodyText] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [res, setRes] = useState<ApiResponse | null>(null);
  const [duration, setDuration] = useState(0);
  const [feedback, setFeedback] = useState<{ pass: boolean; message: string } | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [jsonError, setJsonError] = useState<string | null>(null);

  const needsBody = method === 'POST' || method === 'PUT' || method === 'PATCH';

  async function send() {
    setJsonError(null);
    let parsedBody: unknown = undefined;
    if (needsBody && bodyText.trim()) {
      try { parsedBody = JSON.parse(bodyText); }
      catch { setJsonError("Your JSON isn't valid yet — check the quotes and commas."); return; }
    }
    setLoading(true);
    const start = performance.now();
    const response = await request(method, url, parsedBody);
    setDuration(Math.round(performance.now() - start));
    setRes(response);
    setLoading(false);
    if (taskDef) {
      setFeedback(validateTask(taskDef.id, { method, url }, response));
    }
  }

  const statusColor = res && res.status < 300 ? 'bg-emerald-100 text-emerald-800'
    : res && res.status < 500 ? 'bg-amber-100 text-amber-800'
    : 'bg-rose-100 text-rose-800';

  return (
    <div class="my-6 rounded-2xl border border-brand-100 bg-white p-4 shadow-sm">
      {taskDef && (
        <p class="mb-3 text-sm font-bold text-brand-700">
          🎯 Mission: <span class="font-normal text-ink-900">{taskDef.prompt}</span>
        </p>
      )}

      <div class="flex flex-wrap items-center gap-2">
        <select
          value={method}
          onChange={(e) => setMethod((e.target as HTMLSelectElement).value as HttpMethod)}
          class="rounded-lg border border-slate-300 px-2 py-2 font-mono text-sm"
        >
          {METHODS.map(m => <option value={m}>{m}</option>)}
        </select>
        <input
          value={url}
          onInput={(e) => setUrl((e.target as HTMLInputElement).value)}
          class="min-w-[12rem] flex-1 rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm"
          aria-label="Request path"
        />
        <button
          onClick={send}
          disabled={loading}
          class="rounded-full bg-brand-500 px-5 py-2 font-bold text-white hover:bg-brand-600 disabled:opacity-60"
        >
          {loading ? 'Sending…' : 'Send ▶'}
        </button>
      </div>

      {needsBody && (
        <textarea
          value={bodyText}
          onInput={(e) => setBodyText((e.target as HTMLTextAreaElement).value)}
          placeholder={'{\n  "userId": 1,\n  "title": "My post",\n  "body": "Hello"\n}'}
          rows={5}
          class="mt-2 w-full rounded-lg border border-slate-300 p-3 font-mono text-sm"
          aria-label="Request body"
        />
      )}
      {jsonError && <p class="mt-2 text-sm text-rose-600">{jsonError}</p>}

      {res && (
        <div class="mt-4">
          <div class="mb-2 flex items-center gap-3 text-sm">
            <span class={`rounded-full px-3 py-1 font-bold ${statusColor}`}>
              {res.status} {res.statusText}
            </span>
            <span class="text-slate-500">⏱ {duration}ms</span>
          </div>
          <JsonView value={res.body} />
        </div>
      )}

      {feedback && (
        <div class={`mt-3 rounded-lg p-3 text-sm ${feedback.pass ? 'bg-emerald-50 text-emerald-800' : 'bg-amber-50 text-amber-800'}`}>
          {feedback.pass ? '✅ ' : '💡 '}{feedback.message}
        </div>
      )}

      {taskDef && !freeform && (
        <button onClick={() => setShowHint(s => !s)} class="mt-2 text-xs font-semibold text-brand-600 underline">
          {showHint ? 'Hide hint' : 'Need a hint?'}
        </button>
      )}
      {taskDef && showHint && <p class="mt-1 text-xs text-slate-600">{taskDef.hint}</p>}
    </div>
  );
}
```

- [ ] **Step 4: Run test to verify it passes**

Run:
```bash
npx vitest run tests/components/Playground.test.tsx
```
Expected: PASS, 3 tests.

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "feat(ui): add Playground island (guided + freeform)"
```

---

### Task 15: KnowledgeCheck island

**Files:**
- Create: `src/components/KnowledgeCheck.tsx`
- Test: `tests/components/KnowledgeCheck.test.tsx`

- [ ] **Step 1: Write the failing test**

Create `tests/components/KnowledgeCheck.test.tsx`:
```tsx
import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/preact';
import KnowledgeCheck from '../../src/components/KnowledgeCheck';

describe('KnowledgeCheck', () => {
  it('renders the first question', () => {
    render(<KnowledgeCheck id="json-types" />);
    expect(screen.getByText(/NOT a JSON data type/i)).toBeInTheDocument();
  });

  it('shows explanation after answering', () => {
    render(<KnowledgeCheck id="json-types" />);
    fireEvent.click(screen.getByText('date'));
    expect(screen.getByText(/no date type/i)).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run:
```bash
npx vitest run tests/components/KnowledgeCheck.test.tsx
```
Expected: FAIL — cannot find module `KnowledgeCheck`.

- [ ] **Step 3: Implement KnowledgeCheck**

Create `src/components/KnowledgeCheck.tsx`:
```tsx
import { useState } from 'preact/hooks';
import { getQuiz, isCorrect } from '../lib/quizzes';

interface Props { id: string; onComplete?: () => void; }

export default function KnowledgeCheck({ id, onComplete }: Props) {
  const quiz = getQuiz(id);
  const [index, setIndex] = useState(0);
  const [chosen, setChosen] = useState<number | null>(null);

  if (!quiz) return null;
  const q = quiz.questions[index];
  const answered = chosen !== null;
  const correct = answered && isCorrect(q, chosen!);
  const last = index === quiz.questions.length - 1;

  function next() {
    if (last) { onComplete?.(); return; }
    setIndex(i => i + 1);
    setChosen(null);
  }

  return (
    <div class="my-6 rounded-2xl border border-brand-100 bg-brand-50 p-4">
      <p class="mb-1 text-xs font-bold uppercase tracking-wide text-brand-600">
        Knowledge Check · {index + 1}/{quiz.questions.length}
      </p>
      <p class="mb-3 font-bold text-ink-900">{q.prompt}</p>
      <div class="grid gap-2">
        {q.options.map((opt, i) => {
          const state = !answered ? 'border-slate-300 bg-white hover:border-brand-400'
            : i === q.correctIndex ? 'border-emerald-400 bg-emerald-50'
            : i === chosen ? 'border-rose-400 bg-rose-50'
            : 'border-slate-200 bg-white opacity-70';
          return (
            <button
              disabled={answered}
              onClick={() => setChosen(i)}
              class={`rounded-lg border px-3 py-2 text-left text-sm ${state}`}
            >
              {opt}
            </button>
          );
        })}
      </div>
      {answered && (
        <div class="mt-3 text-sm">
          <p class={correct ? 'text-emerald-700' : 'text-rose-700'}>
            {correct ? '✅ Correct!' : '❌ Not quite.'} {q.explanation}
          </p>
          <button onClick={next} class="mt-2 rounded-full bg-brand-500 px-4 py-1.5 font-bold text-white hover:bg-brand-600">
            {last ? 'Finish' : 'Next question'}
          </button>
        </div>
      )}
    </div>
  );
}
```

- [ ] **Step 4: Run test to verify it passes**

Run:
```bash
npx vitest run tests/components/KnowledgeCheck.test.tsx
```
Expected: PASS, 2 tests.

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "feat(ui): add KnowledgeCheck quiz island"
```

---

### Task 16: ProgressMenu island

**Files:**
- Create: `src/components/ProgressMenu.tsx` (replaces the Task 3 stub)
- Test: `tests/components/ProgressMenu.test.tsx`

- [ ] **Step 1: Write the failing test**

Create `tests/components/ProgressMenu.test.tsx`:
```tsx
import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/preact';
import ProgressMenu from '../../src/components/ProgressMenu';
import { markComplete, resetProgress } from '../../src/lib/progress';

beforeEach(() => { localStorage.clear(); resetProgress(); });

describe('ProgressMenu', () => {
  it('shows a percentage based on completed lessons', () => {
    markComplete('json-fundamentals/what-is-json'); // 1 of 12
    render(<ProgressMenu />);
    expect(screen.getByText(/8%/)).toBeInTheDocument();
  });

  it('opens the lesson list when toggled', () => {
    render(<ProgressMenu />);
    fireEvent.click(screen.getByRole('button', { name: /progress/i }));
    expect(screen.getByText('What is JSON?')).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run:
```bash
npx vitest run tests/components/ProgressMenu.test.tsx
```
Expected: FAIL (current stub renders null).

- [ ] **Step 3: Implement ProgressMenu**

Replace `src/components/ProgressMenu.tsx`:
```tsx
import { useState } from 'preact/hooks';
import { MODULES, ALL_LESSON_SLUGS } from '../lib/lessons';
import { completionRatio, isComplete } from '../lib/progress';

export default function ProgressMenu() {
  const [open, setOpen] = useState(false);
  const pct = Math.round(completionRatio(ALL_LESSON_SLUGS.length) * 100);

  return (
    <div class="relative">
      <button
        onClick={() => setOpen(o => !o)}
        class="flex items-center gap-2 rounded-full border border-brand-200 bg-white px-3 py-1.5 text-sm font-bold text-brand-700"
      >
        <span>Progress</span>
        <span class="inline-block h-2 w-20 overflow-hidden rounded-full bg-brand-100">
          <span class="block h-full bg-brand-500" style={`width:${pct}%`} />
        </span>
        <span>{pct}%</span>
      </button>

      {open && (
        <div class="absolute right-0 mt-2 max-h-[70vh] w-72 overflow-auto rounded-2xl border border-brand-100 bg-white p-3 shadow-lg">
          {MODULES.map(m => (
            <div class="mb-3">
              <p class="mb-1 text-xs font-bold uppercase tracking-wide text-brand-600">{m.title}</p>
              <ul class="space-y-1">
                {m.lessons.map(l => (
                  <li>
                    <a href={`/lessons/${l.slug}`} class="flex items-center gap-2 rounded-lg px-2 py-1 text-sm hover:bg-brand-50">
                      <span>{isComplete(l.slug) ? '✅' : '⬜️'}</span>
                      <span>{l.title}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
```

- [ ] **Step 4: Run test to verify it passes**

Run:
```bash
npx vitest run tests/components/ProgressMenu.test.tsx
```
Expected: PASS, 2 tests.

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "feat(ui): add ProgressMenu island with lesson checklist"
```

---

## Phase 5 — Content collection & pages

### Task 17: Content collection config + LessonComplete component

**Files:**
- Create: `src/content.config.ts`
- Create: `src/components/LessonComplete.tsx`
- Create: `src/components/Callout.astro`
- Test: `tests/components/LessonComplete.test.tsx`

- [ ] **Step 1: Create the content collection config**

Create `src/content.config.ts`:
```ts
import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const lessons = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/lessons' }),
  schema: z.object({
    title: z.string(),
    module: z.string(),
    order: z.number(),
    estMinutes: z.number().default(6),
  }),
});

export const collections = { lessons };
```

- [ ] **Step 2: Write the failing test for LessonComplete**

Create `tests/components/LessonComplete.test.tsx`:
```tsx
import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/preact';
import LessonComplete from '../../src/components/LessonComplete';
import { isComplete, resetProgress } from '../../src/lib/progress';

beforeEach(() => { localStorage.clear(); resetProgress(); });

describe('LessonComplete', () => {
  it('marks the lesson complete when clicked', () => {
    render(<LessonComplete slug="json-fundamentals/what-is-json" nextHref={null} />);
    fireEvent.click(screen.getByRole('button', { name: /mark complete/i }));
    expect(isComplete('json-fundamentals/what-is-json')).toBe(true);
  });
});
```

- [ ] **Step 3: Run test to verify it fails**

Run:
```bash
npx vitest run tests/components/LessonComplete.test.tsx
```
Expected: FAIL — cannot find module `LessonComplete`.

- [ ] **Step 4: Implement LessonComplete and Callout**

Create `src/components/LessonComplete.tsx`:
```tsx
import { useState } from 'preact/hooks';
import { markComplete, isComplete } from '../lib/progress';

interface Props { slug: string; nextHref: string | null; }

export default function LessonComplete({ slug, nextHref }: Props) {
  const [done, setDone] = useState(isComplete(slug));

  function complete() {
    markComplete(slug);
    setDone(true);
    if (nextHref) window.location.href = nextHref;
  }

  return (
    <div class="mt-10 flex items-center gap-3 border-t border-brand-100 pt-6">
      <button onClick={complete} class="rounded-full bg-brand-500 px-5 py-2 font-bold text-white hover:bg-brand-600">
        {done ? '✅ Completed' : 'Mark complete'}{nextHref ? ' & continue →' : ''}
      </button>
      {!nextHref && done && <span class="text-sm text-brand-700">🎉 You finished the course!</span>}
    </div>
  );
}
```

Create `src/components/Callout.astro`:
```astro
---
const { type = 'tip' } = Astro.props;
const icon = type === 'warn' ? '⚠️' : type === 'note' ? '📝' : '💡';
---
<aside class="my-4 flex gap-3 rounded-xl border border-brand-200 bg-brand-50 p-4">
  <span>{icon}</span>
  <div class="text-sm"><slot /></div>
</aside>
```

- [ ] **Step 5: Run test to verify it passes**

Run:
```bash
npx vitest run tests/components/LessonComplete.test.tsx
```
Expected: PASS, 1 test.

- [ ] **Step 6: Commit**

```bash
git add -A
git commit -m "feat(content): add collection schema, LessonComplete, Callout"
```

---

### Task 18: Lesson page route

**Files:**
- Create: `src/pages/lessons/[...slug].astro`

- [ ] **Step 1: Create the dynamic lesson route**

Create `src/pages/lessons/[...slug].astro`:
```astro
---
import { getCollection, render } from 'astro:content';
import BaseLayout from '../../layouts/BaseLayout.astro';
import LessonComplete from '../../components/LessonComplete.tsx';
import { nextSlug } from '../../lib/lessons';

export async function getStaticPaths() {
  const lessons = await getCollection('lessons');
  return lessons.map((entry) => ({
    params: { slug: entry.id },
    props: { entry },
  }));
}

const { entry } = Astro.props;
const { Content } = await render(entry);
const next = nextSlug(entry.id);
const nextHref = next ? `/lessons/${next}` : null;
---
<BaseLayout title={entry.data.title}>
  <article class="prose-academy">
    <p class="text-xs font-bold uppercase tracking-wide text-brand-600">{entry.data.module}</p>
    <h1 class="mb-6 text-3xl font-extrabold text-ink-900">{entry.data.title}</h1>
    <Content />
    <LessonComplete client:load slug={entry.id} nextHref={nextHref} />
  </article>
</BaseLayout>
```

- [ ] **Step 2: Add a first lesson so the route builds**

Create `src/content/lessons/json-fundamentals/what-is-json.mdx`:
```mdx
---
title: "What is JSON?"
module: "JSON Fundamentals"
order: 1
estMinutes: 6
---
import Playground from '../../../components/Playground.tsx';
import KnowledgeCheck from '../../../components/KnowledgeCheck.tsx';

Imagine you want to describe a person to a computer: their name, age, and whether
they like cats. **JSON** (JavaScript Object Notation) is a simple, text-based way
to write down information like that so computers can read and share it.

Here's a person in JSON:

<Playground task="get-user-2" client:visible />

Notice the response is JSON: curly braces `{ }`, `"keys"` in quotes, and values
after each colon. You just made a real API request to fetch that data!

<KnowledgeCheck id="json-types" client:visible />
```

- [ ] **Step 3: Verify the build**

Run:
```bash
npm run build
```
Expected: build succeeds; `/lessons/json-fundamentals/what-is-json` is generated.

- [ ] **Step 4: Commit**

```bash
git add -A
git commit -m "feat(pages): add dynamic lesson route + first lesson"
```

---

### Task 19: Homepage (course map) and sandbox page

**Files:**
- Create: `src/pages/index.astro`
- Create: `src/pages/sandbox.astro`

- [ ] **Step 1: Create the homepage**

Create `src/pages/index.astro`:
```astro
---
import BaseLayout from '../layouts/BaseLayout.astro';
import { MODULES } from '../lib/lessons';
const firstSlug = MODULES[0].lessons[0].slug;
---
<BaseLayout>
  <section class="text-center">
    <h1 class="text-4xl font-extrabold text-ink-900">Learn APIs &amp; JSON by doing</h1>
    <p class="mx-auto mt-3 max-w-xl text-lg text-ink-700">
      Short, friendly lessons with a live playground. No setup, no accounts — just
      send real requests and watch what comes back.
    </p>
    <a href={`/lessons/${firstSlug}`} class="mt-6 inline-block rounded-full bg-brand-500 px-6 py-3 font-bold text-white hover:bg-brand-600">
      Start the first lesson →
    </a>
  </section>

  <section class="mt-12 grid gap-6">
    {MODULES.map((m, i) => (
      <div class="rounded-2xl border border-brand-100 bg-white p-5">
        <p class="text-xs font-bold uppercase tracking-wide text-brand-600">Module {i + 1}</p>
        <h2 class="mb-3 text-xl font-extrabold text-ink-900">{m.title}</h2>
        <ul class="grid gap-1">
          {m.lessons.map(l => (
            <li><a href={`/lessons/${l.slug}`} class="text-ink-900 hover:text-brand-600">→ {l.title}</a></li>
          ))}
        </ul>
      </div>
    ))}
  </section>
</BaseLayout>
```

- [ ] **Step 2: Create the sandbox page**

Create `src/pages/sandbox.astro`:
```astro
---
import BaseLayout from '../layouts/BaseLayout.astro';
import Playground from '../components/Playground.tsx';
---
<BaseLayout title="Sandbox">
  <h1 class="mb-2 text-3xl font-extrabold text-ink-900">Sandbox</h1>
  <p class="mb-6 text-ink-700">
    Free play — try any route: <code>/users</code>, <code>/users/1/posts</code>,
    <code>/posts?userId=2</code>, or POST to <code>/posts</code>.
  </p>
  <Playground freeform client:load />
</BaseLayout>
```

- [ ] **Step 3: Verify the build**

Run:
```bash
npm run build
```
Expected: build succeeds; `/` and `/sandbox` generated.

- [ ] **Step 4: Commit**

```bash
git add -A
git commit -m "feat(pages): add homepage course map and sandbox page"
```

---

### Task 20: Author the remaining 11 lessons

**Files:**
- Create: 11 MDX files under `src/content/lessons/` matching the slugs in `src/lib/lessons.ts`.

Each lesson follows the same shape as Task 18's example: frontmatter (`title`, `module`, `order`, `estMinutes`), short beginner-friendly prose, at least one `<Playground>` (guided where a relevant task exists, else `freeform`), and a `<KnowledgeCheck>` where a matching quiz exists (`json-types`, `http-methods`). Use `client:visible` for islands inside MDX.

Available guided task ids (from `src/lib/tasks.ts`): `get-user-2`, `list-users`, `create-post`, `filter-posts`, `delete-post`. Available quiz ids (from `src/lib/quizzes.ts`): `json-types`, `http-methods`.

- [ ] **Step 1: Create each lesson file with the content below**

Create these files (frontmatter `module` must match the module titles; `order` is the within-module position):

1. `json-fundamentals/data-types.mdx` — *module:* "JSON Fundamentals", *order:* 2. Prose: walk through the six JSON types (string, number, boolean, array, object, null) with a tiny example of each. Embed `<Playground task="list-users" client:visible />` (the array of user objects shows several types at once). End with `<KnowledgeCheck id="json-types" client:visible />`.

2. `json-fundamentals/nesting.mdx` — *order:* 3. Prose: objects inside objects, arrays of objects; how to "read a path" like `user.posts[0].title`. Embed `<Playground task="filter-posts" client:visible />` to show a list of nested post objects.

3. `apis-and-rest/client-and-server.mdx` — *module:* "What is an API / REST", *order:* 1. Prose: an API is how programs talk; the **client** asks, the **server** answers; the mock API here plays the server. Embed `<Playground task="get-user-2" client:visible />`.

4. `apis-and-rest/resources-and-endpoints.mdx` — *order:* 2. Prose: a **resource** is a kind of thing (users, posts); an **endpoint** is the address (`/users`, `/users/2`). Embed `<Playground task="list-users" client:visible />`.

5. `apis-and-rest/rest-principles.mdx` — *order:* 3. Prose: plain-language REST ideas — resources have URLs, you use standard methods, each request is independent (stateless). Embed `<Playground freeform client:visible />`.

6. `http-methods/get-requests.mdx` — *module:* "HTTP Methods & Status Codes", *order:* 1. Prose: GET reads data and changes nothing; collection vs single item. Embed `<Playground task="get-user-2" client:visible />`. End with `<KnowledgeCheck id="http-methods" client:visible />`.

7. `http-methods/crud.mdx` — *order:* 2. Prose: POST creates, PUT/PATCH updates, DELETE removes (CRUD). Embed `<Playground task="create-post" client:visible />` and a second `<Playground task="delete-post" client:visible />`.

8. `http-methods/status-codes.mdx` — *order:* 3. Prose: 2xx success, 4xx your mistake (404 not found), 5xx server's fault; try fetching a missing user to see a 404. Embed `<Playground freeform client:visible />` with guidance to request `/users/999`. End with `<KnowledgeCheck id="http-methods" client:visible />`.

9. `requests-in-depth/urls-and-query.mdx` — *module:* "Requests in Depth", *order:* 1. Prose: path vs query string; `?userId=2` filters. Embed `<Playground task="filter-posts" client:visible />`.

10. `requests-in-depth/headers.mdx` — *order:* 2. Prose: headers are extra info about a request/response, e.g. `Content-Type: application/json`; point out the Content-Type header on responses. Embed `<Playground task="get-user-2" client:visible />`.

11. `requests-in-depth/request-bodies.mdx` — *order:* 3. Prose: POST/PUT carry a JSON body; build one and send it. Embed `<Playground task="create-post" client:visible />`.

Each file's import block (adjust depth — all lesson files are two directories deep, so `../../../components/...`):
```mdx
import Playground from '../../../components/Playground.tsx';
import KnowledgeCheck from '../../../components/KnowledgeCheck.tsx';
```

- [ ] **Step 2: Verify the build generates all 12 lessons**

Run:
```bash
npm run build
```
Expected: build succeeds with 12 lesson pages. If a frontmatter field is missing/mistyped, the Zod schema fails the build — fix and rebuild.

- [ ] **Step 3: Run the full test suite**

Run:
```bash
npm test
```
Expected: all tests pass.

- [ ] **Step 4: Commit**

```bash
git add -A
git commit -m "feat(content): author the remaining 11 lessons"
```

---

### Task 21: Final verification

**Files:** none (verification only)

- [ ] **Step 1: Full build**

Run:
```bash
npm run build
```
Expected: success, 14+ pages (home, sandbox, 12 lessons).

- [ ] **Step 2: Full test suite**

Run:
```bash
npm test
```
Expected: all suites pass.

- [ ] **Step 3: Manual smoke test in the browser**

Run:
```bash
npm run preview
```
Then in the browser confirm:
- Home → "Start the first lesson" works.
- In a lesson, the Playground sends a request, shows a colored status badge + highlighted JSON, and a guided task shows ✅ on the right request.
- A KnowledgeCheck shows the explanation after answering.
- "Mark complete & continue" advances and the header progress % increases.
- The Progress menu lists modules with ✅/⬜️ and links work.
- `/sandbox` allows a freeform POST to `/posts` and a follow-up GET shows the new post.

- [ ] **Step 4: Final commit (if any fixes were made)**

```bash
git add -A
git commit -m "chore: final verification fixes"
```

---

## Self-Review notes (coverage map)

- **Static site / Astro / Tailwind / Preact / MDX** → Tasks 1–3, 17–20.
- **In-browser mock API (resources, routes, errors, reset-on-refresh)** → Tasks 4–8 (store reset = reset-on-refresh because each full page load is a fresh JS context).
- **Inline single-column layout + collapsible lesson menu** → Tasks 3, 16, 18.
- **Friendly/playful style + dark code blocks** → Tasks 3, 13.
- **Guided + freeform playground, validation, hints, JSON highlighting** → Tasks 11, 13, 14.
- **Knowledge checks** → Tasks 12, 15.
- **Progress tracking (localStorage, bar, checkmarks, resume)** → Tasks 10, 16, 17.
- **Curriculum (4 modules / 12 lessons)** → Tasks 9, 18, 20.
- **Error handling (404/400/405, invalid-JSON UI, localStorage try/catch, Zod build fail)** → Tasks 7, 14, 10, 17.
- **Testing (Vitest unit + component, build check)** → every task is TDD; Task 21 final verification.
