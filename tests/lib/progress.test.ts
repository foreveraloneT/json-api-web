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
