import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/preact';
import JsonView from '../../src/components/JsonView';

describe('JsonView', () => {
  it('renders object keys and values', () => {
    render(<JsonView value={{ id: 2, name: 'Grace', active: true }} />);
    expect(screen.getByText(/"name"/)).toBeInTheDocument();
    expect(screen.getByText(/"Grace"/)).toBeInTheDocument();
    expect(screen.getByText(/true/)).toBeInTheDocument();
  });

  it('renders an array of values', () => {
    render(<JsonView value={[1, 2, 3]} />);
    expect(screen.getByText(/1/)).toBeInTheDocument();
  });

  it('renders negative numbers as a single colored token including the minus sign', () => {
    render(<JsonView value={{ temp: -42 }} />);
    expect(screen.getByText(/-42/)).toBeInTheDocument();
  });
});
