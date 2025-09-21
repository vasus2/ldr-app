import React, { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import {
  DocumentReference,
  arrayUnion,
  collection,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db } from '@/firebaseConfig';
import { useAuth } from '@/hooks/useAuth';
import { AppUserProfile, Couple } from '@/types/models';
import { generateInviteCode } from '@/utils/invite';

export type CoupleContextValue = {
  couple: Couple | null;
  partnerProfile: AppUserProfile | null;
  loading: boolean;
  inviteCode: string | null;
  generateOrRefreshInvite: () => Promise<string>;
  redeemInviteCode: (code: string) => Promise<void>;
  isActiveCouple: boolean;
};

export const CoupleContext = createContext<CoupleContextValue | undefined>(undefined);

export const CoupleProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { profile } = useAuth();
  const [couple, setCouple] = useState<Couple | null>(null);
  const [partnerProfile, setPartnerProfile] = useState<AppUserProfile | null>(null);
  const [inviteCode, setInviteCode] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!profile?.uid || !profile.coupleId) {
      setCouple(null);
      setPartnerProfile(null);
      setInviteCode(null);
      return () => undefined;
    }

    const coupleRef = doc(db, 'couples', profile.coupleId);
    let partnerUnsubscribe: (() => void) | undefined;

    const unsubscribeCouple = onSnapshot(coupleRef, (snapshot) => {
      if (!snapshot.exists()) {
        setCouple(null);
        setPartnerProfile(null);
        setInviteCode(null);
        partnerUnsubscribe?.();
        partnerUnsubscribe = undefined;
        return;
      }
      const data = snapshot.data() as Couple;
      const normalizedCouple: Couple = {
        id: snapshot.id,
        members: data.members ?? [],
        inviteCode: data.inviteCode ?? null,
        status: data.status ?? (data.members?.length === 2 ? 'active' : 'pending'),
        memberProfiles: data.memberProfiles ?? {},
        createdAt: data.createdAt,
        updatedAt: data.updatedAt,
      };
      setCouple(normalizedCouple);
      setInviteCode(normalizedCouple.inviteCode ?? null);

      const partnerId = normalizedCouple.members.find((memberId) => memberId !== profile.uid);
      if (partnerId) {
        if (!partnerUnsubscribe) {
          const partnerRef = doc(db, 'users', partnerId);
          partnerUnsubscribe = onSnapshot(partnerRef, (partnerSnapshot) => {
            if (partnerSnapshot.exists()) {
              const data = partnerSnapshot.data() as AppUserProfile;
              setPartnerProfile({ ...data, uid: partnerSnapshot.id });
            }
          });
        }
      } else {
        partnerUnsubscribe?.();
        partnerUnsubscribe = undefined;
        setPartnerProfile(null);
      }
    });

    return () => {
      unsubscribeCouple();
      partnerUnsubscribe?.();
    };
  }, [profile?.uid, profile?.coupleId]);

  const ensureCoupleDocument = useCallback(async (): Promise<DocumentReference> => {
    if (!profile?.uid) throw new Error('No profile available');

    if (profile.coupleId) {
      const existingRef = doc(db, 'couples', profile.coupleId);
      const snapshot = await getDoc(existingRef);
      if (snapshot.exists()) {
        return existingRef;
      }
    }

    const couplesCollection = collection(db, 'couples');
    const newCoupleRef = doc(couplesCollection);
    const code = generateInviteCode();

    await setDoc(newCoupleRef, {
      members: [profile.uid],
      inviteCode: code,
      status: 'pending',
      memberProfiles: {
        [profile.uid]: {
          displayName: profile.displayName,
          photoURL: profile.photoURL ?? null,
        },
      },
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    const userRef = doc(db, 'users', profile.uid);
    await updateDoc(userRef, {
      coupleId: newCoupleRef.id,
      updatedAt: serverTimestamp(),
    });

    return newCoupleRef;
  }, [profile?.uid, profile?.displayName, profile?.photoURL, profile?.coupleId]);

  const generateOrRefreshInvite = useCallback(async () => {
    setLoading(true);
    try {
      const code = generateInviteCode();
      const coupleRef = await ensureCoupleDocument();
      await updateDoc(coupleRef, {
        inviteCode: code,
        status: 'pending',
        [`memberProfiles.${profile?.uid}`]: {
          displayName: profile?.displayName,
          photoURL: profile?.photoURL ?? null,
        },
        updatedAt: serverTimestamp(),
      });
      setInviteCode(code);
      return code;
    } finally {
      setLoading(false);
    }
  }, [ensureCoupleDocument, profile?.uid, profile?.displayName, profile?.photoURL]);

  const redeemInviteCode = useCallback(async (rawCode: string) => {
    if (!profile?.uid) throw new Error('No profile available');
    const code = rawCode.trim().toUpperCase();
    if (code.length < 4) {
      throw new Error('Enter a valid invite code');
    }

    setLoading(true);
    try {
      const couplesRef = collection(db, 'couples');
      const q = query(couplesRef, where('inviteCode', '==', code));
      const snapshot = await getDocs(q);

      if (snapshot.empty) {
        throw new Error('Invite code not found. Ask your partner to refresh it.');
      }

      const coupleDocSnapshot = snapshot.docs[0];
      const coupleData = coupleDocSnapshot.data() as Couple;

      const members = coupleData.members ?? [];
      if (members.length >= 2 && !members.includes(profile.uid)) {
        throw new Error('This invite code has already been used.');
      }

      await updateDoc(coupleDocSnapshot.ref, {
        members: arrayUnion(profile.uid),
        inviteCode: null,
        status: 'active',
        [`memberProfiles.${profile.uid}`]: {
          displayName: profile.displayName,
          photoURL: profile.photoURL ?? null,
        },
        updatedAt: serverTimestamp(),
      });

      const userRef = doc(db, 'users', profile.uid);
      await updateDoc(userRef, {
        coupleId: coupleDocSnapshot.id,
        updatedAt: serverTimestamp(),
      });
    } finally {
      setLoading(false);
    }
  }, [profile?.uid, profile?.displayName, profile?.photoURL]);

  const value = useMemo<CoupleContextValue>(() => ({
    couple,
    partnerProfile,
    loading,
    inviteCode,
    generateOrRefreshInvite,
    redeemInviteCode,
    isActiveCouple: Boolean(couple && couple.members.length >= 2),
  }), [couple, partnerProfile, loading, inviteCode, generateOrRefreshInvite, redeemInviteCode]);

  return <CoupleContext.Provider value={value}>{children}</CoupleContext.Provider>;
};
