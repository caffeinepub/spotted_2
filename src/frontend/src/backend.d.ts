import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface LeaderboardEntry {
    xp: bigint;
    username: string;
    displayName: string;
    city: string;
    userId: Principal;
    level: bigint;
    totalSpots: bigint;
}
export interface Comment {
    id: string;
    username: string;
    userId: Principal;
    text: string;
    timestamp: bigint;
}
export interface UpdateProfileInput {
    bio: string;
    displayName: string;
    city: string;
    avatarBlobId?: string;
}
export interface Car {
    id: string;
    model: string;
    yearEnd?: bigint;
    make: string;
    generation?: string;
    baseXP: bigint;
    rarityTier: RarityTier;
    category: string;
    yearStart: bigint;
    engineType?: string;
}
export interface Spot {
    id: string;
    gearsAwarded: bigint;
    country: string;
    username: string;
    xpAwarded: bigint;
    carId: string;
    city: string;
    userId: Principal;
    likes: Array<Principal>;
    timestamp: bigint;
    isPublic: boolean;
    comments: Array<Comment>;
    photoBlobId: string;
    bonuses: Array<string>;
    approxLat: number;
    approxLon: number;
}
export interface UserProfile {
    id: Principal;
    xp: bigint;
    bio: string;
    username: string;
    displayName: string;
    city: string;
    badges: Array<string>;
    level: bigint;
    totalSpots: bigint;
    gears: bigint;
    spotStreak: bigint;
    rareSpots: bigint;
    lastSpotDate?: string;
    followers: Array<Principal>;
    following: Array<Principal>;
    avatarBlobId?: string;
}
export interface SpotSubmission {
    country: string;
    carId: string;
    city: string;
    isPublic: boolean;
    photoBlobId: string;
    approxLat: number;
    approxLon: number;
}
export enum RarityTier {
    ultraRare = "ultraRare",
    legendary = "legendary",
    rare = "rare",
    common = "common",
    uncommon = "uncommon"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export enum Variant_allTime_daily_weekly {
    allTime = "allTime",
    daily = "daily",
    weekly = "weekly"
}
export interface backendInterface {
    addComment(spotId: string, text: string): Promise<void>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    createProfile(username: string, displayName: string, city: string, bio: string): Promise<void>;
    followUser(targetUserId: Principal): Promise<void>;
    getActivityFeed(page: bigint, pageSize: bigint): Promise<Array<Spot>>;
    getAllCars(): Promise<Array<Car>>;
    getAllSpots(): Promise<Array<Spot>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getCarById(carId: string): Promise<Car>;
    getCarMakes(): Promise<Array<string>>;
    getCarsByRarity(rarityTier: RarityTier): Promise<Array<Car>>;
    getFollowers(userId: Principal): Promise<Array<UserProfile>>;
    getFollowing(userId: Principal): Promise<Array<UserProfile>>;
    getLeaderboard(scope: {
        __kind__: "city";
        city: string;
    } | {
        __kind__: "global";
        global: null;
    }, timeFilter: Variant_allTime_daily_weekly, page: bigint, pageSize: bigint): Promise<Array<LeaderboardEntry>>;
    getMyProfile(): Promise<UserProfile>;
    getMySpots(page: bigint, pageSize: bigint): Promise<Array<Spot>>;
    getProfile(userId: Principal): Promise<UserProfile>;
    getPublicSpots(page: bigint, pageSize: bigint): Promise<Array<Spot>>;
    getRankedUsers(limit: bigint): Promise<Array<UserProfile>>;
    getSpot(spotId: string): Promise<Spot>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    getUserSpots(userId: Principal, page: bigint, pageSize: bigint): Promise<Array<Spot>>;
    initializeCarDatabase(): Promise<void>;
    isCallerAdmin(): Promise<boolean>;
    likeSpot(spotId: string): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    seedCars(carsData: Array<Car>): Promise<void>;
    submitSpot(submission: SpotSubmission): Promise<Spot>;
    unfollowUser(targetUserId: Principal): Promise<void>;
    updateProfile(input: UpdateProfileInput): Promise<void>;
}
