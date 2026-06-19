import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/preact';
import Playground from '../../src/components/Playground';
import { resetDb } from '../../src/mock-api/store';

beforeEach(() => resetDb());

describe('Playground (guided)', () => {
  it('shows the task prompt', () => {
    render(<Playground task="get-user-2" />);
    expect(screen.getByText(/Fetch the user with id 2/i)).toBeInTheDocument();
  });

  it('sends a request and renders the response + success', async () => {
    render(<Playground task="get-user-2" />);
    // default path prefilled to /users/2 for this task
    fireEvent.click(screen.getByRole('button', { name: /send/i }));
    await waitFor(() => expect(screen.getByText(/200/)).toBeInTheDocument());
    expect(screen.getByText(/Nice! You fetched user #2/i)).toBeInTheDocument();
  });
});

describe('Playground (freeform)', () => {
  it('renders without a task prompt', () => {
    render(<Playground freeform />);
    expect(screen.queryByText(/Mission/i)).toBeNull();
  });
});

describe('Playground (create-post pre-fill)', () => {
  it('pre-fills the body textarea with a valid JSON body containing "title"', () => {
    render(<Playground task="create-post" />);
    const textarea = screen.getByRole('textbox', { name: /request body/i }) as HTMLTextAreaElement;
    expect(textarea.value).toContain('"title"');
  });
});
