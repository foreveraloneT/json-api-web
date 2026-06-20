import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/preact';
import ProgressMenu from '../../src/components/ProgressMenu';
import { markComplete, resetProgress } from '../../src/lib/progress';

beforeEach(() => { localStorage.clear(); resetProgress(); });

describe('ProgressMenu', () => {
  it('shows a percentage based on completed lessons', () => {
    markComplete('json-fundamentals/what-is-json'); // 1 of 12
    render(<ProgressMenu />);
    expect(screen.getByText(/8%/)).toBeInTheDocument();
  });

  it('opens the lesson list when toggled', () => {
    render(<ProgressMenu />);
    fireEvent.click(screen.getByRole('button', { name: /progress/i }));
    expect(screen.getByText('What is JSON?')).toBeInTheDocument();
  });
});
