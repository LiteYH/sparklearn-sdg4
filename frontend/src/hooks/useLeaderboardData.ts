import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@clerk/clerk-react";

interface BadgeInfo {
  id: string;
  name: string;
  badge_type: string;
  icon_url?: string;
}

interface LeaderboardEntry {
  rank: number;
  user_id: string;
  username: string;
  total_points: number;
  current_streak: number;
  total_quizzes: number;
  average_accuracy: number;
  badges: BadgeInfo[];
}

interface LeaderboardData {
  entries: LeaderboardEntry[];
  total_users: number;
  current_user_rank?: number;
  last_updated: string;
}

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000/api/v1";

export const useLeaderboardData = (limit: number = 50, timeframe: string = "all_time") => {
  const { getToken } = useAuth();

  return useQuery<LeaderboardData>({
    queryKey: ["leaderboard", limit, timeframe],
    queryFn: async () => {
      const token = await getToken();
      const headers: HeadersInit = {
        "Content-Type": "application/json",
      };

      if (token) {
        headers["Authorization"] = `Bearer ${token}`;
      }

      const response = await fetch(
        `${API_URL}/leaderboard?limit=${limit}&timeframe=${timeframe}`,
        { headers }
      );

      if (!response.ok) {
        throw new Error("Failed to fetch leaderboard data");
      }

      return response.json();
    },
    staleTime: 1000 * 60 * 5, // 5 minutes
    refetchOnWindowFocus: false,
  });
};
