export interface QuizQuestion {
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}
export interface Quiz { id: string; questions: QuizQuestion[]; }

const QUIZZES: Record<string, Quiz> = {
  'json-types': {
    id: 'json-types',
    questions: [
      {
        prompt: 'Which of these is NOT a JSON data type?',
        options: ['string', 'boolean', 'date', 'null'],
        correctIndex: 2,
        explanation: 'JSON has no date type — dates are written as strings.',
      },
      {
        prompt: 'How do you write text in JSON?',
        options: ['In double quotes', 'In single quotes', 'With no quotes', 'In backticks'],
        correctIndex: 0,
        explanation: 'JSON strings must use double quotes.',
      },
    ],
  },
  'http-methods': {
    id: 'http-methods',
    questions: [
      {
        prompt: 'Which method is used to READ data without changing it?',
        options: ['POST', 'GET', 'DELETE', 'PUT'],
        correctIndex: 1,
        explanation: 'GET retrieves data and should not modify anything.',
      },
      {
        prompt: 'A successful POST that creates a resource usually returns…',
        options: ['200 OK', '201 Created', '404 Not Found', '500 Error'],
        correctIndex: 1,
        explanation: '201 Created signals a new resource was made.',
      },
    ],
  },
};

export function getQuiz(id: string): Quiz | undefined {
  return QUIZZES[id];
}

export function isCorrect(question: QuizQuestion, chosenIndex: number): boolean {
  return question.correctIndex === chosenIndex;
}
