import { Quiz, Video } from '../types';

export const SEED_VIDEOS: Video[] = [
  {
    id: 'v1',
    title: 'How Do Rockets Work?',
    category: 'Science',
    tags: ['rockets', 'space', 'physics'],
    thumbnailUrl: 'https://images.unsplash.com/photo-1457369814613-52ec61dbaf85?w=800',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
    durationMinutes: 8,
    description: 'Learn how rockets launch and travel to space.',
  },
  {
    id: 'v2',
    title: 'Space Stations',
    category: 'Space',
    tags: ['iss', 'astronauts'],
    thumbnailUrl: 'https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?w=800',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
    durationMinutes: 6,
    description: 'A tour of life aboard the International Space Station.',
  },
  {
    id: 'v3',
    title: 'Fun with Numbers',
    category: 'Puzzles',
    tags: ['math', 'logic'],
    thumbnailUrl: 'https://images.unsplash.com/photo-1509228468518-180dd4864904?w=800',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
    durationMinutes: 5,
    description: 'Quick math puzzles that make numbers fun.',
  },
  {
    id: 'v4',
    title: 'How Football Works',
    category: 'Sports',
    tags: ['football', 'teamwork'],
    thumbnailUrl: 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=800',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
    durationMinutes: 7,
    description: 'Rules, teamwork, and the science of the beautiful game.',
  },
  {
    id: 'v5',
    title: 'Animal Kingdom Intro',
    category: 'Animals',
    tags: ['wildlife', 'nature'],
    thumbnailUrl: 'https://images.unsplash.com/photo-1474511320723-9a8ddc4ad331?w=800',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4',
    durationMinutes: 9,
    description: 'Meet amazing animals from around the world.',
  },
  {
    id: 'v6',
    title: 'News for Kids: This Week',
    category: 'Current Affairs',
    tags: ['news', 'world'],
    thumbnailUrl: 'https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=800',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4',
    durationMinutes: 4,
    description: 'Kid-friendly current events explained simply.',
  },
];

export const SEED_QUIZZES: Quiz[] = [
  {
    id: 'q1',
    videoId: 'v1',
    title: 'Rocket Science Quiz',
    pointsReward: 50,
    questions: [
      {
        id: 'q1-1',
        question: 'What fuel do most modern rockets use?',
        options: ['Diesel', 'Liquid Hydrogen', 'Petrol', 'Solar Power'],
        correctIndex: 1,
        illustration: 'https://images.unsplash.com/photo-1517976487492-5750f3195933?w=600',
      },
      {
        id: 'q1-2',
        question: 'What pushes a rocket upward?',
        options: ['Wind', 'Thrust', 'Magnets', 'Gravity'],
        correctIndex: 1,
      },
    ],
  },
  {
    id: 'q2',
    videoId: 'v2',
    title: 'Space Station Quiz',
    pointsReward: 40,
    questions: [
      {
        id: 'q2-1',
        question: 'Where do astronauts live in space?',
        options: ['Hotels', 'Space Station', 'Moon Base', 'Mars City'],
        correctIndex: 1,
      },
    ],
  },
];

export const AVATARS = [
  { id: 'leo', name: 'Leo', emoji: '🦁' },
  { id: 'bella', name: 'Bella', emoji: '🐼' },
  { id: 'coco', name: 'Coco', emoji: '🐵' },
  { id: 'toby', name: 'Toby', emoji: '🐯' },
  { id: 'olive', name: 'Olive', emoji: '🦉' },
  { id: 'pips', name: 'Pips', emoji: '🐧' },
  { id: 'gus', name: 'Gus', emoji: '🐨' },
];

export const INTEREST_OPTIONS = [
  'Sports',
  'Science',
  'Puzzles',
  'Current Affairs',
  'Life Skills',
  'Animals',
  'Space',
] as const;

export const TOPIC_ICONS: Record<string, string> = {
  Sports: '⚽',
  Science: '🔬',
  Puzzles: '🧩',
  'Current Affairs': '📰',
  'Life Skills': '🌱',
  Animals: '🐾',
  Space: '🚀',
};
