export const queryKeys = {
  children: (parentId: string) => ['children', parentId] as const,
  watchHistory: (childId: string) => ['watchHistory', childId] as const,
  rewards: (childId: string) => ['rewards', childId] as const,
};
