import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  User,
} from 'firebase/auth';
import { doc, getDoc, setDoc, updateDoc } from 'firebase/firestore';
import { auth, db, isFirebaseConfigured } from '../config/firebase';
import { ParentProfile } from '../types';

export async function signUpParent(
  email: string,
  password: string,
  displayName: string,
): Promise<ParentProfile> {
  if (!isFirebaseConfigured || !auth || !db) {
    return {
      id: 'demo-parent',
      email,
      displayName,
    };
  }

  const credential = await createUserWithEmailAndPassword(auth, email, password);
  const profile: ParentProfile = {
    id: credential.user.uid,
    email,
    displayName,
  };
  await setDoc(doc(db, 'parents', profile.id), {
    ...profile,
    createdAt: new Date().toISOString(),
  });
  return profile;
}

export async function signInParent(email: string, password: string): Promise<ParentProfile> {
  if (!isFirebaseConfigured || !auth || !db) {
    return {
      id: 'demo-parent',
      email,
      displayName: 'Sarah',
    };
  }

  const credential = await signInWithEmailAndPassword(auth, email, password);
  const snap = await getDoc(doc(db, 'parents', credential.user.uid));
  if (snap.exists()) {
    return snap.data() as ParentProfile;
  }

  const profile: ParentProfile = {
    id: credential.user.uid,
    email,
    displayName: email.split('@')[0],
  };
  await setDoc(doc(db, 'parents', profile.id), {
    ...profile,
    createdAt: new Date().toISOString(),
  });
  return profile;
}

export async function signOutParent(): Promise<void> {
  if (auth) {
    await signOut(auth);
  }
}

let demoParent: ParentProfile | null = null;

export async function updateParentProfile(
  parentId: string,
  updates: Pick<ParentProfile, 'displayName'> & { email: string },
): Promise<ParentProfile> {
  if (!isFirebaseConfigured || !auth || !db) {
    const profile: ParentProfile = {
      id: parentId,
      email: updates.email,
      displayName: updates.displayName,
    };
    demoParent = profile;
    return profile;
  }

  await updateDoc(doc(db, 'parents', parentId), {
    displayName: updates.displayName,
  });

  if (auth.currentUser) {
    await updateProfile(auth.currentUser, { displayName: updates.displayName });
  }

  const snap = await getDoc(doc(db, 'parents', parentId));
  if (snap.exists()) {
    return snap.data() as ParentProfile;
  }

  return { id: parentId, email: updates.email, displayName: updates.displayName };
}

export async function resetParentPassword(email: string): Promise<void> {
  if (!isFirebaseConfigured || !auth) {
    return;
  }
  await sendPasswordResetEmail(auth, email);
}

export function subscribeToAuth(callback: (user: User | null) => void): () => void {
  if (!auth) {
    return () => undefined;
  }
  return onAuthStateChanged(auth, callback);
}
