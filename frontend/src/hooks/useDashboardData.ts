/**
 * Custom React hook for fetching and managing dashboard data
 * 
 * Uses React Query for data fetching, caching, and automatic refetching
 */

import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@clerk/clerk-react';
import { DashboardData } from '@/types/dashboard';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1';

/**
 * Fetch dashboard data from the backend API
 */
const fetchDashboardData = async (token: string): Promise<DashboardData> => {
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
    throw new Error(`Failed to fetch dashboard data: ${response.statusText}`);
  }

  return response.json();
};

/**
 * Custom hook to fetch and manage dashboard data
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
export const useDashboardData = () => {
  const { getToken } = useAuth();
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ['dashboard'],
    queryFn: async () => {
      const token = await getToken();
      if (!token) {
        throw new Error('No authentication token available');
      }
      return fetchDashboardData(token);
    },
    staleTime: 1000 * 60 * 5, // 5 minutes
    refetchOnWindowFocus: true,
    retry: 2,
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
  });

  /**
   * Invalidate and refetch dashboard data
   * Call this after actions that update user data (e.g., completing a quiz)
   */
  const refetch = () => {
    queryClient.invalidateQueries({ queryKey: ['dashboard'] });
  };

  return {
    data: query.data,
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error as Error | null,
    refetch,
  };
};

/**
 * Hook to invalidate dashboard cache from any component
 * Useful for triggering refreshes after mutations
 */
export const useInvalidateDashboard = () => {
  const queryClient = useQueryClient();

  return () => {
    queryClient.invalidateQueries({ queryKey: ['dashboard'] });
  };
};
