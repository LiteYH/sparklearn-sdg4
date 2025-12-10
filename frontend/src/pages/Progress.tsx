import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { BadgeComponent } from "@/components/Badge";
import { ProgressBar } from "@/components/ProgressBar";
import { UserButton } from "@clerk/clerk-react";
import { ArrowLeft, TrendingUp, Calendar, Award } from "lucide-react";
import Galaxy from "@/components/Galaxy";

export default function Progress() {
  const navigate = useNavigate();

  const weeklyProgress = [
    { day: "Mon", completed: 3 },
    { day: "Tue", completed: 2 },
    { day: "Wed", completed: 4 },
    { day: "Thu", completed: 3 },
    { day: "Fri", completed: 5 },
    { day: "Sat", completed: 2 },
    { day: "Sun", completed: 1 },
  ];

  const subjects = [
    { name: "Mathematics", progress: 65, lessons: 13, total: 20 },
    { name: "English", progress: 45, lessons: 9, total: 20 },
    { name: "Science", progress: 30, lessons: 6, total: 20 },
  ];

  const achievements = [
    { type: "star" as const, earned: true, name: "First Star", description: "Complete your first lesson" },
    { type: "trophy" as const, earned: true, name: "Perfect Score", description: "Score 100% on a quiz" },
    { type: "streak" as const, earned: true, name: "Week Warrior", description: "7-day learning streak" },
    { type: "book" as const, earned: false, name: "Bookworm", description: "Complete 50 lessons" },
    { type: "lightbulb" as const, earned: false, name: "Genius", description: "Master 10 subjects" },
    { type: "crown" as const, earned: false, name: "Champion", description: "Reach Level 10" },
  ];

  const maxLessons = Math.max(...weeklyProgress.map((d) => d.completed));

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
          {/* Overall Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card className="p-6 bg-gradient-to-br from-purple-900/40 to-pink-900/40 backdrop-blur-md border border-purple-500/30 text-white">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 rounded-full bg-purple-500/20 flex items-center justify-center">
                  <TrendingUp size={20} className="text-purple-400" />
                </div>
                <div>
                  <p className="text-sm text-gray-300">Total Points</p>
                  <p className="text-2xl font-bold">450</p>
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
                  <p className="text-2xl font-bold">7 days</p>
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
                  <p className="text-2xl font-bold">3 / 6</p>
                </div>
              </div>
            </Card>
          </div>

          {/* Weekly Activity */}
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

          {/* Subject Progress */}
          <Card className="p-6 space-y-6 bg-white/5 backdrop-blur-md border border-white/10">
            <h2 className="text-2xl font-bold text-white">Subject Progress</h2>
            {subjects.map((subject, index) => (
              <div key={index} className="space-y-2">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold text-white">{subject.name}</h3>
                  <span className="text-sm text-gray-400">
                    {subject.lessons} / {subject.total} lessons
                  </span>
                </div>
                <ProgressBar
                  value={subject.progress}
                  max={100}
                  showLabel={false}
                  variant="primary"
                />
              </div>
            ))}
          </Card>

          {/* Achievements */}
          <Card className="p-6 space-y-6 bg-white/5 backdrop-blur-md border border-white/10">
            <h2 className="text-2xl font-bold text-white">Achievements</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {achievements.map((achievement, index) => (
                <div
                  key={index}
                  className="flex flex-col items-center text-center space-y-3 p-4 rounded-lg bg-gray-900/40 backdrop-blur-md border border-gray-700/50"
                >
                  <BadgeComponent
                    type={achievement.type}
                    earned={achievement.earned}
                    size="lg"
                  />
                  <div>
                    <h3 className="font-semibold text-white">{achievement.name}</h3>
                    <p className="text-sm text-gray-400">
                      {achievement.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </main>
      </div>
    </div>
  );
}
