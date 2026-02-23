import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import type { NewsUpdate, Exam, ExamAttempt, UserSubscription, UserProfile, SubscriptionTier } from '../backend';

export function useGetVisibleNewsUpdates() {
  const { actor, isFetching } = useActor();

  return useQuery<NewsUpdate[]>({
    queryKey: ['visibleNewsUpdates'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getVisibleNewsUpdates();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetAvailableExams() {
  const { actor, isFetching } = useActor();

  return useQuery<Exam[]>({
    queryKey: ['availableExams'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAvailableExams();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetMyExamAttempts() {
  const { actor, isFetching } = useActor();

  return useQuery<ExamAttempt[]>({
    queryKey: ['myExamAttempts'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getMyExamAttempts();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetExamAttempt(attemptId: string) {
  const { actor, isFetching } = useActor();

  return useQuery<ExamAttempt | null>({
    queryKey: ['examAttempt', attemptId],
    queryFn: async () => {
      if (!actor || !attemptId) return null;
      return actor.getExamAttempt(BigInt(attemptId));
    },
    enabled: !!actor && !isFetching && !!attemptId,
  });
}

export function useAttemptExam() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      examId,
      responses,
      timeTaken,
    }: {
      examId: bigint;
      responses: bigint[];
      timeTaken: bigint;
    }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.attemptExam(examId, responses, timeTaken);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['myExamAttempts'] });
    },
  });
}

export function useGetMySubscription() {
  const { actor, isFetching } = useActor();

  return useQuery<UserSubscription | null>({
    queryKey: ['mySubscription'],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getMySubscription();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useActivateSubscription() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ tier, expirationDate }: { tier: SubscriptionTier; expirationDate: bigint | null }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.activateSubscription(tier, expirationDate);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['mySubscription'] });
      queryClient.invalidateQueries({ queryKey: ['visibleNewsUpdates'] });
      queryClient.invalidateQueries({ queryKey: ['availableExams'] });
    },
  });
}

export function useGetCallerUserProfile() {
  const { actor, isFetching: actorFetching } = useActor();

  const query = useQuery<UserProfile | null>({
    queryKey: ['currentUserProfile'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getCallerUserProfile();
    },
    enabled: !!actor && !actorFetching,
    retry: false,
  });

  return {
    ...query,
    isLoading: actorFetching || query.isLoading,
    isFetched: !!actor && query.isFetched,
  };
}

export function useSaveCallerUserProfile() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (profile: UserProfile) => {
      if (!actor) throw new Error('Actor not available');
      return actor.saveCallerUserProfile(profile);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['currentUserProfile'] });
    },
  });
}
