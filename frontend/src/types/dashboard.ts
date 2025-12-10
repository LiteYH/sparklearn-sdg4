/**
 * TypeScript type definitions for Dashboard data
 * 
 * These types match the backend API response from GET /api/v1/users/me/dashboard
 */

export interface DashboardUser {
  id: string;
  clerk_id: string;
  username: string;
  email: string;
  total_points: number;
  current_streak: number;
  longest_streak: number;
  last_daily_quiz_date: string | null;
  created_at: string;
  updated_at: string;
}

export interface DashboardStats {
  total_quizzes: number;
  total_daily_quizzes: number;
  total_regular_quizzes: number;
  average_accuracy: number;
  total_correct_answers: number;
  best_streak: number;
  current_level: number;
  points_to_next_level: number;
  total_study_time: number; // in seconds
  accuracy_by_difficulty: {
    easy: number;
    medium: number;
    hard: number;
  };
}

export interface DashboardBadge {
  id: string;
  name: string;
  description: string;
  badge_type: 'streak' | 'accuracy' | 'completion' | 'milestone';
  icon_url: string | null;
  earned_at?: string | null;
  progress?: number | null; // Progress percentage for unearned badges (0-100)
}

export interface BadgesData {
  total_earned: number;
  total_available: number;
  earned_badges: DashboardBadge[];
  available_badges: DashboardBadge[];
}

export interface RecentQuiz {
  id: string;
  quiz_type: 'daily' | 'regular';
  difficulty: 'easy' | 'medium' | 'hard';
  score: number;
  accuracy: number;
  completed_at: string;
}

export interface AIRecommendations {
  recommended_difficulty: 'easy' | 'medium' | 'hard';
  weak_areas: string[];
  strong_areas: string[];
  specific_recommendations: string | null;
}

export interface DashboardData {
  user: DashboardUser;
  stats: DashboardStats;
  badges: BadgesData;
  recent_quizzes: RecentQuiz[];
  recommendations: AIRecommendations | null;
}

/**
 * Badge type mapping for UI components
 */
export type BadgeComponentType = 'star' | 'trophy' | 'streak' | 'book' | 'lightbulb' | 'crown';

/**
 * Maps backend badge_type to frontend component type
 */
export const mapBadgeTypeToComponent = (badgeType: string): BadgeComponentType => {
  const mapping: Record<string, BadgeComponentType> = {
    'streak': 'streak',
    'accuracy': 'trophy',
    'completion': 'star',
    'milestone': 'crown',
  };
  
  return mapping[badgeType] || 'star';
};

/**
 * Helper function to format study time
 */
export const formatStudyTime = (seconds: number): string => {
  if (seconds < 60) {
    return `${seconds}s`;
  }
  
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) {
    return `${minutes}m`;
  }
  
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  return remainingMinutes > 0 ? `${hours}h ${remainingMinutes}m` : `${hours}h`;
};

/**
 * Helper function to get difficulty color classes
 */
export const getDifficultyColor = (difficulty: 'easy' | 'medium' | 'hard'): string => {
  const colors = {
    'easy': 'text-green-400 bg-green-500/20',
    'medium': 'text-yellow-400 bg-yellow-500/20',
    'hard': 'text-red-400 bg-red-500/20',
  };
  
  return colors[difficulty];
};
