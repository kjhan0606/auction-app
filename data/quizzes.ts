import quizData from '../quizzes.json';

export interface Question {
  id: string;
  type: 'ox' | 'choice';
  question: string;
  answer: boolean | number;
  options?: string[];
  explanation: string;
}

export interface Quiz {
  week: number;
  title: string;
  questions: Question[];
}

export const quizzes: Quiz[] = quizData.quizzes as Quiz[];
