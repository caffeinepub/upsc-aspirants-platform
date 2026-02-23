import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface ExamAttempt {
    id: bigint;
    responses: Array<bigint>;
    user: Principal;
    completed: boolean;
    score: bigint;
    timestamp: Time;
    examId: bigint;
    timeTaken: bigint;
}
export type Time = bigint;
export interface Exam {
    id: bigint;
    totalMarks: bigint;
    title: string;
    duration: bigint;
    scheduledDate: Time;
    published: boolean;
    description: string;
    questions: Array<Question>;
    requiresSubscription: SubscriptionTier;
    examType: string;
}
export interface NewsUpdate {
    id: bigint;
    title: string;
    content: string;
    publicationDate: Time;
    visible: boolean;
    category: string;
    requiresSubscription: SubscriptionTier;
}
export interface UserSubscription {
    tier: SubscriptionTier;
    expirationDate?: Time;
}
export interface Question {
    difficulty: string;
    correctAnswer: bigint;
    questionText: string;
    options: Array<string>;
}
export interface UserProfile {
    name: string;
    email: string;
}
export enum SubscriptionTier {
    premium = "premium",
    free = "free",
    basic = "basic"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    activateSubscription(tier: SubscriptionTier, expirationDate: Time | null): Promise<void>;
    adminActivateSubscription(user: Principal, tier: SubscriptionTier, expirationDate: Time | null): Promise<void>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    attemptExam(examId: bigint, responses: Array<bigint>, timeTaken: bigint): Promise<bigint>;
    createExam(examType: string, title: string, description: string, duration: bigint, totalMarks: bigint, scheduledDate: Time, questions: Array<Question>, requiresSubscription: SubscriptionTier): Promise<bigint>;
    createNewsUpdate(title: string, content: string, category: string, requiresSubscription: SubscriptionTier): Promise<bigint>;
    getAllExamAttempts(): Promise<Array<ExamAttempt>>;
    getAllExams(): Promise<Array<Exam>>;
    getAllNewsUpdates(): Promise<Array<NewsUpdate>>;
    getAllSubscriptions(): Promise<Array<[Principal, UserSubscription]>>;
    getAvailableExams(): Promise<Array<Exam>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getExamAttempt(attemptId: bigint): Promise<ExamAttempt | null>;
    getMyExamAttempts(): Promise<Array<ExamAttempt>>;
    getMySubscription(): Promise<UserSubscription | null>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    getUserSubscription(user: Principal): Promise<UserSubscription | null>;
    getVisibleNewsUpdates(): Promise<Array<NewsUpdate>>;
    isCallerAdmin(): Promise<boolean>;
    publishExam(examId: bigint, published: boolean): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    updateNewsVisibility(newsId: bigint, visible: boolean): Promise<void>;
}
