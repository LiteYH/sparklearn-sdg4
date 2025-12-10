import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { BadgeComponent } from "@/components/Badge";
import { ProgressBar } from "@/components/ProgressBar";
import { UserButton } from "@clerk/clerk-react";
import { ArrowLeft, TrendingUp, Calendar, Award, Target } from "lucide-react";
import Galaxy from "@/components/Galaxy";
import { useProgressData } from "@/hooks/useProgressData";
import { DashboardSkeleton } from "@/components/DashboardSkeleton";
import { DashboardError } from "@/components/DashboardError";
import { mapBadgeTypeToComponent } from "@/types/dashboard";

export default function Progress() {
  const navigate = useNavigate();
  
  // Fetch real progress data from API
  const { data: progressData, isLoading, isError, error, refetch } = useProgressData();
  
  // Show loading skeleton while fetching data
  if (isLoading) {
    return (
      <div className="min-h-screen bg-black text-white relative overflow-hidden">
        <div className="fixed inset-0 z-0">
          <Galaxy 
            mouseRepulsion={true}
            mouseInteraction={true}
            density={1.2}
            glowIntensity={0.5}
            saturation={0.0}
            hueShift={240}
            transparent={false}
          />
        </div>
        <div className="relative z-10">
          <DashboardSkeleton />
        </div>
      </div>
    );
  }
  
  // Show error state if data fetching failed
  if (isError || !progressData) {
    return <DashboardError message={error?.message || "Failed to load progress data"} onRetry={refetch} />;
  }

  // Calculate weekly activity from recent quizzes
  const getWeeklyActivity = () => {
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const today = new Date();
    const weekData = days.map((day, index) => {
      const date = new Date(today);
      date.setDate(today.getDate() - (today.getDay() - index));
      return { day, completed: 0, date: date.toISOString().split('T')[0] };
    });

    // Count quizzes per day from recent quizzes
    progressData.recent_quizzes.forEach(quiz => {
      const quizDate = new Date(quiz.completed_at).toISOString().split('T')[0];
      const dayData = weekData.find(d => d.date === quizDate);
      if (dayData) {
        dayData.completed++;
      }
    });

    return weekData;
  };

  const weeklyProgress = getWeeklyActivity();
  const maxLessons = Math.max(...weeklyProgress.map((d) => d.completed), 1);

  return (
    <div className="min-h-screen bg-black text-white relative overflow-hidden">
      {/* Galaxy Background */}
      <div className="fixed inset-0 z-0">
        <Galaxy 
          mouseRepulsion={true}
          mouseInteraction={true}
          density={1.2}
          glowIntensity={0.5}
          saturation={0.0}
          hueShift={240}
          transparent={false}
        />
      </div>

      {/* Content Overlay */}
      <div className="relative z-10">
        {/* Header */}
        <header className="border-b border-white/10 bg-black/30 backdrop-blur-md sticky top-0 z-20">
          <div className="container mx-auto px-4 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <Button 
                  variant="ghost" 
                  size="icon" 
                  onClick={() => navigate("/dashboard")}
                  className="hover:bg-white/10 text-white"
                >
                  <ArrowLeft size={20} />
                </Button>
                <h1 className="text-xl font-bold text-white">Your Progress</h1>
              </div>
              <UserButton 
                appearance={{
                  elements: {
                    avatarBox: "w-10 h-10"
                  }
                }}
              />
            </div>
          </div>
        </header>

        <main className="container mx-auto px-4 py-8 space-y-8">
          {/* Overall Stats - Using Real Data */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card className="p-6 bg-gradient-to-br from-purple-900/40 to-pink-900/40 backdrop-blur-md border border-purple-500/30 text-white">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 rounded-full bg-purple-500/20 flex items-center justify-center">
                  <TrendingUp size={20} className="text-purple-400" />
                </div>
                <div>
                  <p className="text-sm text-gray-300">Total Points</p>
                  <p className="text-2xl font-bold">{progressData.user.total_points}</p>
                </div>
              </div>
            </Card>

            <Card className="p-6 bg-gradient-to-br from-orange-900/40 to-red-900/40 backdrop-blur-md border border-orange-500/30 text-white">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 rounded-full bg-orange-500/20 flex items-center justify-center">
                  <Calendar size={20} className="text-orange-400" />
                </div>
                <div>
                  <p className="text-sm text-gray-300">Current Streak</p>
                  <p className="text-2xl font-bold">{progressData.user.current_streak} days</p>
                </div>
              </div>
            </Card>

            <Card className="p-6 bg-gradient-to-br from-green-900/40 to-emerald-900/40 backdrop-blur-md border border-green-500/30 text-white">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 rounded-full bg-green-500/20 flex items-center justify-center">
                  <Award size={20} className="text-green-400" />
                </div>
                <div>
                  <p className="text-sm text-gray-300">Achievements</p>
                  <p className="text-2xl font-bold">{progressData.badges.total_earned} / {progressData.badges.total_available}</p>
                </div>
              </div>
            </Card>

            <Card className="p-6 bg-gradient-to-br from-blue-900/40 to-indigo-900/40 backdrop-blur-md border border-blue-500/30 text-white">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 rounded-full bg-blue-500/20 flex items-center justify-center">
                  <Target size={20} className="text-blue-400" />
                </div>
                <div>
                  <p className="text-sm text-gray-300">Accuracy</p>
                  <p className="text-2xl font-bold">{progressData.stats.average_accuracy.toFixed(1)}%</p>
                </div>
              </div>
            </Card>
          </div>

          {/* Weekly Activity - Using Real Data */}
          <Card className="p-6 space-y-4 bg-white/5 backdrop-blur-md border border-white/10">
            <h2 className="text-2xl font-bold text-white">Weekly Activity</h2>
            <div className="flex items-end justify-between gap-2 h-48">
              {weeklyProgress.map((day, index) => (
                <div key={index} className="flex-1 flex flex-col items-center gap-2">
                  <div className="flex-1 w-full flex items-end">
                    <div
                      className="w-full bg-gradient-to-t from-purple-600 to-pink-600 rounded-t-lg transition-all duration-500"
                      style={{
                        height: `${(day.completed / maxLessons) * 100}%`,
                        minHeight: day.completed > 0 ? "20%" : "0%",
                      }}
                    />
                  </div>
                  <div className="text-center">
                    <p className="text-sm font-semibold text-white">{day.completed}</p>
                    <p className="text-xs text-gray-400">{day.day}</p>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {/* Performance by Difficulty - Using Real Data */}
          <Card className="p-6 space-y-6 bg-white/5 backdrop-blur-md border border-white/10">
            <h2 className="text-2xl font-bold text-white">Performance by Difficulty</h2>
            <div className="space-y-4">
              {['easy', 'medium', 'hard'].map((difficulty) => {
                const accuracy = progressData.stats.accuracy_by_difficulty[difficulty as keyof typeof progressData.stats.accuracy_by_difficulty];
                const color = difficulty === 'easy' ? 'green' : difficulty === 'medium' ? 'yellow' : 'red';
                return (
                  <div key={difficulty} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <h3 className="font-semibold text-white capitalize">{difficulty}</h3>
                      <span className="text-sm text-gray-400">
                        {accuracy.toFixed(1)}% Accuracy
                      </span>
                    </div>
                    <div className="w-full bg-gray-700 rounded-full h-3">
                      <div
                        className={`bg-gradient-to-r from-${color}-500 to-${color}-600 h-3 rounded-full transition-all duration-500`}
                        style={{ width: `${accuracy}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>

          {/* Achievements - Using Real Data */}
          <Card className="p-6 space-y-6 bg-white/5 backdrop-blur-md border border-white/10">
            <h2 className="text-2xl font-bold text-white">All Achievements</h2>
            
            {/* Earned Badges */}
            {progressData.badges.earned_badges.length > 0 && (
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-purple-400">Earned Badges ({progressData.badges.earned_badges.length})</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {progressData.badges.earned_badges.map((badge) => (
                    <div
                      key={badge.id}
                      className="flex items-center gap-4 p-4 rounded-lg bg-gradient-to-br from-purple-900/40 to-pink-900/40 backdrop-blur-md border border-purple-500/30"
                    >
                      <BadgeComponent
                        type={mapBadgeTypeToComponent(badge.badge_type)}
                        earned={true}
                        size="lg"
                      />
                      <div className="flex-1 min-w-0">
                        <h4 className="font-semibold text-white">{badge.name}</h4>
                        <p className="text-xs text-gray-300 mt-1">{badge.description}</p>
                        <p className="text-xs text-purple-400 mt-2">
                          Earned {new Date(badge.earned_at).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Available (Unearned) Badges */}
            {progressData.badges.available_badges.length > 0 && (
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-gray-400">Available Badges ({progressData.badges.available_badges.length})</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {progressData.badges.available_badges.map((badge) => (
                    <div
                      key={badge.id}
                      className="flex items-center gap-4 p-4 rounded-lg bg-gray-900/40 backdrop-blur-md border border-gray-700/50"
                    >
                      <BadgeComponent
                        type={mapBadgeTypeToComponent(badge.badge_type)}
                        earned={false}
                        size="lg"
                      />
                      <div className="flex-1 min-w-0">
                        <h4 className="font-semibold text-white">{badge.name}</h4>
                        <p className="text-xs text-gray-400 mt-1">{badge.description}</p>
                        {badge.progress !== undefined && badge.progress !== null && (
                          <div className="mt-2">
                            <div className="flex items-center justify-between text-xs text-gray-400 mb-1">
                              <span>Progress</span>
                              <span>{Math.round(badge.progress)}%</span>
                            </div>
                            <div className="w-full bg-gray-700 rounded-full h-1.5">
                              <div
                                className="bg-gradient-to-r from-purple-500 to-pink-500 h-1.5 rounded-full transition-all duration-500"
                                style={{ width: `${Math.min(badge.progress, 100)}%` }}
                              />
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </Card>

          {/* Recent Quizzes - Using Real Data */}
          {progressData.recent_quizzes.length > 0 && (
            <Card className="p-6 space-y-6 bg-white/5 backdrop-blur-md border border-white/10">
              <h2 className="text-2xl font-bold text-white">Recent Quizzes</h2>
              <div className="space-y-3">
                {progressData.recent_quizzes.map((quiz) => (
                  <div
                    key={quiz.id}
                    className="flex items-center justify-between p-4 rounded-lg bg-gray-900/40 backdrop-blur-md border border-gray-700/50"
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-3">
                        <span className={`px-2 py-1 text-xs font-semibold rounded ${
                          quiz.difficulty === 'easy' ? 'bg-green-500/20 text-green-400' :
                          quiz.difficulty === 'medium' ? 'bg-yellow-500/20 text-yellow-400' :
                          'bg-red-500/20 text-red-400'
                        }`}>
                          {quiz.difficulty.toUpperCase()}
                        </span>
                        <span className={`px-2 py-1 text-xs font-semibold rounded ${
                          quiz.quiz_type === 'daily' ? 'bg-blue-500/20 text-blue-400' : 'bg-purple-500/20 text-purple-400'
                        }`}>
                          {quiz.quiz_type.toUpperCase()}
                        </span>
                      </div>
                      <p className="text-xs text-gray-400 mt-2">
                        {new Date(quiz.completed_at).toLocaleString()}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-bold text-white">{quiz.accuracy.toFixed(1)}%</p>
                      <p className="text-xs text-gray-400">{quiz.score} points</p>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          )}
        </main>
      </div>
    </div>
  );
}
