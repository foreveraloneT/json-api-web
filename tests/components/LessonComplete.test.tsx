import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/preact';
import LessonComplete from '../../src/components/LessonComplete';
import { isComplete, resetProgress } from '../../src/lib/progress';

beforeEach(() => { localStorage.clear(); resetProgress(); });

describe('LessonComplete', () => {
  it('marks the lesson complete when clicked', () => {
    render(<LessonComplete slug="json-fundamentals/what-is-json" nextHref={null} />);
    fireEvent.click(screen.getByRole('button', { name: /mark complete/i }));
    expect(isComplete('json-fundamentals/what-is-json')).toBe(true);
  });
});
