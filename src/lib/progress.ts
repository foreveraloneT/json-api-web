const KEY = 'jaa.progress';

export interface Progress { completed: string[]; }

let memory: Progress = { completed: [] };

function load(): Progress {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object' && Array.isArray(parsed.completed)) {
        memory = parsed as Progress;
      }
      // else: ignore corrupt/legacy data, keep current memory
    }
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
