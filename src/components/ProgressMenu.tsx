import { useState } from 'preact/hooks';
import { MODULES, ALL_LESSON_SLUGS } from '../lib/lessons';
import { completionRatio, isComplete } from '../lib/progress';
import { withBase } from '../lib/url';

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
            <div key={m.id} class="mb-3">
              <p class="mb-1 text-xs font-bold uppercase tracking-wide text-brand-600">{m.title}</p>
              <ul class="space-y-1">
                {m.lessons.map(l => (
                  <li key={l.slug}>
                    <a href={withBase(`/lessons/${l.slug}`)} class="flex items-center gap-2 rounded-lg px-2 py-1 text-sm hover:bg-brand-50">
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
