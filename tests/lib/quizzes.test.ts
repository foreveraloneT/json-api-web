import { describe, it, expect } from 'vitest';
import { getQuiz, isCorrect } from '../../src/lib/quizzes';

describe('quizzes', () => {
  it('returns a quiz by id with at least one question', () => {
    const q = getQuiz('json-types');
    expect(q?.questions.length).toBeGreaterThanOrEqual(1);
  });

  it('each question has a valid correct index', () => {
    const q = getQuiz('json-types')!;
    for (const question of q.questions) {
      expect(question.options[question.correctIndex]).toBeTruthy();
    }
  });

  it('isCorrect checks the chosen option', () => {
    const q = getQuiz('json-types')!;
    const first = q.questions[0];
    expect(isCorrect(first, first.correctIndex)).toBe(true);
    expect(isCorrect(first, (first.correctIndex + 1) % first.options.length)).toBe(false);
  });
});
