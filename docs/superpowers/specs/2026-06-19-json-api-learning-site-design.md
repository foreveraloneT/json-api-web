# JSON & API Academy — Design Spec

**Date:** 2026-06-19
**Status:** Approved (pending implementation plan)
**Working title:** JSON & API Academy

## 1. Overview

An interactive website that teaches **complete beginners** the fundamentals of
RESTful APIs and JSON through short guided lessons, each reinforced by a live,
in-browser API playground. The site is fully static — no backend, no accounts,
no API keys, works offline — so it is a reliable teaching tool.

### Goals
- Take someone who doesn't know what JSON or an API is to confidently reading
  JSON and constructing/sending REST requests.
- Concept-first, gentle pacing, learning-by-doing.
- 100% reliable: every "request" hits a built-in mock API, so nothing depends
  on the network being up or fast.

### Non-goals (YAGNI)
- No user accounts, login, or server-side persistence.
- No real backend / hosting of a live API.
- No authentication/OAuth lessons (out of scope for v1).
- No multi-language i18n.

## 2. Audience & Experience

- **Audience:** complete beginners — new to programming/web; may not know what
  an API or JSON is. Tone is approachable and non-intimidating.
- **Format:** guided lessons + playground. A learner reads a short concept, then
  immediately practices it in an embedded sandbox.
- **Layout:** inline single-column flow (interactive-article feel). The
  playground is embedded directly after the concept it teaches. A **collapsible
  lesson menu** lets learners jump around and see progress, but the default view
  is a calm single column.
- **Visual style:** friendly & playful — rounded shapes, warm accent color,
  generous spacing — paired with crisp dark, syntax-highlighted code blocks so
  technical content still looks credible.

## 3. Architecture

Astro renders all lesson content as fast static HTML. Interactive behavior lives
in isolated **islands** that hydrate only where needed.

```
Static (Astro)                Interactive islands (Preact)
─────────────                 ──────────────────────────────
Lesson pages (MDX)    ──────▶  <Playground>      send requests, see responses
Homepage / course map          <KnowledgeCheck>  end-of-lesson quiz
Layout & navigation            <ProgressMenu>    collapsible menu w/ checkmarks
                               ▲
                               │ all talk to
                               ▼
                          mock-api/ (pure TS, no network)
                          ├─ data    (users, posts, todos — in memory)
                          ├─ router  (match METHOD + /path → handler)
                          └─ returns { status, headers, body } + delay
```

### Key decisions
- **Islands framework:** Preact (~3kb, React-like, first-class Astro support).
  Keeps interactive state simple without shipping much JS.
- **Mock API as a pure module:** TypeScript that takes `(method, url, body)` and
  returns a response object after a small fake delay. No `fetch`, no network.
  Same module powers every playground. Fully unit-testable.
- **Persistence:** `localStorage` only — completed lessons and quiz scores. No
  accounts, no backend.

## 4. Content Model & Curriculum

Each lesson is a single **MDX file** in an Astro content collection. Authoring a
lesson means writing Markdown prose and embedding interactive components.

```mdx
---
title: "What is JSON?"
module: "json-fundamentals"
order: 1
estMinutes: 6
---

Prose explaining the concept…

<Playground task="get-user-2" />     {/* embedded guided sandbox */}

More prose…

<KnowledgeCheck id="json-types" />   {/* end-of-lesson quiz */}
```

Frontmatter is validated at build time by a **Zod schema** (`content/config.ts`);
malformed lessons fail the build rather than shipping broken.

### Curriculum — 4 modules, ~12 lessons (5–8 min each)

| Module | Lessons |
|---|---|
| **1 · JSON Fundamentals** | What is JSON? · Data types (string/number/bool/array/object/null) · Nesting & reading structure |
| **2 · What is an API / REST** | Client & server · Resources & endpoints · REST principles in plain words |
| **3 · HTTP Methods & Status Codes** | GET & reading data · POST/PUT/DELETE (CRUD) · Status codes (200/201/404/500…) |
| **4 · Requests in Depth** | URLs & query params · Headers · Request bodies — building a full request |

### Lesson completion & flow
- A "Mark complete & continue →" button at the bottom of each lesson advances to
  the next lesson and records completion.
- **Implementation note:** completion is driven uniformly by that button on every
  lesson (not by passing the knowledge check). Knowledge checks are low-stakes
  self-checks — a learner can complete a lesson without passing the quiz, which is
  intentionally non-punitive for beginners.

## 5. Mock API Engine

A self-contained TypeScript module that behaves like a small REST server but runs
entirely in the browser.

### Resources (seed data)
- `users` — id, name, email, username
- `posts` — id, userId, title, body
- `todos` — id, userId, title, completed

### Routes

| Method | Path | Behavior |
|---|---|---|
| `GET` | `/users`, `/users/:id` | list / fetch one |
| `GET` | `/users/:id/posts` | nested resource |
| `GET` | `/posts?userId=1` | query-param filtering |
| `POST` | `/posts` | create → `201` + new object with assigned id |
| `PUT`/`PATCH` | `/posts/:id` | update → `200` |
| `DELETE` | `/posts/:id` | delete → `200`/`204` |

### Teaching behavior
- Returns a proper **status code + headers + JSON body** after a ~300ms fake
  delay (real-feeling loading state).
- **Realistic errors** as teaching moments: unknown id → `404`
  `{ "error": "Not found" }`; malformed JSON body → `400`; wrong method on a
  path → `405`.
- **Mutations are session-scoped:** POST/PUT/DELETE update in-memory data so a
  learner can create a post then GET it back. **A page refresh resets to a clean
  slate**, so the sandbox is never permanently broken.

### Architecture
A tiny router (`match(method, path)` against route patterns) → handler functions
→ response object. Pure functions, no framework. The router never throws to the
UI; bad input always resolves to a proper error response.

## 6. Playground, Guided Tasks & Knowledge Checks

### Playground island
```
┌─ Playground ─────────────────────────────┐
│ Mission: Fetch user #2 and find their email │  ← guided task prompt
│ [GET ▾]  /users/2            [ Send ▶ ]     │  ← method picker + URL
│ ─ Body (shown only for POST/PUT) ─           │
│ Response   ● 200 OK   ⏱ 312ms               │  ← status badge
│ ┌──────────────────────────────────────┐   │
│ │ { syntax-highlighted, collapsible }   │   │
│ └──────────────────────────────────────┘   │
│ ✅ Nice! You fetched user #2.   [Hint]      │  ← validation feedback
└──────────────────────────────────────────────┘
```

**Two modes**, set per-embed in MDX:
- **Guided task** (`<Playground task="get-user-2" />`): a mission with a target
  request. A validator checks the learner's request (method + path, or a property
  of the response) and gives ✅ success or a nudge. Hints reveal progressively.
  Tasks live in a `lib/tasks.ts` registry: `id → { prompt, expected, hint,
  successMessage }`.
- **Free sandbox** (`<Playground freeform />`): no mission, explore any route.
  Used in later lessons and on a dedicated `/sandbox` page.

### JSON rendering
A small `JsonView` component: color-coded keys/strings/numbers/booleans,
collapsible objects & arrays. Reused everywhere JSON appears — playground
responses *and* inline lesson examples.

### KnowledgeCheck island
1–3 multiple-choice questions at a lesson's end, defined via a `lib/quizzes.ts`
registry (or inline). Immediate feedback (right/wrong + one-line explanation).
Passing marks the lesson complete.

### Progress tracking
A `lib/progress.ts` store backed by `localStorage` records completed lessons +
quiz results. Powers the header progress bar, the ✓ checkmarks in the
collapsible lesson menu, and "resume where you left off".

## 7. Project Structure

```
json-api-web/
├─ src/
│  ├─ pages/
│  │  ├─ index.astro             # homepage + course map
│  │  ├─ lessons/[...slug].astro # renders each MDX lesson
│  │  └─ sandbox.astro           # freeform playground page
│  ├─ content/
│  │  ├─ config.ts               # Zod schema for lesson frontmatter
│  │  └─ lessons/                # the ~12 MDX lesson files
│  ├─ components/
│  │  ├─ Playground.tsx
│  │  ├─ JsonView.tsx
│  │  ├─ KnowledgeCheck.tsx
│  │  ├─ ProgressMenu.tsx
│  │  └─ Layout.astro, Callout.astro …
│  ├─ mock-api/
│  │  ├─ data.ts                 # seed users/posts/todos
│  │  ├─ router.ts               # match(method,path) → handler
│  │  ├─ handlers.ts             # route logic
│  │  └─ index.ts                # request(method,url,body) entry
│  ├─ lib/
│  │  ├─ tasks.ts                # guided-task registry
│  │  ├─ quizzes.ts              # quiz registry
│  │  └─ progress.ts             # localStorage store
│  └─ styles/                    # Tailwind config/global
├─ tests/                        # Vitest unit tests
└─ astro.config.mjs, tailwind config, package.json …
```

## 8. Error Handling

- **Mock API:** every unmatched route / bad input returns a proper status code +
  JSON error (teaching moments, not crashes). The router never throws to the UI.
- **Playground UI:** invalid JSON in a request body → inline "your JSON isn't
  valid yet" message before sending. No network means no spinner-of-death.
- **localStorage:** wrapped in try/catch — if unavailable (private mode),
  progress silently degrades to in-memory; the site still works.
- **Content:** bad frontmatter fails the build (Zod), so broken lessons never
  ship.

## 9. Testing

Built **test-first (TDD)** for the mock-api and validators especially.

- **Unit (Vitest):** mock-api router & handlers (correct status/body for every
  route, including 404/400/405), the task validator, and the progress store.
- **Component:** Playground sends a request and renders the response;
  KnowledgeCheck scores correctly.
- **Build check:** `astro build` must pass (catches schema/content errors).

## 10. Tech Stack

- **Astro** (static site, content collections, MDX)
- **Vite** (Astro's build tooling)
- **Tailwind CSS** (styling — friendly & playful theme)
- **Preact** (interactive islands)
- **Vitest** (unit/component tests)
- **TypeScript** throughout
