import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { LessonCard } from "@/components/LessonCard";
import { BadgeComponent } from "@/components/Badge";
import { ProgressBar } from "@/components/ProgressBar";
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

          {/* Badges - Using Real Data */}
          <Card className="p-6 space-y-4 bg-white/5 backdrop-blur-md border border-white/10">
            <h2 className="text-2xl font-bold text-white">
              Your Achievements ({dashboardData.badges.total_earned}/{dashboardData.badges.total_available})
            </h2>
            <div className="grid grid-cols-3 md:grid-cols-6 gap-4 place-items-center">
              {/* Earned badges */}
              {dashboardData.badges.earned_badges.slice(0, 3).map((badge) => (
                <BadgeComponent
                  key={badge.id}
                  type={mapBadgeTypeToComponent(badge.badge_type)}
                  earned={true}
                  size="lg"
                />
              ))}
              {/* Available (unearned) badges */}
              {dashboardData.badges.available_badges.slice(0, 3).map((badge) => (
                <BadgeComponent
                  key={badge.id}
                  type={mapBadgeTypeToComponent(badge.badge_type)}
                  earned={false}
                  size="lg"
                />
              ))}
            </div>
          </Card>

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
        </main>
      </div>
    </div>
  );
}
