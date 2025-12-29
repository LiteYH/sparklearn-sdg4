import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { BadgeComponent } from "@/components/Badge";
import { ProgressBar } from "@/components/ProgressBar";
import { UserButton } from "@clerk/clerk-react";
import { ArrowLeft, TrendingUp, Calendar, Award, Target } from "lucide-react";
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
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 text-gray-900 relative overflow-hidden">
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
    <div className="min-h-screen bg-yellow-50">
      {/* Content */}
      <div className="relative">
        {/* Header - Neo Brutalism */}
        <header className="border-b-2 sm:border-b-4 border-black bg-white sticky top-0 z-20 neo-shadow-lg">
          <div className="container mx-auto px-4 py-3 sm:py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 sm:gap-4">
                <Button 
                  size="icon" 
                  onClick={() => navigate("/dashboard")}
                  className="w-9 h-9 sm:w-10 sm:h-10 bg-cyan-400 hover:bg-cyan-300 text-black border-2 sm:border-4 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[2px] hover:translate-y-[2px] transition-all"
                >
                  <ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5" />
                </Button>
                <h1 className="text-base sm:text-xl md:text-2xl font-black text-black uppercase">Your Progress</h1>
              </div>
              <UserButton 
                appearance={{
                  elements: {
                    avatarBox: "w-8 h-8 sm:w-10 sm:h-10 border-2 sm:border-4 border-black neo-shadow"
                  }
                }}
              />
            </div>
          </div>
        </header>

        <main className="container mx-auto px-4 py-4 sm:py-6 md:py-8 space-y-4 sm:space-y-6 md:space-y-8">
          {/* Overall Stats - Neo Brutalism */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 sm:gap-4 md:gap-6">
            <Card className="p-3 sm:p-4 md:p-6 bg-purple-400 neo-border text-black neo-shadow hover:shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] hover:translate-y-[-2px] transition-all transform -rotate-1">
              <div className="flex items-center gap-2 sm:gap-3 mb-2">
                <div className="w-8 h-8 sm:w-10 sm:h-10 md:w-12 md:h-12 bg-black flex items-center justify-center border-2 border-black">
                  <TrendingUp className="w-4 h-4 sm:w-5 sm:h-5 md:w-6 md:h-6 text-purple-400" />
                </div>
                <div>
                  <p className="text-xs sm:text-sm font-bold uppercase">Total Points</p>
                  <p className="text-xl sm:text-2xl md:text-3xl font-black">{progressData.user.total_points}</p>
                </div>
              </div>
            </Card>

            <Card className="p-3 sm:p-4 md:p-6 bg-orange-400 neo-border text-black neo-shadow hover:shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] hover:translate-y-[-2px] transition-all transform rotate-1">
              <div className="flex items-center gap-2 sm:gap-3 mb-2">
                <div className="w-8 h-8 sm:w-10 sm:h-10 md:w-12 md:h-12 bg-black flex items-center justify-center border-2 border-black">
                  <Calendar className="w-4 h-4 sm:w-5 sm:h-5 md:w-6 md:h-6 text-orange-400" />
                </div>
                <div>
                  <p className="text-xs sm:text-sm font-bold uppercase">Streak</p>
                  <p className="text-xl sm:text-2xl md:text-3xl font-black">{progressData.user.current_streak} days</p>
                </div>
              </div>
            </Card>

            <Card className="p-3 sm:p-4 md:p-6 bg-green-400 neo-border text-black neo-shadow hover:shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] hover:translate-y-[-2px] transition-all transform -rotate-1">
              <div className="flex items-center gap-2 sm:gap-3 mb-2">
                <div className="w-8 h-8 sm:w-10 sm:h-10 md:w-12 md:h-12 bg-black flex items-center justify-center border-2 border-black">
                  <Award className="w-4 h-4 sm:w-5 sm:h-5 md:w-6 md:h-6 text-green-400" />
                </div>
                <div>
                  <p className="text-xs sm:text-sm font-bold uppercase">Achievements</p>
                  <p className="text-xl sm:text-2xl md:text-3xl font-black">{progressData.badges.total_earned} / {progressData.badges.total_available}</p>
                </div>
              </div>
            </Card>

            <Card className="p-3 sm:p-4 md:p-6 bg-blue-400 neo-border text-black neo-shadow hover:shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] hover:translate-y-[-2px] transition-all transform rotate-1">
              <div className="flex items-center gap-2 sm:gap-3 mb-2">
                <div className="w-8 h-8 sm:w-10 sm:h-10 md:w-12 md:h-12 bg-black flex items-center justify-center border-2 border-black">
                  <Target className="w-4 h-4 sm:w-5 sm:h-5 md:w-6 md:h-6 text-blue-400" />
                </div>
                <div>
                  <p className="text-xs sm:text-sm font-bold uppercase">Accuracy</p>
                  <p className="text-xl sm:text-2xl md:text-3xl font-black">{progressData.stats.average_accuracy.toFixed(1)}%</p>
                </div>
              </div>
            </Card>
          </div>

          {/* Weekly Activity - Neo Brutalism */}
          <Card className="p-3 sm:p-4 md:p-6 space-y-3 sm:space-y-4 bg-cyan-300 neo-border neo-shadow-lg transform rotate-1">
            <h2 className="text-xl sm:text-2xl md:text-3xl font-black text-black uppercase">Weekly Activity</h2>
            <div className="flex items-end justify-between gap-1 sm:gap-2 h-32 sm:h-40 md:h-48">
              {weeklyProgress.map((day, index) => (
                <div key={index} className="flex-1 flex flex-col items-center gap-1 sm:gap-2">
                  <div className="flex-1 w-full flex items-end">
                    {day.completed > 0 ? (
                      <div
                        className="w-full bg-yellow-400 border-2 sm:border-4 border-black transition-all duration-500 neo-shadow"
                        style={{
                          height: `${Math.max((day.completed / maxLessons) * 100, 20)}%`,
                        }}
                      />
                    ) : (
                      <div className="w-full h-0" />
                    )}
                  </div>
                  <div className="text-center">
                    <p className="text-sm sm:text-base md:text-lg font-black text-black">{day.completed}</p>
                    <p className="text-[10px] sm:text-xs text-black font-bold uppercase">{day.day}</p>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {/* Performance by Difficulty - Neo Brutalism */}
          <Card className="p-3 sm:p-4 md:p-6 space-y-3 sm:space-y-4 md:space-y-6 bg-indigo-300 neo-border neo-shadow-lg transform -rotate-1">
            <h2 className="text-xl sm:text-2xl md:text-3xl font-black text-black uppercase">Performance by Difficulty</h2>
            <div className="space-y-3 sm:space-y-4">
              {['easy', 'medium', 'hard'].map((difficulty) => {
                const accuracy = progressData.stats.accuracy_by_difficulty[difficulty as keyof typeof progressData.stats.accuracy_by_difficulty];
                const colors = difficulty === 'easy' 
                  ? { from: 'from-green-400', to: 'to-emerald-500' } 
                  : difficulty === 'medium' 
                  ? { from: 'from-yellow-400', to: 'to-orange-500' } 
                  : { from: 'from-red-400', to: 'to-pink-500' };
                return (
                  <div key={difficulty} className="space-y-1 sm:space-y-2">
                    <div className="flex items-center justify-between">
                      <h3 className="font-black text-black uppercase text-sm sm:text-base md:text-lg">{difficulty}</h3>
                      <span className="text-xs sm:text-sm text-black font-black">
                        {accuracy.toFixed(1)}% Accuracy
                      </span>
                    </div>
                    <div className="w-full bg-white border-2 sm:border-4 border-black h-4 sm:h-5 md:h-6">
                      <div
                        className={difficulty === 'easy' ? 'bg-green-400' : difficulty === 'medium' ? 'bg-yellow-400' : 'bg-red-400'}
                        style={{ width: `${accuracy}%`, height: '100%', borderRight: accuracy < 100 ? '2px solid black' : 'none', transition: 'width 500ms' }}
                        className={`${difficulty === 'easy' ? 'bg-green-400' : difficulty === 'medium' ? 'bg-yellow-400' : 'bg-red-400'} sm:border-r-4`}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>

          {/* Achievements - Neo Brutalism */}
          <Card className="p-3 sm:p-4 md:p-6 space-y-3 sm:space-y-4 md:space-y-6 bg-pink-300 neo-border neo-shadow-lg transform rotate-1">
            <h2 className="text-xl sm:text-2xl md:text-3xl font-black text-black uppercase">All Achievements</h2>
            
            {/* Earned Badges */}
            {progressData.badges.earned_badges.length > 0 && (
              <div className="space-y-3 sm:space-y-4">
                <h3 className="text-base sm:text-lg md:text-xl font-black text-black uppercase">Earned Badges ({progressData.badges.earned_badges.length})</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
                  {progressData.badges.earned_badges.map((badge) => (
                    <div
                      key={badge.id}
                      className="flex items-center gap-3 sm:gap-4 p-3 sm:p-4 bg-green-400 neo-border neo-shadow hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] hover:translate-y-[-2px] transition-all"
                    >
                      <BadgeComponent
                        type={mapBadgeTypeToComponent(badge.badge_type)}
                        earned={true}
                        size="lg"
                      />
                      <div className="flex-1 min-w-0">
                        <h4 className="font-bold text-black text-sm sm:text-base">{badge.name}</h4>
                        <p className="text-xs text-black font-medium mt-1">{badge.description}</p>
                        <p className="text-xs text-black mt-2 font-black">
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
              <div className="space-y-3 sm:space-y-4">
                <h3 className="text-base sm:text-lg md:text-xl font-black text-black uppercase">Available Badges ({progressData.badges.available_badges.length})</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
                  {progressData.badges.available_badges.map((badge) => (
                    <div
                      key={badge.id}
                      className="flex items-center gap-3 sm:gap-4 p-3 sm:p-4 bg-white neo-border neo-shadow hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] hover:translate-y-[-2px] transition-all"
                    >
                      <BadgeComponent
                        type={mapBadgeTypeToComponent(badge.badge_type)}
                        earned={false}
                        size="lg"
                      />
                      <div className="flex-1 min-w-0">
                        <h4 className="font-semibold text-gray-900 text-sm sm:text-base">{badge.name}</h4>
                        <p className="text-xs text-gray-700 mt-1">{badge.description}</p>
                        {badge.progress !== undefined && badge.progress !== null && (
                          <div className="mt-2">
                            <div className="flex items-center justify-between text-xs text-black mb-1 font-bold">
                              <span>Progress</span>
                              <span>{Math.round(badge.progress)}%</span>
                            </div>
                            <div className="w-full bg-gray-300 border-2 border-black h-3">
                              <div
                                className="bg-blue-500 h-full border-r-2 border-black transition-all duration-500"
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

          {/* Recent Quizzes - Neo Brutalism */}
          {progressData.recent_quizzes.length > 0 && (
            <Card className="p-3 sm:p-4 md:p-6 space-y-3 sm:space-y-4 md:space-y-6 bg-orange-300 neo-border neo-shadow-lg transform -rotate-1">
              <h2 className="text-xl sm:text-2xl md:text-3xl font-black text-black uppercase">Recent Quizzes</h2>
              <div className="space-y-3 sm:space-y-4">
                {progressData.recent_quizzes.map((quiz) => (
                  <div
                    key={quiz.id}
                    className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 p-3 sm:p-4 bg-white neo-border neo-shadow"
                  >
                    <div className="flex-1">
                      <div className="flex items-center flex-wrap gap-2 sm:gap-3">
                        <span className={`px-2 sm:px-3 py-1 text-xs font-black uppercase border-2 border-black ${
                          quiz.difficulty === 'easy' ? 'bg-green-400 text-black' :
                          quiz.difficulty === 'medium' ? 'bg-yellow-400 text-black' :
                          'bg-red-400 text-black'
                        }`}>
                          {quiz.difficulty}
                        </span>
                        <span className={`px-2 sm:px-3 py-1 text-xs font-black uppercase border-2 border-black ${
                          quiz.quiz_type === 'daily' ? 'bg-blue-400 text-black' : 'bg-purple-400 text-black'
                        }`}>
                          {quiz.quiz_type}
                        </span>
                      </div>
                      <p className="text-xs text-black mt-2 font-bold">
                        {new Date(quiz.completed_at).toLocaleString()}
                      </p>
                    </div>
                    <div className="text-left sm:text-right">
                      <p className="text-xl sm:text-2xl font-black text-black">{quiz.accuracy.toFixed(1)}%</p>
                      <p className="text-xs text-black font-bold">{quiz.score} points</p>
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
