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
