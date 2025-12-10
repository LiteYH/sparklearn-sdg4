import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { LessonCard } from "@/components/LessonCard";
import { BadgeComponent } from "@/components/Badge";
import { ProgressBar } from "@/components/ProgressBar";
import DailyQuestion from "@/components/DailyQuestion";
import { Leaderboard } from "@/components/Leaderboard";
import Galaxy from "@/components/Galaxy";
import BubbleMenu from "@/components/BubbleMenu";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { UserButton } from "@clerk/clerk-react";
import { BookOpen, Trophy, Flame, MessageCircle, BarChart3, GraduationCap } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import { useDashboardData } from "@/hooks/useDashboardData";
import { DashboardSkeleton } from "@/components/DashboardSkeleton";
import { DashboardError } from "@/components/DashboardError";
import { mapBadgeTypeToComponent } from "@/types/dashboard";

export default function Dashboard() {
  const navigate = useNavigate();
  const { lang } = useParams<{ lang?: "en" | "ms" | "zh" }>();
  const [showBubbleMenu, setShowBubbleMenu] = useState(false);
  
  // Fetch real dashboard data from API
  const { data: dashboardData, isLoading, isError, error, refetch } = useDashboardData();
  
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
  if (isError || !dashboardData) {
    return <DashboardError message={error?.message || "Failed to load dashboard data"} onRetry={refetch} />;
  }

  // Show error state if data fetching failed
  if (isError || !dashboardData) {
    return <DashboardError message={error?.message || "Failed to load dashboard data"} onRetry={refetch} />;
  }

  // Lessons remain hardcoded for now (Phase 3 enhancement)
  const lessons = [
    {
      id: 1,
      title: "Introduction to Mathematics",
      description: "Learn the basics of algebra and number systems",
      progress: 60,
      duration: "45 min",
      difficulty: "beginner" as const,
      recommended: true,
    },
    {
      id: 2,
      title: "English Grammar Basics",
      description: "Master sentence structure and parts of speech",
      progress: 30,
      duration: "30 min",
      difficulty: "beginner" as const,
    },
    {
      id: 3,
      title: "Science: The Water Cycle",
      description: "Explore how water moves through the environment",
      progress: 0,
      duration: "40 min",
      difficulty: "intermediate" as const,
    },
    {
      id: 4,
      title: "Geometry Fundamentals",
      description: "Understand shapes, angles, and spatial reasoning",
      progress: 60,
      duration: "50 min",
      difficulty: "beginner" as const,
    },
    {
      id: 5,
      title: "Introduction to Statistics",
      description: "Learn data analysis, probability, and statistical concepts",
      progress: 30,
      duration: "55 min",
      difficulty: "intermediate" as const,
    },
    {
      id: 6,
      title: "Calculus Basics",
      description: "Master derivatives, integrals, and limits",
      progress: 0,
      duration: "60 min",
      difficulty: "advanced" as const,
    },
  ];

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
              <div className="flex items-center gap-2">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
                  <BookOpen size={20} className="text-white" />
                </div>
                <h1 className="text-xl font-bold text-white">Learn4All</h1>
              </div>
              <div className="flex items-center gap-4">
                <Button 
                  variant="ghost" 
                  size="icon" 
                  onClick={() => navigate(lang ? `/${lang}/chat` : "/chat")}
                  className="hover:bg-white/10 text-white"
                >
                  <MessageCircle size={20} />
                </Button>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  onClick={() => navigate(lang ? `/${lang}/progress` : "/progress")}
                  className="hover:bg-white/10 text-white"
                >
                  <BarChart3 size={20} />
                </Button>
                <LanguageSwitcher />
                <UserButton 
                  appearance={{
                    elements: {
                      avatarBox: "w-10 h-10"
                    }
                  }}
                />
              </div>
            </div>
          </div>
        </header>

        <main className="container mx-auto px-4 py-8 space-y-8">
          {/* Stats Overview - Using Real Data */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card className="p-6 bg-gradient-to-br from-purple-900/40 to-pink-900/40 backdrop-blur-md border border-purple-500/30 text-white hover:scale-105 transition-transform">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm opacity-90 mb-1">Total Points</p>
                  <p className="text-3xl font-bold">{dashboardData.user.total_points}</p>
                </div>
                <Trophy size={40} className="opacity-80" />
              </div>
            </Card>
            
            <Card className="p-6 bg-gradient-to-br from-orange-900/40 to-red-900/40 backdrop-blur-md border border-orange-500/30 text-white hover:scale-105 transition-transform">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm opacity-90 mb-1">Day Streak</p>
                  <p className="text-3xl font-bold">{dashboardData.user.current_streak} days</p>
                </div>
                <Flame size={40} className="opacity-80" />
              </div>
            </Card>

            <Card className="p-6 bg-gradient-to-br from-green-900/40 to-emerald-900/40 backdrop-blur-md border border-green-500/30 text-white hover:scale-105 transition-transform">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm opacity-90 mb-1">Quizzes Completed</p>
                  <p className="text-3xl font-bold">{dashboardData.stats.total_quizzes}</p>
                </div>
                <BookOpen size={40} className="opacity-80" />
              </div>
            </Card>
          </div>

          {/* Tabs for different sections */}
          <Tabs defaultValue="overview" className="w-full">
            <TabsList className="grid w-full grid-cols-3 lg:w-auto lg:inline-grid bg-white/10 backdrop-blur-md">
              <TabsTrigger value="overview" className="data-[state=active]:bg-purple-600">
                Overview
              </TabsTrigger>
              <TabsTrigger value="leaderboard" className="data-[state=active]:bg-purple-600">
                Leaderboard
              </TabsTrigger>
              <TabsTrigger value="achievements" className="data-[state=active]:bg-purple-600">
                Achievements
              </TabsTrigger>
            </TabsList>

            {/* Overview Tab */}
            <TabsContent value="overview" className="space-y-8 mt-6">

          {/* Overall Progress - Using Real Data */}
          <Card className="p-6 space-y-4 bg-white/5 backdrop-blur-md border border-white/10">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold text-white">Your Learning Journey</h2>
              <span className="text-sm text-gray-300">Level {dashboardData.stats.current_level}</span>
            </div>
            <ProgressBar 
              value={dashboardData.user.total_points} 
              max={dashboardData.stats.current_level * 100} 
              variant="primary" 
            />
            <p className="text-sm text-gray-300 text-center">
              {dashboardData.stats.points_to_next_level} more points to reach Level {dashboardData.stats.current_level + 1}!
            </p>
          </Card>

          {/* Daily Math Challenge - AI Generated Question */}
          <DailyQuestion />

          {/* Lessons - Still hardcoded (Phase 3 enhancement) */}
          <div className="space-y-4 relative">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold text-white">Continue Learning</h2>
            </div>
            
            {!showBubbleMenu ? (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {lessons.slice(0, 3).map((lesson) => (
                    <LessonCard
                      key={lesson.id}
                      {...lesson}
                      onClick={() => navigate(lang ? `/${lang}/lesson/${lesson.id}` : `/lesson/${lesson.id}`)}
                    />
                  ))}
                </div>

                {/* View All Courses Button */}
                <div className="flex justify-center pt-4">
                  <Button 
                    onClick={() => setShowBubbleMenu(true)}
                    className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-semibold px-8 py-6 text-lg"
                    size="lg"
                  >
                    <GraduationCap size={20} className="mr-2" />
                    View All Courses
                  </Button>
                </div>
              </>
            ) : (
              <>
                {/* Bubble Menu Inline */}
                <div className="relative w-full" style={{ minHeight: '800px' }}>
                  <BubbleMenu
                    menuAriaLabel="View courses menu"
                    menuBg="transparent"
                    menuContentColor="#ffffff"
                    useFixedPosition={false}
                    startOpen={true}
                    hideControls={true}
                    items={lessons.map((lesson, idx) => ({
                      label: lesson.title,
                      ariaLabel: lesson.title,
                      description: lesson.description,
                      duration: lesson.duration,
                      difficulty: lesson.difficulty,
                      progress: lesson.progress,
                      recommended: lesson.recommended,
                      rotation: idx % 2 === 0 ? -2 : 2,
                      hoverStyles: {
                        bgColor: '#374151',
                        textColor: '#ffffff'
                      },
                      onClick: () => navigate(lang ? `/${lang}/lesson/${lesson.id}` : `/lesson/${lesson.id}`)
                    }))}
                    animationEase="back.out(1.7)"
                    animationDuration={0.6}
                    staggerDelay={0.15}
                  />
                </div>

                {/* Hide Courses Button */}
                <div className="flex justify-center pt-4">
                  <Button 
                    onClick={() => setShowBubbleMenu(false)}
                    className="bg-gradient-to-r from-gray-600 to-gray-700 hover:from-gray-700 hover:to-gray-800 text-white font-semibold px-8 py-6 text-lg"
                    size="lg"
                  >
                    Hide Courses
                  </Button>
                </div>
              </>
            )}
          </div>

          {/* Quick Actions */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card 
              className="p-6 bg-white/5 backdrop-blur-md border border-white/10 hover:bg-white/10 hover:border-white/20 transition-all cursor-pointer" 
              onClick={() => navigate(lang ? `/${lang}/chat` : "/chat")}
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-purple-500/20 flex items-center justify-center">
                  <MessageCircle size={24} className="text-purple-400" />
                </div>
                <div>
                  <h3 className="font-semibold text-white">Chat with AI Tutor</h3>
                  <p className="text-sm text-gray-300">Get help with any question</p>
                </div>
              </div>
            </Card>

            <Card 
              className="p-6 bg-white/5 backdrop-blur-md border border-white/10 hover:bg-white/10 hover:border-white/20 transition-all cursor-pointer" 
              onClick={() => navigate(lang ? `/${lang}/progress` : "/progress")}
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-green-500/20 flex items-center justify-center">
                  <BarChart3 size={24} className="text-green-400" />
                </div>
                <div>
                  <h3 className="font-semibold text-white">View Progress</h3>
                  <p className="text-sm text-gray-300">Track your learning journey</p>
                </div>
              </div>
            </Card>
          </div>
            </TabsContent>

            {/* Leaderboard Tab */}
            <TabsContent value="leaderboard" className="mt-6">
              <Leaderboard limit={100} />
            </TabsContent>

            {/* Achievements Tab */}
            <TabsContent value="achievements" className="space-y-6 mt-6">
              <Card className="p-6 space-y-6 bg-white/5 backdrop-blur-md border border-white/10">
                <div className="flex items-center justify-between">
                  <h2 className="text-2xl font-bold text-white">
                    Your Achievements
                  </h2>
                  <span className="text-sm text-gray-300 bg-white/10 px-3 py-1 rounded-full">
                    {dashboardData.badges.total_earned}/{dashboardData.badges.total_available} Earned
                  </span>
                </div>
                
                {/* Earned Badges Section */}
                {dashboardData.badges.earned_badges.length > 0 && (
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold text-purple-400">Earned Badges</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {dashboardData.badges.earned_badges.map((badge) => (
                        <div
                          key={badge.id}
                          className="flex items-center gap-4 p-4 rounded-lg bg-gradient-to-br from-purple-900/40 to-pink-900/40 backdrop-blur-md border border-purple-500/30"
                        >
                          <BadgeComponent
                            type={mapBadgeTypeToComponent(badge.badge_type)}
                            earned={true}
                            size="md"
                          />
                          <div className="flex-1 min-w-0">
                            <h4 className="font-semibold text-white truncate">{badge.name}</h4>
                            <p className="text-xs text-gray-300 line-clamp-2">{badge.description}</p>
                            {badge.earned_at && (
                              <p className="text-xs text-purple-400 mt-1">
                                Earned {new Date(badge.earned_at).toLocaleDateString()}
                              </p>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                
                {/* Available Badges Section */}
                {dashboardData.badges.available_badges.length > 0 && (
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold text-gray-400">Available Badges</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {dashboardData.badges.available_badges.map((badge) => (
                        <div
                          key={badge.id}
                          className="flex items-center gap-4 p-4 rounded-lg bg-gray-900/40 backdrop-blur-md border border-gray-700/50"
                        >
                          <BadgeComponent
                            type={mapBadgeTypeToComponent(badge.badge_type)}
                            earned={false}
                            size="md"
                          />
                          <div className="flex-1 min-w-0">
                            <h4 className="font-semibold text-white truncate">{badge.name}</h4>
                            <p className="text-xs text-gray-400 line-clamp-2">{badge.description}</p>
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
            </TabsContent>
          </Tabs>
        </main>
      </div>
    </div>
  );
}
