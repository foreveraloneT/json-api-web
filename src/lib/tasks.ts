import type { ApiResponse, HttpMethod } from '../mock-api/types';
import { parsePath } from '../mock-api/router';

export interface AttemptedRequest { method: HttpMethod; url: string; }

export interface TaskDef {
  id: string;
  prompt: string;
  hint: string;
  successMessage: string;
  expected: { method: HttpMethod; path: string };
  defaultBody?: string;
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
    defaultBody: '{\n  "userId": 1,\n  "title": "My first post",\n  "body": "Hello from the API!"\n}',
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
  response: ApiResponse
): ValidationResult {
  const task = TASKS[id];
  if (!task) return { pass: false, message: 'Unknown task.' };

  if (attempt.method !== task.expected.method) {
    return { pass: false, message: `Try a different HTTP method. ${task.hint}` };
  }
  if (normalize(attempt.url) !== normalize(task.expected.path)) {
    return { pass: false, message: `The path isn't quite right. ${task.hint}` };
  }
  if (response.status >= 400) {
    return { pass: false, message: `Almost! Your request reached the right endpoint, but the API responded with an error (status ${response.status}). Check your request and try again.` };
  }
  return { pass: true, message: task.successMessage };
}
