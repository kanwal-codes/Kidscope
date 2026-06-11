import { collection, getDocs } from 'firebase/firestore';
import { db, isFirebaseConfigured } from '../config/firebase';
import { SEED_QUIZZES, SEED_VIDEOS } from '../data/seedVideos';
import { Quiz, Video } from '../types';

export async function getVideos(): Promise<Video[]> {
  if (!isFirebaseConfigured || !db) {
    return SEED_VIDEOS;
  }

  try {
    const snap = await getDocs(collection(db, 'videos'));
    if (snap.empty) {
      return SEED_VIDEOS;
    }
    return snap.docs.map((d) => ({ id: d.id, ...d.data() } as Video));
  } catch {
    return SEED_VIDEOS;
  }
}

export async function getQuizzes(): Promise<Quiz[]> {
  if (!isFirebaseConfigured || !db) {
    return SEED_QUIZZES;
  }

  try {
    const snap = await getDocs(collection(db, 'quizzes'));
    if (snap.empty) {
      return SEED_QUIZZES;
    }
    return snap.docs.map((d) => ({ id: d.id, ...d.data() } as Quiz));
  } catch {
    return SEED_QUIZZES;
  }
}
