import { QuizQuestion } from '@/types/models';

export const quizQuestions: QuizQuestion[] = [
  { id: 'q1', question: "What's your favorite genre of movie?" },
  { id: 'q2', question: 'What is a comfort food you crave?' },
  { id: 'q3', question: 'Where would you love to travel together next?' },
  { id: 'q4', question: 'Which song would you choose for a slow dance?' },
  { id: 'q5', question: 'What is a new hobby you want to explore?' },
  { id: 'q6', question: 'What helps you recharge after a long day?' },
];

export const getQuestionAfterIndex = (index: number) => {
  const nextIndex = (index + 1) % quizQuestions.length;
  return { question: quizQuestions[nextIndex], index: nextIndex };
};
