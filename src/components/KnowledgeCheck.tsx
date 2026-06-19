import { useState } from 'preact/hooks';
import { getQuiz, isCorrect } from '../lib/quizzes';

interface Props { id: string; onComplete?: () => void; }

export default function KnowledgeCheck({ id, onComplete }: Props) {
  const quiz = getQuiz(id);
  const [index, setIndex] = useState(0);
  const [chosen, setChosen] = useState<number | null>(null);
  const [done, setDone] = useState(false);

  if (!quiz) {
    console.warn(`KnowledgeCheck: unknown quiz id "${id}"`);
    return null;
  }
  const q = quiz.questions[index];
  const answered = chosen !== null;
  const correct = answered && isCorrect(q, chosen!);
  const last = index === quiz.questions.length - 1;

  function next() {
    if (last) { setDone(true); onComplete?.(); return; }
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
              key={i}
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
          {!done && (
            <button onClick={next} class="mt-2 rounded-full bg-brand-500 px-4 py-1.5 font-bold text-white hover:bg-brand-600">
              {last ? 'Finish' : 'Next question'}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
