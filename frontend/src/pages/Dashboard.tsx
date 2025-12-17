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
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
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
    <div className="min-h-screen bg-yellow-50 relative overflow-hidden">
      {/* Content */}
      <div className="relative">
        {/* Header - Neo Brutalism */}
        <header className="border-b-4 border-black bg-white sticky top-0 z-20 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
          <div className="container mx-auto px-4 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-purple-400 border-4 border-black flex items-center justify-center transform -rotate-3 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
                  <BookOpen size={24} className="text-black" />
                </div>
                <h1 className="text-2xl font-black text-black uppercase tracking-tight">Learn4All</h1>
              </div>
              <div className="flex items-center gap-3">
                <Button 
                  size="icon" 
                  onClick={() => navigate(lang ? `/${lang}/chat` : "/chat")}
                  className="bg-cyan-400 hover:bg-cyan-300 text-black border-4 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[2px] hover:translate-y-[2px] transition-all"
                >
                  <MessageCircle size={20} />
                </Button>
                <Button 
                  size="icon" 
                  onClick={() => navigate(lang ? `/${lang}/progress` : "/progress")}
                  className="bg-green-400 hover:bg-green-300 text-black border-4 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[2px] hover:translate-y-[2px] transition-all"
                >
                  <BarChart3 size={20} />
                </Button>
                <LanguageSwitcher />
                <UserButton 
                  appearance={{
                    elements: {
                      avatarBox: "w-10 h-10 border-4 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]"
                    }
                  }}
                />
              </div>
            </div>
          </div>
        </header>

        <main className="container mx-auto px-4 py-8 space-y-8">
          {/* Stats Overview - Neo Brutalism */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="p-6 bg-purple-400 border-4 border-black text-black transform -rotate-1 hover:rotate-0 hover:translate-y-[-4px] transition-all shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] hover:shadow-[12px_12px_0px_0px_rgba(0,0,0,1)]">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-bold uppercase mb-1">Total Points</p>
                  <p className="text-4xl font-black">{dashboardData.user.total_points}</p>
                </div>
                <Trophy size={48} className="" />
              </div>
            </Card>
            
            <Card className="p-6 bg-orange-400 border-4 border-black text-black transform rotate-1 hover:rotate-0 hover:translate-y-[-4px] transition-all shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] hover:shadow-[12px_12px_0px_0px_rgba(0,0,0,1)]">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-bold uppercase mb-1">Day Streak</p>
                  <p className="text-4xl font-black">{dashboardData.user.current_streak} days</p>
                </div>
                <Flame size={48} className="" />
              </div>
            </Card>

            <Card className="p-6 bg-green-400 border-4 border-black text-black transform -rotate-1 hover:rotate-0 hover:translate-y-[-4px] transition-all shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] hover:shadow-[12px_12px_0px_0px_rgba(0,0,0,1)]">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-bold uppercase mb-1">Quizzes Done</p>
                  <p className="text-4xl font-black">{dashboardData.stats.total_quizzes}</p>
                </div>
                <BookOpen size={48} className="" />
              </div>
            </Card>
          </div>

          {/* Tabs - Neo Brutalism */}
          <Tabs defaultValue="overview" className="w-full">
            <TabsList className="grid w-full grid-cols-3 lg:w-auto lg:inline-grid bg-white border-4 border-black shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] p-2 gap-2">
              <TabsTrigger value="overview" className="data-[state=active]:bg-pink-400 data-[state=active]:text-black font-bold uppercase border-2 border-black data-[state=active]:shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]">
                Overview
              </TabsTrigger>
              <TabsTrigger value="leaderboard" className="data-[state=active]:bg-pink-400 data-[state=active]:text-black font-bold uppercase border-2 border-black data-[state=active]:shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]">
                Leaderboard
              </TabsTrigger>
              <TabsTrigger value="achievements" className="data-[state=active]:bg-pink-400 data-[state=active]:text-black font-bold uppercase border-2 border-black data-[state=active]:shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]">
                Achievements
              </TabsTrigger>
            </TabsList>

            {/* Overview Tab */}
            <TabsContent value="overview" className="space-y-8 mt-6">

          {/* Overall Progress - Neo Brutalism */}
          <Card className="p-6 space-y-4 bg-cyan-300 border-4 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] transform rotate-1">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-black text-black uppercase">Your Learning Journey</h2>
              <span className="text-sm text-black bg-yellow-300 px-4 py-2 border-3 border-black font-black shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]">Level {dashboardData.stats.current_level}</span>
            </div>
            <ProgressBar 
              value={dashboardData.user.total_points} 
              max={dashboardData.stats.current_level * 100} 
              variant="primary" 
            />
            <p className="text-base text-black text-center font-bold">
              {dashboardData.stats.points_to_next_level} more points to reach Level {dashboardData.stats.current_level + 1}!
            </p>
          </Card>

          {/* Daily Math Challenge - AI Generated Question */}
          <DailyQuestion />

          {/* AI Quiz Generator Card - NEW FEATURE */}
          <Card 
            className="p-8 bg-gradient-to-r from-yellow-400 via-orange-400 to-pink-400 border-4 border-black shadow-[10px_10px_0px_0px_rgba(0,0,0,1)] transform rotate-1 hover:rotate-0 hover:scale-[1.02] hover:shadow-[15px_15px_0px_0px_rgba(0,0,0,1)] transition-all cursor-pointer"
            onClick={() => navigate(lang ? `/${lang}/generate-quiz` : "/generate-quiz")}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-6">
                <div className="w-20 h-20 bg-black flex items-center justify-center border-4 border-black shadow-[6px_6px_0px_0px_rgba(255,255,255,0.3)] transform -rotate-6">
                  <GraduationCap size={40} className="text-yellow-400" />
                </div>
                <div>
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="text-3xl font-black text-black uppercase">AI Quiz Generator</h3>
                    <span className="bg-green-400 px-3 py-1 border-2 border-black font-black text-xs uppercase shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] animate-pulse">
                      NEW!
                    </span>
                  </div>
                  <p className="text-black font-bold text-lg">
                    Personalized multi-question quizzes with file uploads for open-ended questions!
                  </p>
                  <div className="flex gap-3 mt-3">
                    <span className="bg-white px-3 py-1 border-2 border-black font-bold text-sm shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
                      🤖 AI-Powered
                    </span>
                    <span className="bg-white px-3 py-1 border-2 border-black font-bold text-sm shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
                      📤 File Upload Support
                    </span>
                    <span className="bg-white px-3 py-1 border-2 border-black font-bold text-sm shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
                      🎯 SPM Focused
                    </span>
                  </div>
                </div>
              </div>
              <Button 
                className="bg-purple-400 hover:bg-purple-300 text-black font-black uppercase px-8 py-6 text-lg border-4 border-black shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] hover:shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[3px] hover:translate-y-[3px] transition-all"
                size="lg"
              >
                Generate Quiz →
              </Button>
            </div>
          </Card>

          {/* Lessons - Neo Brutalism */}
          <div className="space-y-6 relative">
            <div className="flex items-center justify-between">
              <h2 className="text-3xl font-black text-black uppercase">Continue Learning</h2>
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
                    className="bg-pink-400 hover:bg-pink-300 text-black font-black uppercase px-10 py-7 text-lg border-4 border-black shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] hover:shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[3px] hover:translate-y-[3px] transition-all"
                    size="lg"
                  >
                    <GraduationCap size={24} className="mr-2" />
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
                    className="bg-red-400 hover:bg-red-300 text-black font-black uppercase px-10 py-7 text-lg border-4 border-black shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] hover:shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[3px] hover:translate-y-[3px] transition-all"
                    size="lg"
                  >
                    Hide Courses
                  </Button>
                </div>
              </>
            )}
          </div>

          {/* Quick Actions - Neo Brutalism */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card 
              className="p-6 bg-violet-400 border-4 border-black hover:bg-violet-300 hover:translate-y-[-4px] transition-all cursor-pointer shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] hover:shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] transform -rotate-1 hover:rotate-0" 
              onClick={() => navigate(lang ? `/${lang}/chat` : "/chat")}
            >
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 bg-black flex items-center justify-center border-2 border-black">
                  <MessageCircle size={28} className="text-violet-400" />
                </div>
                <div>
                  <h3 className="font-black text-black uppercase text-lg">Chat with AI Tutor</h3>
                  <p className="text-sm text-black font-bold">Get help with any question</p>
                </div>
              </div>
            </Card>

            <Card 
              className="p-6 bg-teal-400 border-4 border-black hover:bg-teal-300 hover:translate-y-[-4px] transition-all cursor-pointer shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] hover:shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] transform rotate-1 hover:rotate-0" 
              onClick={() => navigate(lang ? `/${lang}/progress` : "/progress")}
            >
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 bg-black flex items-center justify-center border-2 border-black">
                  <BarChart3 size={28} className="text-teal-400" />
                </div>
                <div>
                  <h3 className="font-black text-black uppercase text-lg">View Progress</h3>
                  <p className="text-sm text-black font-bold">Track your learning journey</p>
                </div>
              </div>
            </Card>
          </div>
            </TabsContent>

            {/* Leaderboard Tab */}
            <TabsContent value="leaderboard" className="mt-6">
              <Leaderboard limit={100} />
            </TabsContent>

            {/* Achievements Tab - Neo Brutalism */}
            <TabsContent value="achievements" className="space-y-6 mt-6">
              <Card className="p-6 space-y-6 bg-yellow-300 border-4 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
                <div className="flex items-center justify-between">
                  <h2 className="text-3xl font-black text-black uppercase">
                    Your Achievements
                  </h2>
                  <span className="text-sm text-black bg-orange-400 px-4 py-2 border-3 border-black font-black shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]">
                    {dashboardData.badges.total_earned}/{dashboardData.badges.total_available} Earned
                  </span>
                </div>
                
                {/* Earned Badges Section */}
                {dashboardData.badges.earned_badges.length > 0 && (
                  <div className="space-y-4">
                    <h3 className="text-xl font-black text-black uppercase">Earned Badges</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {dashboardData.badges.earned_badges.map((badge) => (
                        <div
                          key={badge.id}
                          className="flex items-center gap-4 p-4 bg-green-400 border-4 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] hover:translate-y-[-2px] transition-all"
                        >
                          <BadgeComponent
                            type={mapBadgeTypeToComponent(badge.badge_type)}
                            earned={true}
                            size="md"
                          />
                          <div className="flex-1 min-w-0">
                            <h4 className="font-bold text-black truncate">{badge.name}</h4>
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
                  <div className="space-y-4">
                    <h3 className="text-xl font-black text-black uppercase">Available Badges</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {dashboardData.badges.available_badges.map((badge) => (
                        <div
                          key={badge.id}
                          className="flex items-center gap-4 p-4 bg-white border-4 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] hover:translate-y-[-2px] transition-all"
                        >
                          <BadgeComponent
                            type={mapBadgeTypeToComponent(badge.badge_type)}
                            earned={false}
                            size="md"
                          />
                          <div className="flex-1 min-w-0">
                            <h4 className="font-bold text-black truncate">{badge.name}</h4>
                            <p className="text-xs text-gray-800 font-medium line-clamp-2">{badge.description}</p>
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
            </TabsContent>
          </Tabs>
        </main>
      </div>
    </div>
  );
}
