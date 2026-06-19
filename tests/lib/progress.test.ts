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
    // Clear localStorage so load() won't read stale data and clobber in-memory state
    localStorage.clear();
    Storage.prototype.setItem = () => { throw new Error('blocked'); };
    try {
      expect(() => markComplete('x')).not.toThrow();
      // state must still be held in memory despite write failure
      expect(isComplete('x')).toBe(true);
    } finally {
      Storage.prototype.setItem = orig;
    }
  });

  it('holds state in memory when both getItem and setItem throw (full private-mode)', () => {
    const origGet = Storage.prototype.getItem;
    const origSet = Storage.prototype.setItem;
    Storage.prototype.getItem = () => { throw new Error('blocked'); };
    Storage.prototype.setItem = () => { throw new Error('blocked'); };
    try {
      markComplete('y');
      expect(isComplete('y')).toBe(true);
    } finally {
      Storage.prototype.getItem = origGet;
      Storage.prototype.setItem = origSet;
    }
  });

  it('ignores corrupt localStorage data without crashing', () => {
    // Wrong shape: valid JSON but missing completed array
    localStorage.setItem('jaa.progress', '{}');
    expect(getProgress().completed).toEqual([]);
    expect(isComplete('anything')).toBe(false);

    // Also handles invalid JSON
    localStorage.setItem('jaa.progress', 'not json');
    expect(() => getProgress()).not.toThrow();
    expect(() => isComplete('anything')).not.toThrow();
  });
});
