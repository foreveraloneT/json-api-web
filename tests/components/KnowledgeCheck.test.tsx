import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/preact';
import KnowledgeCheck from '../../src/components/KnowledgeCheck';

describe('KnowledgeCheck', () => {
  it('renders the first question', () => {
    render(<KnowledgeCheck id="json-types" />);
    expect(screen.getByText(/NOT a JSON data type/i)).toBeInTheDocument();
  });

  it('shows explanation after answering', () => {
    render(<KnowledgeCheck id="json-types" />);
    fireEvent.click(screen.getByText('date'));
    expect(screen.getByText(/no date type/i)).toBeInTheDocument();
  });
});
