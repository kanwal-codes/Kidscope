import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  addPoints,
  boostTopics,
  createChild,
  recordQuizCompletion,
  updateChild,
} from '../services/childService';
import { createReward, getRewardsForChild, redeemReward } from '../services/rewardService';
import {
  computeCategoryAnalytics,
  getWatchHistory,
  recordWatch,
} from '../services/watchService';
import { queryKeys } from '../lib/queryKeys';
import { ChildProfile, ContentCategory, Video } from '../types';

export function useWatchHistory(childId: string | undefined) {
  return useQuery({
    queryKey: queryKeys.watchHistory(childId ?? ''),
    queryFn: () => getWatchHistory(childId!),
    enabled: Boolean(childId),
  });
}

export function useRewards(childId: string | undefined) {
  return useQuery({
    queryKey: queryKeys.rewards(childId ?? ''),
    queryFn: () => getRewardsForChild(childId!),
    enabled: Boolean(childId),
  });
}

export function useCategoryAnalytics(childId: string | undefined) {
  const { data: watchHistory = [] } = useWatchHistory(childId);
  return computeCategoryAnalytics(watchHistory);
}

export function useInvalidateChildData() {
  const queryClient = useQueryClient();
  return (childId: string) => {
    queryClient.invalidateQueries({ queryKey: queryKeys.watchHistory(childId) });
    queryClient.invalidateQueries({ queryKey: queryKeys.rewards(childId) });
  };
}

export function useRecordWatchMutation(childId: string | undefined) {
  const invalidate = useInvalidateChildData();
  return useMutation({
    mutationFn: ({ video, seconds }: { video: Video; seconds: number }) =>
      recordWatch(childId!, video, seconds),
    onSuccess: () => {
      if (childId) invalidate(childId);
    },
  });
}

export function useAddPointsMutation(childId: string | undefined) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (amount: number) => addPoints(childId!, amount),
    onSuccess: () => {
      if (childId) {
        queryClient.invalidateQueries({ queryKey: queryKeys.watchHistory(childId) });
      }
    },
  });
}

export function useBoostTopicsMutation(childId: string | undefined) {
  return useMutation({
    mutationFn: (topics: ContentCategory[]) => boostTopics(childId!, topics),
  });
}

export function useUpdateChildMutation(childId: string | undefined) {
  return useMutation({
    mutationFn: (updates: Partial<ChildProfile>) => updateChild(childId!, updates),
  });
}

export function useCreateChildMutation(parentId: string | undefined) {
  return useMutation({
    mutationFn: (
      data: Omit<
        ChildProfile,
        'id' | 'parentId' | 'points' | 'boostedTopics' | 'completedQuizIds'
      >,
    ) => createChild(parentId!, data),
  });
}

export function useCreateRewardMutation(childId: string | undefined, parentId: string | undefined) {
  const invalidate = useInvalidateChildData();
  return useMutation({
    mutationFn: ({ title, pointsRequired }: { title: string; pointsRequired: number }) =>
      createReward(parentId!, childId!, title, pointsRequired),
    onSuccess: () => {
      if (childId) invalidate(childId);
    },
  });
}

export function useRedeemRewardMutation(childId: string | undefined) {
  const invalidate = useInvalidateChildData();
  return useMutation({
    mutationFn: ({
      rewardId,
      pointsRequired,
    }: {
      rewardId: string;
      pointsRequired: number;
    }) => redeemReward(rewardId, childId!, pointsRequired),
    onSuccess: () => {
      if (childId) invalidate(childId);
    },
  });
}

export function useRecordQuizCompletionMutation(childId: string | undefined) {
  return useMutation({
    mutationFn: (quizId: string) => recordQuizCompletion(childId!, quizId),
  });
}
