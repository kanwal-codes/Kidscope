import { ContentCategory, WatchHistoryEntry } from '../types';

export interface Badge {
  id: string;
  emoji: string;
  label: string;
  earned: boolean;
}

export function computeBadges(
  history: WatchHistoryEntry[],
  completedQuizIds: string[],
): Badge[] {
  const categories = new Set(history.map((entry) => entry.category));
  const quizCount = completedQuizIds.length;

  return [
    {
      id: 'space',
      emoji: '🚀',
      label: 'Space Explorer',
      earned: categories.has('Space') || categories.has('Science'),
    },
    {
      id: 'puzzles',
      emoji: '🧩',
      label: 'Puzzle Pro',
      earned: categories.has('Puzzles') || quizCount >= 1,
    },
    {
      id: 'science',
      emoji: '🔬',
      label: 'Science Star',
      earned: categories.has('Science') && quizCount >= 2,
    },
    {
      id: 'animals',
      emoji: '🦁',
      label: 'Animal Friend',
      earned: categories.has('Animals'),
    },
    {
      id: 'sports',
      emoji: '⚽',
      label: 'Sports Fan',
      earned: categories.has('Sports'),
    },
    {
      id: 'quiz-master',
      emoji: '🏆',
      label: 'Quiz Master',
      earned: quizCount >= 3,
    },
  ];
}

export function getWatchedCategories(history: WatchHistoryEntry[]): ContentCategory[] {
  return [...new Set(history.map((entry) => entry.category))];
}
