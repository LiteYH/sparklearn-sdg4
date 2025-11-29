import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { BadgeComponent } from "@/components/Badge";
import { ProgressBar } from "@/components/ProgressBar";
import { ArrowLeft, TrendingUp, Calendar, Award } from "lucide-react";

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
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={() => navigate("/dashboard")}>
              <ArrowLeft size={20} />
            </Button>
            <h1 className="text-lg font-bold text-foreground">Your Progress</h1>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 space-y-8">
        {/* Overall Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="p-6 border">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <TrendingUp size={20} className="text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Points</p>
                <p className="text-2xl font-bold text-foreground">450</p>
              </div>
            </div>
          </Card>

          <Card className="p-6 border">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 rounded-lg bg-warning/10 flex items-center justify-center">
                <Calendar size={20} className="text-warning" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Current Streak</p>
                <p className="text-2xl font-bold text-foreground">7 days</p>
              </div>
            </div>
          </Card>

          <Card className="p-6 border">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 rounded-lg bg-success/10 flex items-center justify-center">
                <Award size={20} className="text-success" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Achievements</p>
                <p className="text-2xl font-bold text-foreground">3 / 6</p>
              </div>
            </div>
          </Card>
        </div>

        {/* Weekly Activity */}
        <Card className="p-6 space-y-4 border">
          <h2 className="text-xl font-bold text-foreground">Weekly Activity</h2>
          <div className="flex items-end justify-between gap-2 h-48">
            {weeklyProgress.map((day, index) => (
              <div key={index} className="flex-1 flex flex-col items-center gap-2">
                <div className="flex-1 w-full flex items-end">
                  <div
                    className="w-full bg-primary rounded-t-lg transition-all duration-500"
                    style={{
                      height: `${(day.completed / maxLessons) * 100}%`,
                      minHeight: day.completed > 0 ? "20%" : "0%",
                    }}
                  />
                </div>
                <div className="text-center">
                  <p className="text-sm font-semibold text-foreground">{day.completed}</p>
                  <p className="text-xs text-muted-foreground">{day.day}</p>
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Subject Progress */}
        <Card className="p-6 space-y-6 border">
          <h2 className="text-xl font-bold text-foreground">Subject Progress</h2>
          {subjects.map((subject, index) => (
            <div key={index} className="space-y-2">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-foreground">{subject.name}</h3>
                <span className="text-sm text-muted-foreground">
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
        <Card className="p-6 space-y-6 border">
          <h2 className="text-xl font-bold text-foreground">Achievements</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {achievements.map((achievement, index) => (
              <div
                key={index}
                className="flex flex-col items-center text-center space-y-3 p-4 rounded-lg bg-muted/30"
              >
                <BadgeComponent
                  type={achievement.type}
                  earned={achievement.earned}
                  size="lg"
                />
                <div>
                  <h3 className="font-semibold">{achievement.name}</h3>
                  <p className="text-sm text-muted-foreground">
                    {achievement.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </main>
    </div>
  );
}
