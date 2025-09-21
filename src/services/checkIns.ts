import {
  DocumentReference,
  collection,
  doc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore';
import { db } from '@/firebaseConfig';
import { CheckInEntry } from '@/types/models';
import { pickPromptForDate } from '@/data/checkInPrompts';

export const getCheckInDocRef = (coupleId: string, dateKey: string): DocumentReference =>
  doc(db, 'couples', coupleId, 'checkIns', dateKey);

export const subscribeToCheckIn = (
  coupleId: string,
  dateKey: string,
  callback: (entry: CheckInEntry | null) => void,
) => {
  const ref = getCheckInDocRef(coupleId, dateKey);
  return onSnapshot(ref, (snapshot) => {
    if (!snapshot.exists()) {
      callback(null);
      return;
    }
    const data = snapshot.data() as CheckInEntry;
    callback({
      dateKey,
      question: data.question,
      responses: data.responses,
    });
  });
};

export const submitCheckInResponse = async (
  coupleId: string,
  dateKey: string,
  userId: string,
  answer: { text: string; mood?: string },
) => {
  const ref = getCheckInDocRef(coupleId, dateKey);
  const question = pickPromptForDate(dateKey);

  await setDoc(ref, {
    dateKey,
    question,
    responses: {
      [userId]: {
        answer: answer.text,
        mood: answer.mood,
        respondedAt: serverTimestamp(),
      },
    },
    updatedAt: serverTimestamp(),
  }, { merge: true });
};

export const fetchRecentCheckIns = async (coupleId: string, count = 7) => {
  const checkInsRef = collection(db, 'couples', coupleId, 'checkIns');
  const q = query(checkInsRef, orderBy('dateKey', 'desc'), limit(count));
  const snapshot = await getDocs(q);
  return snapshot.docs.map((docSnapshot) => {
    const { dateKey: _dateKey, ...rest } = docSnapshot.data() as CheckInEntry;
    return {
      dateKey: docSnapshot.id,
      ...rest,
    };
  });
};
