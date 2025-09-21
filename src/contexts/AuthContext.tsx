import React, { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import {
  User,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  updateProfile as firebaseUpdateProfile,
} from 'firebase/auth';
import {
  doc,
  onSnapshot,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { auth, db } from '@/firebaseConfig';
import { AppUserProfile } from '@/types/models';

export type AuthContextValue = {
  firebaseUser: User | null;
  profile: AppUserProfile | null;
  initializing: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (params: { name: string; email: string; password: string }) => Promise<void>;
  signOutUser: () => Promise<void>;
  updateDisplayName: (name: string) => Promise<void>;
};

export const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<AppUserProfile | null>(null);
  const [initializing, setInitializing] = useState(true);

  useEffect(() => {
    let unsubscribeProfile: (() => void) | undefined;

    const unsubscribeAuth = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      if (user) {
        const userDocRef = doc(db, 'users', user.uid);
        unsubscribeProfile = onSnapshot(userDocRef, (snapshot) => {
          if (snapshot.exists()) {
            const data = snapshot.data() as AppUserProfile;
            setProfile({ ...data, uid: snapshot.id });
          } else {
            const fallbackProfile: AppUserProfile = {
              uid: user.uid,
              displayName: user.displayName ?? 'Partner',
              email: user.email ?? '',
            };
            setProfile(fallbackProfile);
            setDoc(userDocRef, {
              ...fallbackProfile,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            }, { merge: true }).catch(console.error);
          }
        });
      } else {
        setProfile(null);
        unsubscribeProfile?.();
      }
      setInitializing(false);
    });

    return () => {
      unsubscribeAuth();
      unsubscribeProfile?.();
    };
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    await signInWithEmailAndPassword(auth, email.trim(), password);
  }, []);

  const signUp = useCallback(async ({ name, email, password }: { name: string; email: string; password: string }) => {
    const credential = await createUserWithEmailAndPassword(auth, email.trim(), password);
    if (name.trim()) {
      await firebaseUpdateProfile(credential.user, { displayName: name.trim() });
    }
    const userDocRef = doc(db, 'users', credential.user.uid);
    const profilePayload: AppUserProfile = {
      uid: credential.user.uid,
      email: credential.user.email ?? email.trim(),
      displayName: name.trim() || 'Partner',
      photoURL: credential.user.photoURL ?? undefined,
      coupleId: null,
    };
    await setDoc(userDocRef, {
      ...profilePayload,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }, []);

  const signOutUser = useCallback(async () => {
    await signOut(auth);
  }, []);

  const updateDisplayName = useCallback(async (name: string) => {
    if (!firebaseUser) return;
    await firebaseUpdateProfile(firebaseUser, { displayName: name.trim() });
    const userDocRef = doc(db, 'users', firebaseUser.uid);
    await updateDoc(userDocRef, {
      displayName: name.trim(),
      updatedAt: serverTimestamp(),
    });
  }, [firebaseUser]);

  const value = useMemo<AuthContextValue>(() => ({
    firebaseUser,
    profile,
    initializing,
    signIn,
    signUp,
    signOutUser,
    updateDisplayName,
  }), [firebaseUser, profile, initializing, signIn, signUp, signOutUser, updateDisplayName]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
