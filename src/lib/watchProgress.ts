import { Video, WatchHistoryEntry } from '../types';

export interface ContinueWatchingItem {
  video: Video;
  progress: number;
}

export function getTodayWatchMinutes(history: WatchHistoryEntry[]): number {
  const today = new Date().toISOString().slice(0, 10);
  const seconds = history
    .filter((entry) => entry.watchedAt.startsWith(today))
    .reduce((sum, entry) => sum + entry.watchTimeSeconds, 0);
  return Math.round(seconds / 60);
}

export function getDailyGoalProgress(
  history: WatchHistoryEntry[],
  limitMinutes: number,
): { watchedMinutes: number; remainingMinutes: number; percent: number } {
  const watchedMinutes = getTodayWatchMinutes(history);
  const remainingMinutes = Math.max(0, limitMinutes - watchedMinutes);
  const percent =
    limitMinutes > 0 ? Math.min(100, Math.round((watchedMinutes / limitMinutes) * 100)) : 0;
  return { watchedMinutes, remainingMinutes, percent };
}

export function getContinueWatching(
  videos: Video[],
  history: WatchHistoryEntry[],
): ContinueWatchingItem[] {
  const latestByVideo = new Map<string, WatchHistoryEntry>();

  for (const entry of history) {
    const existing = latestByVideo.get(entry.videoId);
    if (!existing || entry.watchedAt > existing.watchedAt) {
      latestByVideo.set(entry.videoId, entry);
    }
  }

  return Array.from(latestByVideo.values())
    .map((entry) => {
      const video = videos.find((v) => v.id === entry.videoId);
      if (!video) return null;
      const totalSeconds = video.durationMinutes * 60;
      const progress = totalSeconds > 0 ? entry.watchTimeSeconds / totalSeconds : 0;
      if (progress < 0.05 || progress >= 0.98) return null;
      return { video, progress: Math.min(progress, 0.99) };
    })
    .filter((item): item is ContinueWatchingItem => item !== null)
    .slice(0, 6);
}
