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
