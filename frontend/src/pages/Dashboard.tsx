import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { LessonCard } from "@/components/LessonCard";
import { BadgeComponent } from "@/components/Badge";
import { ProgressBar } from "@/components/ProgressBar";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { BookOpen, Trophy, Flame, MessageCircle, BarChart3 } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";

export default function Dashboard() {
  const navigate = useNavigate();
  const { lang } = useParams<{ lang?: "en" | "ms" | "zh" }>();
  const [streak] = useState(7);
  const [totalPoints] = useState(450);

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
  ];

  const badges = [
    { type: "star" as const, earned: true },
    { type: "trophy" as const, earned: true },
    { type: "streak" as const, earned: true },
    { type: "book" as const, earned: false },
    { type: "lightbulb" as const, earned: false },
    { type: "crown" as const, earned: false },
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center border border-primary/20">
                <BookOpen size={20} className="text-primary" />
              </div>
              <h1 className="text-xl font-bold text-foreground">SparkLearn</h1>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="icon" onClick={() => navigate(lang ? `/${lang}/chat` : "/chat")}>
                <MessageCircle size={20} />
              </Button>
              <Button variant="ghost" size="icon" onClick={() => navigate(lang ? `/${lang}/progress` : "/progress")}>
                <BarChart3 size={20} />
              </Button>
              <LanguageSwitcher />
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 space-y-8">
        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="p-6 border">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Total Points</p>
                <p className="text-3xl font-bold text-foreground">{totalPoints}</p>
              </div>
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                <Trophy size={24} className="text-primary" />
              </div>
            </div>
          </Card>
          
          <Card className="p-6 border">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Day Streak</p>
                <p className="text-3xl font-bold text-foreground">{streak} days</p>
              </div>
              <div className="w-12 h-12 rounded-lg bg-warning/10 flex items-center justify-center">
                <Flame size={24} className="text-warning" />
              </div>
            </div>
          </Card>

          <Card className="p-6 border">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Lessons Completed</p>
                <p className="text-3xl font-bold text-foreground">12</p>
              </div>
              <div className="w-12 h-12 rounded-lg bg-success/10 flex items-center justify-center">
                <BookOpen size={24} className="text-success" />
              </div>
            </div>
          </Card>
        </div>

        {/* Overall Progress */}
        <Card className="p-6 space-y-4 border">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-foreground">Your Learning Journey</h2>
            <span className="text-sm text-muted-foreground font-medium">Level 3</span>
          </div>
          <ProgressBar value={450} max={1000} variant="primary" />
          <p className="text-sm text-muted-foreground">
            550 more points to reach Level 4
          </p>
        </Card>

        {/* Badges */}
        <Card className="p-6 space-y-4 border">
          <h2 className="text-xl font-bold text-foreground">Your Achievements</h2>
          <div className="grid grid-cols-3 md:grid-cols-6 gap-4 place-items-center">
            {badges.map((badge, index) => (
              <BadgeComponent
                key={index}
                type={badge.type}
                earned={badge.earned}
                size="lg"
              />
            ))}
          </div>
        </Card>

        {/* Lessons */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-foreground">Continue Learning</h2>
            <Button variant="ghost">View All</Button>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {lessons.map((lesson) => (
              <LessonCard
                key={lesson.id}
                {...lesson}
                onClick={() => navigate(lang ? `/${lang}/lesson/${lesson.id}` : `/lesson/${lesson.id}`)}
              />
            ))}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card className="p-6 hover:shadow-md transition-shadow cursor-pointer border" onClick={() => navigate(lang ? `/${lang}/chat` : "/chat")}>
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                <MessageCircle size={22} className="text-primary" />
              </div>
              <div>
                <h3 className="font-semibold text-foreground">Chat with AI Tutor</h3>
                <p className="text-sm text-muted-foreground">Get help with any question</p>
              </div>
            </div>
          </Card>

          <Card className="p-6 hover:shadow-md transition-shadow cursor-pointer border" onClick={() => navigate(lang ? `/${lang}/progress` : "/progress")}>
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-lg bg-success/10 flex items-center justify-center">
                <BarChart3 size={22} className="text-success" />
              </div>
              <div>
                <h3 className="font-semibold text-foreground">View Progress</h3>
                <p className="text-sm text-muted-foreground">Track your learning journey</p>
              </div>
            </div>
          </Card>
        </div>
      </main>
    </div>
  );
}
