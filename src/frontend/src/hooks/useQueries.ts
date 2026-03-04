import type { Principal } from "@icp-sdk/core/principal";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type {
  Car,
  LeaderboardEntry,
  RarityTier,
  Spot,
  UserProfile,
} from "../backend.d";
import { Variant_allTime_daily_weekly } from "../backend.d";
import { useActor } from "./useActor";

// ─── Profile Queries ────────────────────────────────────────────────

export function useMyProfile() {
  const { actor, isFetching } = useActor();
  return useQuery<UserProfile | null>({
    queryKey: ["myProfile"],
    queryFn: async () => {
      if (!actor) return null;
      try {
        return await actor.getMyProfile();
      } catch {
        return null;
      }
    },
    enabled: !!actor && !isFetching,
  });
}

export function useUserProfile(userId: Principal | null) {
  const { actor, isFetching } = useActor();
  return useQuery<UserProfile | null>({
    queryKey: ["userProfile", userId?.toString()],
    queryFn: async () => {
      if (!actor || !userId) return null;
      try {
        return await actor.getProfile(userId);
      } catch {
        return null;
      }
    },
    enabled: !!actor && !isFetching && !!userId,
  });
}

// ─── Spot Queries ────────────────────────────────────────────────────

export function usePublicSpots(page = 0) {
  const { actor, isFetching } = useActor();
  return useQuery<Spot[]>({
    queryKey: ["publicSpots", page],
    queryFn: async () => {
      if (!actor) return [];
      try {
        return await actor.getPublicSpots(BigInt(page), BigInt(20));
      } catch {
        return [];
      }
    },
    enabled: !!actor && !isFetching,
  });
}

export function useActivityFeed(page = 0) {
  const { actor, isFetching } = useActor();
  return useQuery<Spot[]>({
    queryKey: ["activityFeed", page],
    queryFn: async () => {
      if (!actor) return [];
      try {
        return await actor.getActivityFeed(BigInt(page), BigInt(20));
      } catch {
        return [];
      }
    },
    enabled: !!actor && !isFetching,
  });
}

export function useMySpots(page = 0) {
  const { actor, isFetching } = useActor();
  return useQuery<Spot[]>({
    queryKey: ["mySpots", page],
    queryFn: async () => {
      if (!actor) return [];
      try {
        return await actor.getMySpots(BigInt(page), BigInt(20));
      } catch {
        return [];
      }
    },
    enabled: !!actor && !isFetching,
  });
}

export function useUserSpots(userId: Principal | null, page = 0) {
  const { actor, isFetching } = useActor();
  return useQuery<Spot[]>({
    queryKey: ["userSpots", userId?.toString(), page],
    queryFn: async () => {
      if (!actor || !userId) return [];
      try {
        return await actor.getUserSpots(userId, BigInt(page), BigInt(20));
      } catch {
        return [];
      }
    },
    enabled: !!actor && !isFetching && !!userId,
  });
}

export function useSpot(spotId: string | null) {
  const { actor, isFetching } = useActor();
  return useQuery<Spot | null>({
    queryKey: ["spot", spotId],
    queryFn: async () => {
      if (!actor || !spotId) return null;
      try {
        return await actor.getSpot(spotId);
      } catch {
        return null;
      }
    },
    enabled: !!actor && !isFetching && !!spotId,
  });
}

// ─── Leaderboard Queries ─────────────────────────────────────────────

export function useLeaderboard(
  scope:
    | { __kind__: "city"; city: string }
    | { __kind__: "global"; global: null },
  timeFilter: Variant_allTime_daily_weekly,
  page = 0,
) {
  const { actor, isFetching } = useActor();
  return useQuery<LeaderboardEntry[]>({
    queryKey: ["leaderboard", scope, timeFilter, page],
    queryFn: async () => {
      if (!actor) return [];
      try {
        return await actor.getLeaderboard(
          scope,
          timeFilter,
          BigInt(page),
          BigInt(20),
        );
      } catch {
        return [];
      }
    },
    enabled: !!actor && !isFetching,
  });
}

export function useRankedUsers(limit = 10) {
  const { actor, isFetching } = useActor();
  return useQuery<UserProfile[]>({
    queryKey: ["rankedUsers", limit],
    queryFn: async () => {
      if (!actor) return [];
      try {
        return await actor.getRankedUsers(BigInt(limit));
      } catch {
        return [];
      }
    },
    enabled: !!actor && !isFetching,
  });
}

// ─── Social Queries ───────────────────────────────────────────────────

export function useFollowers(userId: Principal | null) {
  const { actor, isFetching } = useActor();
  return useQuery<UserProfile[]>({
    queryKey: ["followers", userId?.toString()],
    queryFn: async () => {
      if (!actor || !userId) return [];
      try {
        return await actor.getFollowers(userId);
      } catch {
        return [];
      }
    },
    enabled: !!actor && !isFetching && !!userId,
  });
}

export function useFollowing(userId: Principal | null) {
  const { actor, isFetching } = useActor();
  return useQuery<UserProfile[]>({
    queryKey: ["following", userId?.toString()],
    queryFn: async () => {
      if (!actor || !userId) return [];
      try {
        return await actor.getFollowing(userId);
      } catch {
        return [];
      }
    },
    enabled: !!actor && !isFetching && !!userId,
  });
}

// ─── Car Queries ──────────────────────────────────────────────────────

export function useCarMakes() {
  const { actor, isFetching } = useActor();
  return useQuery<string[]>({
    queryKey: ["carMakes"],
    queryFn: async () => {
      if (!actor) return [];
      try {
        return await actor.getCarMakes();
      } catch {
        return [];
      }
    },
    enabled: !!actor && !isFetching,
    staleTime: 5 * 60 * 1000,
  });
}

export function useCarsByRarity(rarityTier: RarityTier | null) {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["carsByRarity", rarityTier],
    queryFn: async () => {
      if (!actor || !rarityTier) return [];
      try {
        return await actor.getCarsByRarity(rarityTier);
      } catch {
        return [];
      }
    },
    enabled: !!actor && !isFetching && !!rarityTier,
    staleTime: 5 * 60 * 1000,
  });
}

// ─── Mutations ────────────────────────────────────────────────────────

export function useCreateProfile() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      username,
      displayName,
      city,
      bio,
    }: {
      username: string;
      displayName: string;
      city: string;
      bio: string;
    }) => {
      if (!actor) throw new Error("Not connected");
      return actor.createProfile(username, displayName, city, bio);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["myProfile"] });
    },
  });
}

export function useUpdateProfile() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: {
      bio: string;
      displayName: string;
      city: string;
      avatarBlobId?: string;
    }) => {
      if (!actor) throw new Error("Not connected");
      return actor.updateProfile(input);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["myProfile"] });
    },
  });
}

export function useSubmitSpot() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (submission: {
      carId: string;
      photoBlobId: string;
      approxLat: number;
      approxLon: number;
      city: string;
      country: string;
      isPublic: boolean;
    }) => {
      if (!actor) throw new Error("Not connected");
      return actor.submitSpot(submission);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["mySpots"] });
      queryClient.invalidateQueries({ queryKey: ["publicSpots"] });
      queryClient.invalidateQueries({ queryKey: ["activityFeed"] });
      queryClient.invalidateQueries({ queryKey: ["myProfile"] });
    },
  });
}

export function useLikeSpot() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (spotId: string) => {
      if (!actor) throw new Error("Not connected");
      return actor.likeSpot(spotId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["publicSpots"] });
      queryClient.invalidateQueries({ queryKey: ["activityFeed"] });
    },
  });
}

export function useAddComment() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ spotId, text }: { spotId: string; text: string }) => {
      if (!actor) throw new Error("Not connected");
      return actor.addComment(spotId, text);
    },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["spot", variables.spotId] });
    },
  });
}

export function useFollowUser() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (targetUserId: Principal) => {
      if (!actor) throw new Error("Not connected");
      return actor.followUser(targetUserId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["myProfile"] });
    },
  });
}

export function useUnfollowUser() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (targetUserId: Principal) => {
      if (!actor) throw new Error("Not connected");
      return actor.unfollowUser(targetUserId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["myProfile"] });
    },
  });
}

// ─── All Cars Query ───────────────────────────────────────────────────

export function useAllCars() {
  const { actor, isFetching } = useActor();
  return useQuery<Car[]>({
    queryKey: ["allCars"],
    queryFn: async () => {
      if (!actor) return [];
      try {
        return await actor.getAllCars();
      } catch {
        return [];
      }
    },
    enabled: !!actor && !isFetching,
    staleTime: 10 * 60 * 1000, // cache 10 min
  });
}

export function useInitializeCars() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error("Not connected");
      return actor.initializeCarDatabase();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["allCars"] });
    },
  });
}

export { Variant_allTime_daily_weekly };
