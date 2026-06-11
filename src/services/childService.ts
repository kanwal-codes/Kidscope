import {
  addDoc,
  collection,
  doc,
  getDocs,
  query,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from '../config/firebase';
import { ChildProfile, ContentCategory } from '../types';

let demoChild: ChildProfile | null = null;

function normalizeChild(child: ChildProfile): ChildProfile {
  return {
    ...child,
    completedQuizIds: child.completedQuizIds ?? [],
    boostedTopics: child.boostedTopics ?? [],
  };
}

export async function getChildrenForParent(parentId: string): Promise<ChildProfile[]> {
  if (!isFirebaseConfigured || !db) {
    return demoChild ? [normalizeChild(demoChild)] : [];
  }

  const q = query(collection(db, 'children'), where('parentId', '==', parentId));
  const snap = await getDocs(q);
  return snap.docs.map((d) =>
    normalizeChild({ id: d.id, ...d.data() } as ChildProfile),
  );
}

export async function createChild(
  parentId: string,
  data: Omit<
    ChildProfile,
    'id' | 'parentId' | 'points' | 'boostedTopics' | 'completedQuizIds'
  >,
): Promise<ChildProfile> {
  const payload = {
    ...data,
    parentId,
    points: 0,
    boostedTopics: [] as ContentCategory[],
    completedQuizIds: [] as string[],
  };

  if (!isFirebaseConfigured || !db) {
    const child: ChildProfile = { id: `child-${Date.now()}`, ...payload };
    demoChild = child;
    return child;
  }

  const ref = await addDoc(collection(db, 'children'), payload);
  return { id: ref.id, ...payload };
}

export async function updateChild(
  childId: string,
  updates: Partial<ChildProfile>,
): Promise<void> {
  if (!isFirebaseConfigured || !db) {
    if (demoChild?.id === childId) {
      demoChild = { ...demoChild, ...updates };
    }
    return;
  }
  const { id: _id, parentId: _parentId, ...safeUpdates } = updates;
  await updateDoc(doc(db, 'children', childId), safeUpdates);
}

export async function boostTopics(
  childId: string,
  topics: ContentCategory[],
): Promise<void> {
  await updateChild(childId, { boostedTopics: topics });
}

async function getChildProfile(childId: string): Promise<ChildProfile | null> {
  if (demoChild?.id === childId) {
    return demoChild;
  }

  if (isFirebaseConfigured && db) {
    const { getDoc } = await import('firebase/firestore');
    const snap = await getDoc(doc(db, 'children', childId));
    if (snap.exists()) {
      return normalizeChild({ id: snap.id, ...snap.data() } as ChildProfile);
    }
  }

  return null;
}

export async function addPoints(childId: string, amount: number): Promise<number> {
  const profile = await getChildProfile(childId);
  if (!profile) return 0;
  const next = profile.points + amount;
  await updateChild(childId, { points: next });
  return next;
}

export async function deductPoints(childId: string, amount: number): Promise<number> {
  const profile = await getChildProfile(childId);
  if (!profile) return 0;
  const next = Math.max(0, profile.points - amount);
  await updateChild(childId, { points: next });
  return next;
}

export async function recordQuizCompletion(
  childId: string,
  quizId: string,
): Promise<ChildProfile | null> {
  const profile = await getChildProfile(childId);
  if (!profile) return null;

  if (profile.completedQuizIds.includes(quizId)) {
    return profile;
  }

  const completedQuizIds = [...profile.completedQuizIds, quizId];
  await updateChild(childId, { completedQuizIds });
  return { ...profile, completedQuizIds };
}
