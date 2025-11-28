import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { LessonCard } from "@/components/LessonCard";
import { BadgeComponent } from "@/components/Badge";
import { ProgressBar } from "@/components/ProgressBar";
import { BookOpen, Trophy, Flame, MessageCircle, BarChart3 } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function Dashboard() {
  const navigate = useNavigate();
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
    <div className="min-h-screen gradient-subtle">
      {/* Header */}
      <header className="border-b bg-card/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-full gradient-primary flex items-center justify-center">
                <BookOpen size={20} className="text-primary-foreground" />
              </div>
              <h1 className="text-xl font-bold">Study App</h1>
            </div>
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="icon" onClick={() => navigate("/chat")}>
                <MessageCircle size={20} />
              </Button>
              <Button variant="ghost" size="icon" onClick={() => navigate("/progress")}>
                <BarChart3 size={20} />
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 space-y-8">
        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="p-6 gradient-primary text-primary-foreground">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm opacity-90 mb-1">Total Points</p>
                <p className="text-3xl font-bold">{totalPoints}</p>
              </div>
              <Trophy size={40} className="opacity-80" />
            </div>
          </Card>
          
          <Card className="p-6 gradient-accent text-accent-foreground">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm opacity-90 mb-1">Day Streak</p>
                <p className="text-3xl font-bold">{streak} days</p>
              </div>
              <Flame size={40} className="opacity-80" />
            </div>
          </Card>

          <Card className="p-6 gradient-success text-success-foreground">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm opacity-90 mb-1">Lessons Completed</p>
                <p className="text-3xl font-bold">12</p>
              </div>
              <BookOpen size={40} className="opacity-80" />
            </div>
          </Card>
        </div>

        {/* Overall Progress */}
        <Card className="p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold">Your Learning Journey</h2>
            <span className="text-sm text-muted-foreground">Level 3</span>
          </div>
          <ProgressBar value={450} max={1000} variant="primary" />
          <p className="text-sm text-muted-foreground text-center">
            550 more points to reach Level 4!
          </p>
        </Card>

        {/* Badges */}
        <Card className="p-6 space-y-4">
          <h2 className="text-2xl font-bold">Your Achievements</h2>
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
            <h2 className="text-2xl font-bold">Continue Learning</h2>
            <Button variant="ghost">View All</Button>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {lessons.map((lesson) => (
              <LessonCard
                key={lesson.id}
                {...lesson}
                onClick={() => navigate(`/lesson/${lesson.id}`)}
              />
            ))}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card className="p-6 hover:shadow-lg transition-shadow cursor-pointer" onClick={() => navigate("/chat")}>
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                <MessageCircle size={24} className="text-primary" />
              </div>
              <div>
                <h3 className="font-semibold">Chat with AI Tutor</h3>
                <p className="text-sm text-muted-foreground">Get help with any question</p>
              </div>
            </div>
          </Card>

          <Card className="p-6 hover:shadow-lg transition-shadow cursor-pointer" onClick={() => navigate("/progress")}>
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-success/10 flex items-center justify-center">
                <BarChart3 size={24} className="text-success" />
              </div>
              <div>
                <h3 className="font-semibold">View Progress</h3>
                <p className="text-sm text-muted-foreground">Track your learning journey</p>
              </div>
            </div>
          </Card>
        </div>
      </main>
    </div>
  );
}
