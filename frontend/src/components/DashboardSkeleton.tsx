/**
 * Loading skeleton components for Dashboard - Neo Brutalism Style
 * 
 * Provides visual placeholders while data is being fetched
 */

import { Card } from "@/components/ui/card";

/**
 * Skeleton for stat cards (Total Points, Streak, etc.)
 */
export const StatCardSkeleton = () => {
  return (
    <Card className="p-6 bg-gradient-to-br from-purple-400 to-pink-400 border-4 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
      <div className="flex items-center justify-between">
        <div className="space-y-3 flex-1">
          <div className="h-5 w-28 bg-white border-2 border-black rounded animate-pulse shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]" />
          <div className="h-10 w-24 bg-yellow-300 border-2 border-black rounded animate-pulse shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]" />
        </div>
        <div className="w-14 h-14 bg-white border-4 border-black rounded-full animate-pulse shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]" />
      </div>
    </Card>
  );
};

/**
 * Skeleton for the progress bar section
 */
export const ProgressBarSkeleton = () => {
  return (
    <Card className="p-6 space-y-4 bg-white border-4 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
      <div className="flex items-center justify-between">
        <div className="h-7 w-52 bg-yellow-300 border-2 border-black rounded animate-pulse shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]" />
        <div className="h-6 w-20 bg-green-300 border-2 border-black rounded animate-pulse shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]" />
      </div>
      <div className="h-6 w-full bg-gray-200 border-4 border-black rounded-full overflow-hidden shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
        <div className="h-full w-1/2 bg-gradient-to-r from-blue-400 to-purple-400 animate-pulse" />
      </div>
      <div className="h-5 w-72 bg-cyan-300 border-2 border-black rounded animate-pulse mx-auto shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]" />
    </Card>
  );
};

/**
 * Skeleton for badges section
 */
export const BadgesSkeleton = () => {
  const colors = ['bg-yellow-300', 'bg-pink-300', 'bg-blue-300', 'bg-green-300', 'bg-orange-300', 'bg-purple-300'];
  
  return (
    <Card className="p-6 space-y-4 bg-white border-4 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
      <div className="h-7 w-52 bg-orange-400 border-2 border-black rounded animate-pulse shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]" />
      <div className="grid grid-cols-3 md:grid-cols-6 gap-4 place-items-center">
        {[...Array(6)].map((_, i) => (
          <div
            key={i}
            className={`w-16 h-16 ${colors[i]} border-4 border-black rounded-full animate-pulse shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]`}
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
    <Card className="p-6 space-y-4 bg-gradient-to-br from-cyan-300 to-blue-300 border-4 border-black shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] hover:shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[3px] hover:translate-y-[3px] transition-all">
      <div className="space-y-3">
        <div className="h-6 w-3/4 bg-white border-2 border-black rounded animate-pulse shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]" />
        <div className="h-4 w-full bg-yellow-200 border-2 border-black rounded animate-pulse shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]" />
        <div className="h-4 w-2/3 bg-pink-200 border-2 border-black rounded animate-pulse shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]" />
      </div>
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <div className="h-4 w-20 bg-green-300 border-2 border-black rounded animate-pulse shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]" />
          <div className="h-4 w-20 bg-orange-300 border-2 border-black rounded animate-pulse shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]" />
        </div>
        <div className="h-3 w-full bg-gray-300 border-4 border-black rounded-full overflow-hidden shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
          <div className="h-full w-1/3 bg-purple-400 animate-pulse" />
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
    <Card className="p-6 bg-gradient-to-br from-green-400 to-cyan-400 border-4 border-black shadow-[6px_6px_0px_0px_rgba(0,0,0,1)]">
      <div className="flex items-center gap-4">
        <div className="w-14 h-14 rounded-full bg-white border-4 border-black animate-pulse shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]" />
        <div className="space-y-2 flex-1">
          <div className="h-5 w-36 bg-yellow-300 border-2 border-black rounded animate-pulse shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]" />
          <div className="h-4 w-52 bg-pink-200 border-2 border-black rounded animate-pulse shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]" />
        </div>
      </div>
    </Card>
  );
};

/**
 * Complete dashboard skeleton - Neo Brutalism Style
 * Shows all loading states at once
 */
export const DashboardSkeleton = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-yellow-100 via-pink-100 to-purple-100">
      <div className="container mx-auto px-4 py-8 space-y-8">
        {/* Stats Overview Skeleton */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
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
          <div className="h-8 w-56 bg-gradient-to-r from-orange-400 to-red-400 border-4 border-black rounded animate-pulse shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]" />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <LessonCardSkeleton />
            <LessonCardSkeleton />
            <LessonCardSkeleton />
          </div>
        </div>

        {/* Quick Actions Skeleton */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <QuickActionSkeleton />
          <QuickActionSkeleton />
        </div>
      </div>
    </div>
  );
};
