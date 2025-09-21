import {
  Timestamp,
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore';
import { db } from '@/firebaseConfig';
import { BucketListItem } from '@/types/models';

const bucketListCollection = (coupleId: string) => collection(db, 'couples', coupleId, 'bucketList');

export const subscribeToBucketList = (
  coupleId: string,
  callback: (items: BucketListItem[]) => void,
) => {
  const q = query(bucketListCollection(coupleId), orderBy('createdAt', 'desc'));
  return onSnapshot(q, (snapshot) => {
    const items: BucketListItem[] = snapshot.docs.map((docSnapshot) => {
      const { id: _id, ...rest } = docSnapshot.data() as Omit<BucketListItem, 'id'> & Partial<Pick<BucketListItem, 'id'>>;
      return {
        id: docSnapshot.id,
        ...rest,
      };
    });
    callback(items);
  });
};

export const addBucketListItem = async (
  coupleId: string,
  payload: { title: string; description?: string; createdBy: string },
) => {
  await addDoc(bucketListCollection(coupleId), {
    ...payload,
    completed: false,
    createdAt: serverTimestamp(),
  });
};

export const toggleBucketListItem = async (
  coupleId: string,
  itemId: string,
  completed: boolean,
) => {
  const itemRef = doc(db, 'couples', coupleId, 'bucketList', itemId);
  await updateDoc(itemRef, {
    completed,
    completedAt: completed ? serverTimestamp() : null,
  });
};

export const removeBucketListItem = async (coupleId: string, itemId: string) => {
  const itemRef = doc(db, 'couples', coupleId, 'bucketList', itemId);
  await deleteDoc(itemRef);
};
