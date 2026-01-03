import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { LessonCard } from "@/components/LessonCard";
import { BadgeComponent } from "@/components/Badge";
import { ProgressBar } from "@/components/ProgressBar";
import DailyQuestion from "@/components/DailyQuestion";
import { Leaderboard } from "@/components/Leaderboard";
import BubbleMenu from "@/components/BubbleMenu";
import { UserButton } from "@clerk/clerk-react";
import { BookOpen, Trophy, Flame, MessageCircle, BarChart3, GraduationCap, Target } from "lucide-react";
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
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 text-gray-900 relative overflow-hidden">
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

  // Lessons in all 3 languages - concatenated (EN, MS, ZH)
  const lessons = [
    // English lessons (1-4)
    {
      id: 1,
      title: "Integration",
      description: "Learn the basics of integration in calculus",
      progress: 0,
      duration: "30 min",
      difficulty: "beginner" as const,
      recommended: true,
    },
    {
      id: 2,
      title: "Indefinite Integral",
      description: "Understand the concept of indefinite integrals",
      progress: 0,
      duration: "45 min",
      difficulty: "intermediate" as const,
    },
    {
      id: 3,
      title: "Definite Integral",
      description: "Master definite integrals and their applications",
      progress: 0,
      duration: "60 min",
      difficulty: "intermediate" as const,
    },
    {
      id: 4,
      title: "Applications of Integration",
      description: "Explore real-world applications of integration",
      progress: 0,
      duration: "20 min",
      difficulty: "intermediate" as const,
    },
    // Malay lessons (5-8)
    {
      id: 5,
      title: "Pengamiran",
      description: "Pelajari asas pengamiran dalam kalkulus",
      progress: 0,
      duration: "30 min",
      difficulty: "beginner" as const,
      recommended: true,
    },
    {
      id: 6,
      title: "Kamiran Tak Tentu",
      description: "Fahami konsep kamiran tak tentu",
      progress: 0,
      duration: "45 min",
      difficulty: "intermediate" as const,
    },
    {
      id: 7,
      title: "Kamiran Tentu",
      description: "Kuasai kamiran tentu dan aplikasinya",
      progress: 0,
      duration: "60 min",
      difficulty: "intermediate" as const,
    },
    {
      id: 8,
      title: "Aplikasi Pengamiran",
      description: "Terokai aplikasi integrasi dalam dunia sebenar",
      progress: 0,
      duration: "20 min",
      difficulty: "intermediate" as const,
    },
    // Chinese lessons (9-12)
    {
      id: 9,
      title: "Integration (积分)",
      description: "Learn the basics of integration in calculus",
      progress: 0,
      duration: "30 min",
      difficulty: "beginner" as const,
      recommended: true,
    },
    {
      id: 10,
      title: "Indefinite Integral (不定积分)",
      description: "Understand the concept of indefinite integrals",
      progress: 0,
      duration: "45 min",
      difficulty: "intermediate" as const,
    },
    {
      id: 11,
      title: "Definite Integral (定积分)",
      description: "Master definite integrals and their applications",
      progress: 0,
      duration: "60 min",
      difficulty: "intermediate" as const,
    },
    {
      id: 12,
      title: "Applications of Integration (积分的应用)",
      description: "Explore real-world applications of integration",
      progress: 0,
      duration: "20 min",
      difficulty: "intermediate" as const,
    },
  ];

  return (
    <div className="min-h-screen bg-yellow-50 relative overflow-hidden">
      {/* Content */}
      <div className="relative">
        {/* Header - Neo Brutalism */}
        <header className="border-b-2 sm:border-b-4 border-black bg-white sticky top-0 z-20 neo-shadow-lg">
          <div className="container mx-auto px-3 sm:px-4 py-3 sm:py-4">
            <div className="flex items-center justify-between gap-2 sm:gap-3">
              <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
                <div className="w-8 h-8 sm:w-12 sm:h-12 bg-purple-400 border-2 sm:border-4 border-black flex items-center justify-center transform -rotate-3 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] sm:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] shrink-0">
                  <BookOpen size={16} className="text-black sm:hidden" />
                  <BookOpen size={24} className="text-black hidden sm:block" />
                </div>
                <h1 className="text-base sm:text-2xl font-black text-black uppercase tracking-tight truncate">Learn4All</h1>
              </div>
              <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
                <Button 
                  size="icon" 
                  onClick={() => navigate(lang ? `/${lang}/chat` : "/chat")}
                  className="w-8 h-8 sm:w-10 sm:h-10 bg-cyan-400 hover:bg-cyan-300 text-black border-2 sm:border-4 border-black neo-shadow hover:shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] sm:hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[1px] hover:translate-y-[1px] sm:hover:translate-x-[2px] sm:hover:translate-y-[2px] transition-all p-0"
                >
                  <MessageCircle size={16} className="sm:hidden" />
                  <MessageCircle size={20} className="hidden sm:block" />
                </Button>
                <Button 
                  size="icon" 
                  onClick={() => navigate(lang ? `/${lang}/progress` : "/progress")}
                  className="w-8 h-8 sm:w-10 sm:h-10 bg-green-400 hover:bg-green-300 text-black border-2 sm:border-4 border-black neo-shadow hover:shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] sm:hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[1px] hover:translate-y-[1px] sm:hover:translate-x-[2px] sm:hover:translate-y-[2px] transition-all p-0"
                >
                  <BarChart3 size={16} className="sm:hidden" />
                  <BarChart3 size={20} className="hidden sm:block" />
                </Button>
                <UserButton 
                  appearance={{
                    elements: {
                      avatarBox: "w-8 h-8 sm:w-10 sm:h-10 border-2 sm:border-4 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] sm:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]"
                    }
                  }}
                />
              </div>
            </div>
          </div>
        </header>

        <main className="container mx-auto px-3 sm:px-4 py-4 sm:py-8 space-y-4 sm:space-y-8">
          {/* Stats Overview - Neo Brutalism */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 sm:gap-6">
            <Card className="p-3 sm:p-6 bg-purple-400 border-2 sm:border-4 border-black text-black transform -rotate-1 hover:rotate-0 hover:translate-y-[-2px] sm:hover:translate-y-[-4px] transition-all neo-shadow-lg hover:shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] sm:hover:shadow-[12px_12px_0px_0px_rgba(0,0,0,1)]">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs sm:text-sm font-bold uppercase mb-1">Total Points</p>
                  <p className="text-2xl sm:text-4xl font-black">{dashboardData.user.total_points}</p>
                </div>
                <Trophy size={32} className="sm:hidden" />
                <Trophy size={48} className="hidden sm:block" />
              </div>
            </Card>
            
            <Card className="p-3 sm:p-6 bg-orange-400 border-2 sm:border-4 border-black text-black transform rotate-1 hover:rotate-0 hover:translate-y-[-2px] sm:hover:translate-y-[-4px] transition-all neo-shadow-lg hover:shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] sm:hover:shadow-[12px_12px_0px_0px_rgba(0,0,0,1)]">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs sm:text-sm font-bold uppercase mb-1">Day Streak</p>
                  <p className="text-2xl sm:text-4xl font-black">{dashboardData.user.current_streak} days</p>
                </div>
                <Flame size={32} className="sm:hidden" />
                <Flame size={48} className="hidden sm:block" />
              </div>
            </Card>

            <Card className="p-3 sm:p-6 bg-green-400 border-2 sm:border-4 border-black text-black transform -rotate-1 hover:rotate-0 hover:translate-y-[-2px] sm:hover:translate-y-[-4px] transition-all neo-shadow-lg hover:shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] sm:hover:shadow-[12px_12px_0px_0px_rgba(0,0,0,1)]">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs sm:text-sm font-bold uppercase mb-1">Quizzes Done</p>
                  <p className="text-2xl sm:text-4xl font-black">{dashboardData.stats.total_quizzes}</p>
                </div>
                <BookOpen size={32} className="sm:hidden" />
                <BookOpen size={48} className="hidden sm:block" />
              </div>
            </Card>
          </div>

          {/* Tabs - Neo Brutalism */}
          <Tabs defaultValue="overview" className="w-full">
            <TabsList className="grid w-full grid-cols-3 lg:w-auto lg:inline-grid bg-white border-2 sm:border-4 border-black neo-shadow p-1 sm:p-2 gap-1 sm:gap-2">
              <TabsTrigger value="overview" className="data-[state=active]:bg-pink-400 data-[state=active]:text-black font-bold uppercase border-2 border-black data-[state=active]:neo-shadow text-xs sm:text-sm">
                Overview
              </TabsTrigger>
              <TabsTrigger value="leaderboard" className="data-[state=active]:bg-pink-400 data-[state=active]:text-black font-bold uppercase border-2 border-black data-[state=active]:neo-shadow text-xs sm:text-sm">
                Leaderboard
              </TabsTrigger>
              <TabsTrigger value="achievements" className="data-[state=active]:bg-pink-400 data-[state=active]:text-black font-bold uppercase border-2 border-black data-[state=active]:neo-shadow text-xs sm:text-sm">
                Achievements
              </TabsTrigger>
            </TabsList>

            {/* Overview Tab */}
            <TabsContent value="overview" className="space-y-4 sm:space-y-8 mt-4 sm:mt-6">

          {/* Overall Progress - Neo Brutalism */}
          <Card className="p-4 sm:p-6 space-y-3 sm:space-y-4 bg-cyan-300 border-2 sm:border-4 border-black neo-shadow-lg transform rotate-1">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-lg sm:text-2xl font-black text-black uppercase">Your Learning Journey</h2>
              <span className="text-xs sm:text-sm text-black bg-yellow-300 px-2 sm:px-4 py-1 sm:py-2 border-2 sm:border-3 border-black font-black neo-shadow shrink-0">Level {dashboardData.stats.current_level}</span>
            </div>
            <ProgressBar 
              value={dashboardData.user.total_points} 
              max={dashboardData.stats.current_level * 100} 
              variant="primary"
              showLabel={false}
            />
            <p className="text-sm sm:text-base text-black text-center font-black">
              <span className="font-black">{dashboardData.user.total_points} / {dashboardData.stats.current_level * 100}</span>
              <br />
              <span className="font-bold">{dashboardData.stats.points_to_next_level} more points to reach Level {dashboardData.stats.current_level + 1}!</span>
            </p>
          </Card>

          {/* Daily Math Challenge - AI Generated Question */}
          <DailyQuestion />

          {/* AI Quiz Generator Card - NEW FEATURE */}
          <Card 
            className="p-4 sm:p-8 bg-gradient-to-r from-yellow-400 via-orange-400 to-pink-400 border-2 sm:border-4 border-black neo-shadow-lg transform rotate-1 hover:rotate-0 hover:scale-[1.02] transition-all cursor-pointer"
            onClick={() => navigate(lang ? `/${lang}/generate-quiz` : "/generate-quiz")}
          >
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 sm:gap-0">
              <div className="flex items-center gap-3 sm:gap-6 w-full sm:flex-1">
                <div className="w-12 h-12 sm:w-20 sm:h-20 bg-black flex items-center justify-center border-2 sm:border-4 border-black shadow-[3px_3px_0px_0px_rgba(255,255,255,0.3)] sm:shadow-[6px_6px_0px_0px_rgba(255,255,255,0.3)] transform -rotate-6 shrink-0">
                  <GraduationCap size={24} className="text-yellow-400 sm:hidden" />
                  <GraduationCap size={40} className="text-yellow-400 hidden sm:block" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 sm:gap-3 mb-1 sm:mb-2">
                    <h3 className="text-lg sm:text-3xl font-black text-black uppercase truncate">AI Quiz Generator</h3>
                    <span className="bg-green-400 px-2 sm:px-3 py-0.5 sm:py-1 border-2 border-black font-black text-xs uppercase neo-shadow animate-pulse shrink-0">
                      NEW!
                    </span>
                  </div>
                  <p className="text-black font-bold text-xs sm:text-lg">
                    Personalized multi-question quizzes with file uploads for open-ended questions!
                  </p>
                  <div className="flex flex-wrap gap-1.5 sm:gap-3 mt-2 sm:mt-3">
                    <span className="bg-white px-2 sm:px-3 py-0.5 sm:py-1 border-2 border-black font-bold text-xs sm:text-sm neo-shadow">
                      🤖 AI-Powered
                    </span>
                    <span className="bg-white px-2 sm:px-3 py-0.5 sm:py-1 border-2 border-black font-bold text-xs sm:text-sm neo-shadow">
                      📤 File Upload
                    </span>
                    <span className="bg-white px-2 sm:px-3 py-0.5 sm:py-1 border-2 border-black font-bold text-xs sm:text-sm neo-shadow">
                      🎯 SPM Focused
                    </span>
                  </div>
                </div>
              </div>
              <Button 
                className="w-full sm:w-auto bg-purple-400 hover:bg-purple-300 text-black font-black uppercase px-4 sm:px-8 py-3 sm:py-6 text-sm sm:text-lg border-2 sm:border-4 border-black neo-shadow hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] sm:hover:shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[2px] hover:translate-y-[2px] sm:hover:translate-x-[3px] sm:hover:translate-y-[3px] transition-all touch-target"
                size="lg"
              >
                Generate Quiz →
              </Button>
            </div>
          </Card>

          {/* Lessons - Neo Brutalism */}
          <div className="space-y-4 sm:space-y-6 relative">
            <div className="flex items-center justify-between">
              <h2 className="text-xl sm:text-3xl font-black text-black uppercase">Continue Learning</h2>
            </div>
            
            {!showBubbleMenu ? (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
                  {lessons.slice(0, 4).map((lesson) => (
                    <LessonCard
                      key={lesson.id}
                      {...lesson}
                      onClick={() => navigate(lang ? `/${lang}/lesson/${lesson.id}` : `/lesson/${lesson.id}`)}
                    />
                  ))}
                </div>

                {/* View All Courses Button */}
                <div className="flex justify-center pt-2 sm:pt-4">
                  <Button 
                    onClick={() => setShowBubbleMenu(true)}
                    className="touch-target bg-pink-400 hover:bg-pink-300 text-black font-black uppercase px-6 sm:px-10 py-4 sm:py-7 text-sm sm:text-lg border-2 sm:border-4 border-black neo-shadow hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] sm:hover:shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[2px] hover:translate-y-[2px] sm:hover:translate-x-[3px] sm:hover:translate-y-[3px] transition-all"
                    size="lg"
                  >
                    <GraduationCap size={20} className="mr-1 sm:mr-2 sm:hidden" />
                    <GraduationCap size={24} className="mr-2 hidden sm:block" />
                    View All Courses
                  </Button>
                </div>
              </>
            ) : (
              <>
                {/* Bubble Menu Inline */}
                <div className="relative w-full isolate" style={{ minHeight: '1440px', zIndex: 1 }}>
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
                <div className="flex justify-center pt-2 sm:pt-4">
                  <Button 
                    onClick={() => setShowBubbleMenu(false)}
                    className="touch-target bg-red-400 hover:bg-red-300 text-black font-black uppercase px-6 sm:px-10 py-4 sm:py-7 text-sm sm:text-lg border-2 sm:border-4 border-black neo-shadow hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] sm:hover:shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[2px] hover:translate-y-[2px] sm:hover:translate-x-[3px] sm:hover:translate-y-[3px] transition-all"
                    size="lg"
                  >
                    Hide Courses
                  </Button>
                </div>
              </>
            )}
          </div>

          {/* Quick Actions - Neo Brutalism */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-6">
            <Card 
              className="p-4 sm:p-6 bg-violet-400 border-2 sm:border-4 border-black hover:bg-violet-300 hover:translate-y-[-2px] sm:hover:translate-y-[-4px] transition-all cursor-pointer neo-shadow hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] sm:hover:shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] transform -rotate-1 hover:rotate-0" 
              onClick={() => navigate(lang ? `/${lang}/chat` : "/chat")}
            >
              <div className="flex items-center gap-3 sm:gap-4">
                <div className="w-10 h-10 sm:w-14 sm:h-14 bg-black flex items-center justify-center border-2 border-black shrink-0">
                  <MessageCircle size={20} className="text-violet-400 sm:hidden" />
                  <MessageCircle size={28} className="text-violet-400 hidden sm:block" />
                </div>
                <div>
                  <h3 className="font-black text-black uppercase text-sm sm:text-lg">Chat with AI Tutor</h3>
                  <p className="text-xs sm:text-sm text-black font-bold">Get help with any question</p>
                </div>
              </div>
            </Card>

            <Card 
              className="p-4 sm:p-6 bg-teal-400 border-2 sm:border-4 border-black hover:bg-teal-300 hover:translate-y-[-2px] sm:hover:translate-y-[-4px] transition-all cursor-pointer neo-shadow hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] sm:hover:shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] transform rotate-1 hover:rotate-0" 
              onClick={() => navigate(lang ? `/${lang}/progress` : "/progress")}
            >
              <div className="flex items-center gap-3 sm:gap-4">
                <div className="w-10 h-10 sm:w-14 sm:h-14 bg-black flex items-center justify-center border-2 border-black shrink-0">
                  <BarChart3 size={20} className="text-teal-400 sm:hidden" />
                  <BarChart3 size={28} className="text-teal-400 hidden sm:block" />
                </div>
                <div>
                  <h3 className="font-black text-black uppercase text-sm sm:text-lg">View Progress</h3>
                  <p className="text-xs sm:text-sm text-black font-bold">Track your learning journey</p>
                </div>
              </div>
            </Card>
          </div>
            </TabsContent>

            {/* Leaderboard Tab */}
            <TabsContent value="leaderboard" className="mt-4 sm:mt-6">
              <Leaderboard limit={100} />
            </TabsContent>

            {/* Achievements Tab - Neo Brutalism */}
            <TabsContent value="achievements" className="space-y-4 sm:space-y-6 mt-4 sm:mt-6">
              <Card className="p-4 sm:p-6 space-y-4 sm:space-y-6 bg-yellow-300 border-2 sm:border-4 border-black neo-shadow-lg">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-xl sm:text-3xl font-black text-black uppercase">
                    Your Achievements
                  </h2>
                  <span className="text-xs sm:text-sm text-black bg-orange-400 px-2 sm:px-4 py-1 sm:py-2 border-2 sm:border-3 border-black font-black neo-shadow shrink-0">
                    {dashboardData.badges.total_earned}/{dashboardData.badges.total_available} Earned
                  </span>
                </div>
                
                {/* Earned Badges Section */}
                {dashboardData.badges.earned_badges.length > 0 && (
                  <div className="space-y-3 sm:space-y-4">
                    <h3 className="text-base sm:text-xl font-black text-black uppercase">Earned Badges</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
                      {dashboardData.badges.earned_badges.map((badge) => (
                        <div
                          key={badge.id}
                          className="flex items-center gap-3 sm:gap-4 p-3 sm:p-4 bg-green-400 border-2 sm:border-4 border-black neo-shadow hover:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] sm:hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] hover:translate-y-[-2px] transition-all"
                        >
                          <BadgeComponent
                            type={mapBadgeTypeToComponent(badge.badge_type)}
                            earned={true}
                            size="md"
                          />
                          <div className="flex-1 min-w-0">
                            <h4 className="font-bold text-black truncate text-sm sm:text-base">{badge.name}</h4>
                            <p className="text-xs text-black font-medium line-clamp-2">{badge.description}</p>
                            {badge.earned_at && (
                              <p className="text-xs text-black mt-1 font-bold">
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
                  <div className="space-y-3 sm:space-y-4">
                    <h3 className="text-base sm:text-xl font-black text-black uppercase">Available Badges</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
                      {dashboardData.badges.available_badges.map((badge) => (
                        <div
                          key={badge.id}
                          className="flex items-center gap-3 sm:gap-4 p-3 sm:p-4 bg-white border-2 sm:border-4 border-black neo-shadow hover:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] sm:hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] hover:translate-y-[-2px] transition-all"
                        >
                          <BadgeComponent
                            type={mapBadgeTypeToComponent(badge.badge_type)}
                            earned={false}
                            size="md"
                          />
                          <div className="flex-1 min-w-0">
                            <h4 className="font-bold text-black truncate text-sm sm:text-base">{badge.name}</h4>
                            <p className="text-xs text-gray-800 font-medium line-clamp-2">{badge.description}</p>
                            {badge.progress !== undefined && badge.progress !== null && (
                              <div className="mt-2">
                                <div className="flex items-center justify-between text-xs text-black mb-1 font-bold">
                                  <span>Progress</span>
                                  <span>{Math.round(badge.progress)}%</span>
                                </div>
                                <div className="w-full bg-gray-300 border-2 border-black h-2 sm:h-3">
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
            </TabsContent>
          </Tabs>
        </main>
      </div>
    </div>
  );
}
