/**
 * Loading skeleton components for Dashboard
 * 
 * Provides visual placeholders while data is being fetched
 */

import { Card } from "@/components/ui/card";

/**
 * Skeleton for stat cards (Total Points, Streak, etc.)
 */
export const StatCardSkeleton = () => {
  return (
    <Card className="p-6 bg-gradient-to-br from-purple-900/40 to-pink-900/40 backdrop-blur-md border border-purple-500/30">
      <div className="flex items-center justify-between">
        <div className="space-y-2 flex-1">
          <div className="h-4 w-24 bg-white/20 rounded animate-pulse" />
          <div className="h-8 w-20 bg-white/30 rounded animate-pulse" />
        </div>
        <div className="w-10 h-10 bg-white/20 rounded-full animate-pulse" />
      </div>
    </Card>
  );
};

/**
 * Skeleton for the progress bar section
 */
export const ProgressBarSkeleton = () => {
  return (
    <Card className="p-6 space-y-4 bg-white/5 backdrop-blur-md border border-white/10">
      <div className="flex items-center justify-between">
        <div className="h-6 w-48 bg-white/20 rounded animate-pulse" />
        <div className="h-4 w-16 bg-white/20 rounded animate-pulse" />
      </div>
      <div className="h-4 w-full bg-white/10 rounded-full overflow-hidden">
        <div className="h-full w-1/2 bg-white/20 animate-pulse" />
      </div>
      <div className="h-4 w-64 bg-white/20 rounded animate-pulse mx-auto" />
    </Card>
  );
};

/**
 * Skeleton for badges section
 */
export const BadgesSkeleton = () => {
  return (
    <Card className="p-6 space-y-4 bg-white/5 backdrop-blur-md border border-white/10">
      <div className="h-6 w-48 bg-white/20 rounded animate-pulse" />
      <div className="grid grid-cols-3 md:grid-cols-6 gap-4 place-items-center">
        {[...Array(6)].map((_, i) => (
          <div
            key={i}
            className="w-16 h-16 bg-white/10 rounded-full animate-pulse"
          />
        ))}
      </div>
    </Card>
  );
};

/**
 * Skeleton for lesson cards
 */
export const LessonCardSkeleton = () => {
  return (
    <Card className="p-6 space-y-4 bg-white/5 backdrop-blur-md border border-white/10 hover:bg-white/10 transition-all">
      <div className="space-y-2">
        <div className="h-5 w-3/4 bg-white/20 rounded animate-pulse" />
        <div className="h-4 w-full bg-white/15 rounded animate-pulse" />
        <div className="h-4 w-2/3 bg-white/15 rounded animate-pulse" />
      </div>
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <div className="h-3 w-16 bg-white/15 rounded animate-pulse" />
          <div className="h-3 w-16 bg-white/15 rounded animate-pulse" />
        </div>
        <div className="h-2 w-full bg-white/10 rounded-full overflow-hidden">
          <div className="h-full w-1/3 bg-white/20 animate-pulse" />
        </div>
      </div>
    </Card>
  );
};

/**
 * Skeleton for quick action cards
 */
export const QuickActionSkeleton = () => {
  return (
    <Card className="p-6 bg-white/5 backdrop-blur-md border border-white/10">
      <div className="flex items-center gap-4">
        <div className="w-12 h-12 rounded-full bg-white/20 animate-pulse" />
        <div className="space-y-2 flex-1">
          <div className="h-4 w-32 bg-white/20 rounded animate-pulse" />
          <div className="h-3 w-48 bg-white/15 rounded animate-pulse" />
        </div>
      </div>
    </Card>
  );
};

/**
 * Complete dashboard skeleton
 * Shows all loading states at once
 */
export const DashboardSkeleton = () => {
  return (
    <div className="min-h-screen bg-black text-white">
      <div className="container mx-auto px-4 py-8 space-y-8">
        {/* Stats Overview Skeleton */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <StatCardSkeleton />
          <StatCardSkeleton />
          <StatCardSkeleton />
        </div>

        {/* Overall Progress Skeleton */}
        <ProgressBarSkeleton />

        {/* Badges Skeleton */}
        <BadgesSkeleton />

        {/* Lessons Skeleton */}
        <div className="space-y-4">
          <div className="h-6 w-48 bg-white/20 rounded animate-pulse" />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <LessonCardSkeleton />
            <LessonCardSkeleton />
            <LessonCardSkeleton />
          </div>
        </div>

        {/* Quick Actions Skeleton */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <QuickActionSkeleton />
          <QuickActionSkeleton />
        </div>
      </div>
    </div>
  );
};
