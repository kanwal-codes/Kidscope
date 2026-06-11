import {
  addDoc,
  collection,
  getDocs,
  orderBy,
  query,
  where,
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from '../config/firebase';
import { CategoryAnalytics, ContentCategory, Video, WatchHistoryEntry } from '../types';

const demoHistory: WatchHistoryEntry[] = [];

export async function recordWatch(
  childId: string,
  video: Video,
  watchTimeSeconds: number,
): Promise<void> {
  const entry: Omit<WatchHistoryEntry, 'id'> = {
    childId,
    videoId: video.id,
    videoTitle: video.title,
    category: video.category,
    tags: video.tags,
    watchTimeSeconds,
    watchedAt: new Date().toISOString(),
  };

  if (!isFirebaseConfigured || !db) {
    demoHistory.unshift({ id: `wh-${Date.now()}`, ...entry });
    return;
  }

  await addDoc(collection(db, 'watchHistory'), entry);
}

export async function getWatchHistory(childId: string): Promise<WatchHistoryEntry[]> {
  if (!isFirebaseConfigured || !db) {
    return demoHistory.filter((h) => h.childId === childId);
  }

  const q = query(
    collection(db, 'watchHistory'),
    where('childId', '==', childId),
    orderBy('watchedAt', 'desc'),
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as WatchHistoryEntry));
}

export function computeCategoryAnalytics(
  history: WatchHistoryEntry[],
): CategoryAnalytics[] {
  const totals = new Map<ContentCategory, number>();
  let grandTotal = 0;

  for (const entry of history) {
    const minutes = entry.watchTimeSeconds / 60;
    totals.set(entry.category, (totals.get(entry.category) ?? 0) + minutes);
    grandTotal += minutes;
  }

  if (grandTotal === 0) {
    return [];
  }

  return Array.from(totals.entries())
    .map(([category, watchMinutes]) => ({
      category,
      watchMinutes: Math.round(watchMinutes),
      percentage: Math.round((watchMinutes / grandTotal) * 100),
    }))
    .sort((a, b) => b.percentage - a.percentage);
}
