/**
 * Custom React hook for fetching and managing progress page data
 * 
 * Uses React Query for data fetching, caching, and automatic refetching
 */

import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@clerk/clerk-react';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1';

/**
 * Progress data structure from dashboard endpoint
 * We reuse the dashboard endpoint for progress data
 */
export interface ProgressData {
  user: {
    total_points: number;
    current_streak: number;
    longest_streak: number;
  };
  stats: {
    total_quizzes: number;
    average_accuracy: number;
    total_correct_answers: number;
    current_level: number;
    accuracy_by_difficulty: {
      easy: number;
      medium: number;
      hard: number;
    };
  };
  badges: {
    total_earned: number;
    total_available: number;
    earned_badges: Array<{
      id: string;
      name: string;
      description: string;
      badge_type: string;
      earned_at: string;
    }>;
    available_badges: Array<{
      id: string;
      name: string;
      description: string;
      badge_type: string;
      progress?: number;
    }>;
  };
  recent_quizzes: Array<{
    id: string;
    quiz_type: string;
    difficulty: string;
    score: number;
    accuracy: number;
    completed_at: string;
  }>;
}

/**
 * Fetch progress data from the backend API
 */
const fetchProgressData = async (token: string): Promise<ProgressData> => {
  const response = await fetch(`${API_BASE_URL}/users/me/dashboard`, {
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
  });

  if (!response.ok) {
    if (response.status === 401) {
      throw new Error('Authentication failed. Please sign in again.');
    }
    if (response.status === 404) {
      throw new Error('User profile not found. Please create your profile first.');
    }
    throw new Error(`Failed to fetch progress data: ${response.statusText}`);
  }

  return response.json();
};

/**
 * Custom hook to fetch and manage progress data
 * 
 * Features:
 * - Automatic data fetching with React Query
 * - Caching with 5-minute stale time
 * - Automatic refetch on window focus
 * - Loading and error states
 * - Manual refetch capability
 * 
 * @returns Object containing data, loading state, error, and refetch function
 */
export const useProgressData = () => {
  const { getToken } = useAuth();
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ['progress'],
    queryFn: async () => {
      const token = await getToken();
      if (!token) {
        throw new Error('No authentication token available');
      }
      return fetchProgressData(token);
    },
    staleTime: 1000 * 60 * 5, // 5 minutes
    refetchOnWindowFocus: true,
    retry: 2,
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
  });

  /**
   * Invalidate and refetch progress data
   * Call this after actions that update user data
   */
  const refetch = () => {
    queryClient.invalidateQueries({ queryKey: ['progress'] });
  };

  return {
    data: query.data,
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error as Error | null,
    refetch,
  };
};
