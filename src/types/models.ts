import { Timestamp } from 'firebase/firestore';
import { MoodValue } from '@/components/MoodSelector';

export type Maybe<T> = T | null | undefined;

export type AppUserProfile = {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  coupleId?: string | null;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
};

export type Couple = {
  id: string;
  members: string[];
  inviteCode?: string | null;
  status: 'pending' | 'active';
  memberProfiles?: Record<string, { displayName: string; photoURL?: string | null }>;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
};

export type CheckInResponse = {
  answer: string;
  mood?: MoodValue;
  respondedAt: Timestamp;
};

export type CheckInEntry = {
  dateKey: string;
  question: string;
  responses?: Record<string, CheckInResponse>;
};

export type BucketListItem = {
  id: string;
  title: string;
  description?: string;
  completed: boolean;
  createdBy: string;
  createdAt?: Timestamp;
  completedAt?: Timestamp | null;
};

export type ThisOrThatPrompt = {
  id: string;
  optionA: string;
  optionB: string;
};

export type ThisOrThatRound = {
  promptId: string;
  prompt: ThisOrThatPrompt;
  responses?: Record<string, 'optionA' | 'optionB'>;
  createdAt?: Timestamp;
  closedAt?: Timestamp | null;
};

export type QuizQuestion = {
  id: string;
  question: string;
};

export type QuizRound = {
  questionId: string;
  prompt: QuizQuestion;
  answers?: Record<string, { text: string; submittedAt: Timestamp }>;
};
