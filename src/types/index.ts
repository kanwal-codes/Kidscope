export type ContentCategory =
  | 'Sports'
  | 'Science'
  | 'Puzzles'
  | 'Current Affairs'
  | 'Life Skills'
  | 'Animals'
  | 'Space';

export type AppMode = 'parent' | 'child';

export interface ParentProfile {
  id: string;
  email: string;
  displayName: string;
}

export interface ChildProfile {
  id: string;
  parentId: string;
  name: string;
  age: number;
  grade: string;
  avatarId: string;
  interests: ContentCategory[];
  points: number;
  screenTimeLimitMinutes: number;
  boostedTopics: ContentCategory[];
  completedQuizIds: string[];
}

export interface Video {
  id: string;
  title: string;
  category: ContentCategory;
  tags: string[];
  thumbnailUrl: string;
  videoUrl: string;
  durationMinutes: number;
  description: string;
}

export interface WatchHistoryEntry {
  id: string;
  childId: string;
  videoId: string;
  videoTitle: string;
  category: ContentCategory;
  tags: string[];
  watchTimeSeconds: number;
  watchedAt: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  illustration?: string;
}

export interface Quiz {
  id: string;
  videoId: string;
  title: string;
  questions: QuizQuestion[];
  pointsReward: number;
}

export interface Reward {
  id: string;
  parentId: string;
  childId: string;
  title: string;
  pointsRequired: number;
  redeemed: boolean;
}

export interface CategoryAnalytics {
  category: ContentCategory;
  percentage: number;
  watchMinutes: number;
}

export type RootStackParamList = {
  Welcome: undefined;
  Login: undefined;
  ChildProfile: undefined;
  PinGate: { targetMode: AppMode };
  ParentTabs: undefined;
  ChildTabs: undefined;
  VideoPlayer: { videoId: string };
  Quiz: { quizId: string };
  EditParentProfile: undefined;
  EditChildProfile: undefined;
};

export type ParentTabParamList = {
  ParentHome: undefined;
  ParentDashboard: undefined;
  ParentInsights: undefined;
  ParentSettings: undefined;
};

export type ChildTabParamList = {
  ChildHome: undefined;
  ChildExplore: { category?: ContentCategory } | undefined;
  ChildQuizzes: undefined;
  ChildRewards: undefined;
};
