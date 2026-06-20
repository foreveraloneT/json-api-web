import { useState } from 'preact/hooks';
import { request } from '../mock-api';
import type { ApiResponse, HttpMethod } from '../mock-api/types';
import { getTask, validateTask } from '../lib/tasks';
import JsonView from './JsonView';

interface Props { task?: string; freeform?: boolean; }

const METHODS: HttpMethod[] = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'];

export default function Playground({ task, freeform }: Props) {
  const taskDef = task ? getTask(task) : undefined;
  if (task && !taskDef) console.warn(`Playground: unknown task id "${task}"`);
  const [method, setMethod] = useState<HttpMethod>(taskDef?.expected.method ?? 'GET');
  const [url, setUrl] = useState<string>(taskDef?.expected.path ?? '/users');
  const [bodyText, setBodyText] = useState<string>(taskDef?.defaultBody ?? '');
  const [loading, setLoading] = useState(false);
  const [res, setRes] = useState<ApiResponse | null>(null);
  const [duration, setDuration] = useState(0);
  const [feedback, setFeedback] = useState<{ pass: boolean; message: string } | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [jsonError, setJsonError] = useState<string | null>(null);

  const needsBody = method === 'POST' || method === 'PUT' || method === 'PATCH';

  async function send() {
    setJsonError(null);
    setRes(null);
    setFeedback(null);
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
          onChange={(e) => { setMethod((e.target as HTMLSelectElement).value as HttpMethod); setJsonError(null); }}
          aria-label="HTTP method"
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
