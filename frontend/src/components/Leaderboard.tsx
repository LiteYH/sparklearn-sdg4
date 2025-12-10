import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { BadgeComponent } from "@/components/Badge";
import { Trophy, Medal, Award, Crown, TrendingUp } from "lucide-react";
import { useLeaderboardData } from "@/hooks/useLeaderboardData";
import { useState } from "react";
import { mapBadgeTypeToComponent } from "@/types/dashboard";

interface LeaderboardProps {
  limit?: number;
}

export const Leaderboard = ({ limit = 50 }: LeaderboardProps) => {
  const [timeframe, setTimeframe] = useState<"all_time" | "this_month" | "this_week">("all_time");
  const { data: leaderboardData, isLoading, isError, refetch } = useLeaderboardData(limit, timeframe);

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1:
        return <Crown className="text-yellow-400" size={24} />;
      case 2:
        return <Trophy className="text-gray-300" size={24} />;
      case 3:
        return <Medal className="text-amber-600" size={24} />;
      default:
        return <Award className="text-gray-400" size={20} />;
    }
  };

  const getRankColor = (rank: number) => {
    switch (rank) {
      case 1:
        return "from-yellow-900/40 to-yellow-700/40 border-yellow-500/50";
      case 2:
        return "from-gray-800/40 to-gray-600/40 border-gray-400/50";
      case 3:
        return "from-amber-900/40 to-amber-700/40 border-amber-600/50";
      default:
        return "from-purple-900/20 to-pink-900/20 border-purple-500/20";
    }
  };

  if (isLoading) {
    return (
      <Card className="p-6 bg-cyan-300 border-4 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
        <div className="space-y-4">
          <div className="h-8 bg-black/20 animate-pulse"></div>
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-20 bg-black/20 animate-pulse border-2 border-black"></div>
          ))}
        </div>
      </Card>
    );
  }

  if (isError || !leaderboardData) {
    return (
      <Card className="p-6 bg-red-300 border-4 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
        <div className="text-center space-y-4">
          <p className="text-black font-black text-lg uppercase">Failed to load leaderboard</p>
          <Button onClick={() => refetch()} className="bg-black text-white border-4 border-black font-black uppercase hover:bg-gray-800 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
            Retry
          </Button>
        </div>
      </Card>
    );
  }

  return (
    <Card className="p-6 space-y-6 bg-pink-300 border-4 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-yellow-400 border-4 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
            <Trophy className="text-black" size={32} />
          </div>
          <div>
            <h2 className="text-3xl font-black text-black uppercase">Leaderboard</h2>
            <p className="text-sm text-black font-bold">
              {leaderboardData.total_users} total learners
            </p>
          </div>
        </div>
        
        {/* Timeframe Filter */}
        <div className="flex gap-2">
          <Button
            onClick={() => setTimeframe("all_time")}
            size="sm"
            className={timeframe === "all_time" ? "bg-black text-white border-4 border-black font-black uppercase shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]" : "bg-white text-black border-4 border-black font-black uppercase shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] hover:bg-gray-200"}
          >
            All Time
          </Button>
          <Button
            onClick={() => setTimeframe("this_month")}
            size="sm"
            className={timeframe === "this_month" ? "bg-black text-white border-4 border-black font-black uppercase shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]" : "bg-white text-black border-4 border-black font-black uppercase shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] hover:bg-gray-200"}
          >
            This Month
          </Button>
          <Button
            onClick={() => setTimeframe("this_week")}
            size="sm"
            className={timeframe === "this_week" ? "bg-black text-white border-4 border-black font-black uppercase shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]" : "bg-white text-black border-4 border-black font-black uppercase shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] hover:bg-gray-200"}
          >
            This Week
          </Button>
        </div>
      </div>

      {/* Current User Rank */}
      {leaderboardData.current_user_rank && (
        <Card className="p-4 bg-blue-400 border-4 border-black shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] transform -rotate-1">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <TrendingUp className="text-black" size={28} />
              <div>
                <p className="text-sm text-black font-bold uppercase">Your Rank</p>
                <p className="text-3xl font-black text-black">#{leaderboardData.current_user_rank}</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-sm text-black font-bold uppercase">Top</p>
              <p className="text-2xl font-black text-black">
                {Math.round(((leaderboardData.total_users - leaderboardData.current_user_rank) / leaderboardData.total_users) * 100)}%
              </p>
            </div>
          </div>
        </Card>
      )}

      {/* Leaderboard Entries */}
      <div className="space-y-3">
        {leaderboardData.entries.map((entry) => (
          <Card
            key={entry.user_id}
            className={`p-4 border-4 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] hover:translate-y-[-2px] transition-all ${
              entry.rank === 1 ? "bg-yellow-300" :
              entry.rank === 2 ? "bg-gray-300" :
              entry.rank === 3 ? "bg-orange-300" :
              "bg-white"
            }`}
          >
            <div className="flex items-center gap-4">
              {/* Rank */}
              <div className="flex items-center justify-center w-12">
                {entry.rank <= 3 ? (
                  getRankIcon(entry.rank)
                ) : (
                  <span className="text-xl font-bold text-gray-400">#{entry.rank}</span>
                )}
              </div>

              {/* User Info */}
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-white text-lg truncate">{entry.username}</h3>
                <div className="flex items-center gap-4 text-sm text-gray-300 mt-1">
                  <div className="flex items-center gap-1">
                    <Trophy size={14} />
                    <span>{entry.total_points} pts</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <TrendingUp size={14} />
                    <span>{entry.current_streak} day streak</span>
                  </div>
                  <div>
                    <span>{entry.total_quizzes} quizzes</span>
                  </div>
                  <div>
                    <span>{entry.average_accuracy.toFixed(1)}% accuracy</span>
                  </div>
                </div>
              </div>

              {/* Badges */}
              <div className="flex items-center gap-2">
                {entry.badges.slice(0, 3).map((badge) => (
                  <div key={badge.id} className="relative group">
                    <BadgeComponent
                      type={mapBadgeTypeToComponent(badge.badge_type)}
                      earned={true}
                      size="sm"
                    />
                    <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 bg-black/90 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
                      {badge.name}
                    </div>
                  </div>
                ))}
                {entry.badges.length > 3 && (
                  <div className="text-xs text-gray-400 bg-white/10 px-2 py-1 rounded">
                    +{entry.badges.length - 3}
                  </div>
                )}
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Footer */}
      {leaderboardData.entries.length === 0 && (
        <div className="text-center py-8">
          <p className="text-gray-400">No leaderboard entries yet.</p>
          <p className="text-sm text-gray-500 mt-2">Complete a quiz to appear on the leaderboard!</p>
        </div>
      )}
    </Card>
  );
};
