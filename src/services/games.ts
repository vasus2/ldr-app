import {
  DocumentData,
  DocumentReference,
  doc,
  onSnapshot,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { db } from '@/firebaseConfig';
import { QuizQuestion, QuizRound, ThisOrThatPrompt, ThisOrThatRound } from '@/types/models';

const thisOrThatDoc = (coupleId: string) => doc(db, 'couples', coupleId, 'games', 'thisOrThat');
const quizDoc = (coupleId: string) => doc(db, 'couples', coupleId, 'games', 'quiz');

export const subscribeToThisOrThat = (
  coupleId: string,
  callback: (round: ThisOrThatRound | null) => void,
) => onSnapshot(thisOrThatDoc(coupleId), (snapshot) => {
  if (!snapshot.exists()) {
    callback(null);
    return;
  }
  const data = snapshot.data() as DocumentData;
  callback({
    promptId: data.promptId,
    prompt: data.prompt,
    responses: data.responses,
    createdAt: data.createdAt,
    closedAt: data.closedAt,
  });
});

export const startThisOrThatRound = async (
  coupleId: string,
  prompt: ThisOrThatPrompt,
) => {
  await setDoc(thisOrThatDoc(coupleId), {
    promptId: prompt.id,
    prompt,
    responses: {},
    createdAt: serverTimestamp(),
    closedAt: null,
  });
};

export const submitThisOrThatChoice = async (
  coupleId: string,
  userId: string,
  choice: 'optionA' | 'optionB',
) => {
  const ref = thisOrThatDoc(coupleId);
  await setDoc(ref, {
    responses: {
      [userId]: choice,
    },
    closedAt: null,
    updatedAt: serverTimestamp(),
  }, { merge: true });
};

export const closeThisOrThatRound = async (coupleId: string) => {
  await updateDoc(thisOrThatDoc(coupleId), {
    closedAt: serverTimestamp(),
  });
};

export const subscribeToQuizRound = (
  coupleId: string,
  callback: (round: QuizRound | null) => void,
) => onSnapshot(quizDoc(coupleId), (snapshot) => {
  if (!snapshot.exists()) {
    callback(null);
    return;
  }
  const data = snapshot.data() as DocumentData;
  callback({
    questionId: data.questionId,
    prompt: data.prompt,
    answers: data.answers,
  });
});

export const startQuizRound = async (coupleId: string, question: QuizQuestion) => {
  await setDoc(quizDoc(coupleId), {
    questionId: question.id,
    prompt: question,
    answers: {},
    createdAt: serverTimestamp(),
  });
};

export const submitQuizAnswer = async (
  coupleId: string,
  userId: string,
  answer: string,
) => {
  const ref = quizDoc(coupleId);
  await setDoc(ref, {
    answers: {
      [userId]: {
        text: answer,
        submittedAt: serverTimestamp(),
      },
    },
    updatedAt: serverTimestamp(),
  }, { merge: true });
};

export const resetQuizRound = async (coupleId: string) => {
  await setDoc(quizDoc(coupleId), {
    questionId: null,
    prompt: null,
    answers: {},
    updatedAt: serverTimestamp(),
  }, { merge: true });
};
