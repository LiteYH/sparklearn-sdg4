import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { LanguageSelector } from "@/components/LanguageSelector";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import heroImage from "@/assets/hero-learning.jpg";
import { BookOpen, Trophy, Users, Sparkles, ArrowRight } from "lucide-react";

const Index = () => {
  const navigate = useNavigate();
  const [language, setLanguage] = useState<"en" | "ms" | "zh" | null>(null);

  const handleLanguageSelect = (lang: "en" | "ms" | "zh") => {
    setLanguage(lang);
  };

  const handleGetStarted = () => {
    navigate("/dashboard");
  };

  if (!language) {
    return <LanguageSelector onSelect={handleLanguageSelect} />;
  }

  return (
    <div className="min-h-screen gradient-subtle">
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="container mx-auto px-4 py-16 md:py-24">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="space-y-8 animate-slide-in">
              <div className="space-y-4">
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-semibold">
                  <Sparkles size={16} />
                  Quality Education for Everyone
                </div>
                <h1 className="text-5xl md:text-6xl font-bold leading-tight">
                  Learn Smarter,
                  <span className="gradient-primary bg-clip-text text-transparent"> Not Harder</span>
                </h1>
                <p className="text-xl text-muted-foreground">
                  Personalized, gamified learning that adapts to your pace. Master subjects with AI-powered guidance and earn achievements along the way.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-4">
                <Button variant="gradient" size="xl" onClick={handleGetStarted}>
                  Start Learning
                  <ArrowRight size={20} />
                </Button>
                <Button variant="outline" size="xl">
                  Watch Demo
                </Button>
              </div>

              <div className="flex items-center gap-8 pt-4">
                <div>
                  <p className="text-3xl font-bold">10k+</p>
                  <p className="text-sm text-muted-foreground">Active Learners</p>
                </div>
                <div className="h-12 w-px bg-border" />
                <div>
                  <p className="text-3xl font-bold">500+</p>
                  <p className="text-sm text-muted-foreground">Lessons</p>
                </div>
                <div className="h-12 w-px bg-border" />
                <div>
                  <p className="text-3xl font-bold">98%</p>
                  <p className="text-sm text-muted-foreground">Success Rate</p>
                </div>
              </div>
            </div>

            <div className="relative animate-float">
              <div className="absolute inset-0 gradient-primary blur-3xl opacity-20 rounded-full" />
              <img
                src={heroImage}
                alt="Students learning together"
                className="relative rounded-2xl shadow-2xl w-full"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="container mx-auto px-4 py-16">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold mb-4">Why Choose Study App?</h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Experience learning designed for students aged 7-17 with features that make education engaging and effective
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          <Card className="p-8 hover:shadow-xl transition-all duration-300 hover:-translate-y-2">
            <div className="w-16 h-16 rounded-2xl gradient-primary flex items-center justify-center mb-6 shadow-glow">
              <BookOpen size={32} className="text-primary-foreground" />
            </div>
            <h3 className="text-2xl font-bold mb-4">Personalized Learning</h3>
            <p className="text-muted-foreground">
              AI-powered lessons that adapt to your learning style and pace, ensuring you master each concept before moving forward.
            </p>
          </Card>

          <Card className="p-8 hover:shadow-xl transition-all duration-300 hover:-translate-y-2">
            <div className="w-16 h-16 rounded-2xl gradient-accent flex items-center justify-center mb-6 shadow-glow">
              <Trophy size={32} className="text-accent-foreground" />
            </div>
            <h3 className="text-2xl font-bold mb-4">Gamified Experience</h3>
            <p className="text-muted-foreground">
              Earn badges, maintain streaks, and compete on leaderboards. Learning becomes an exciting journey of achievements.
            </p>
          </Card>

          <Card className="p-8 hover:shadow-xl transition-all duration-300 hover:-translate-y-2">
            <div className="w-16 h-16 rounded-2xl gradient-success flex items-center justify-center mb-6 shadow-glow">
              <Users size={32} className="text-success-foreground" />
            </div>
            <h3 className="text-2xl font-bold mb-4">AI Tutor Support</h3>
            <p className="text-muted-foreground">
              Get instant help with any question. Our AI tutor is available 24/7 to explain concepts and guide you through challenges.
            </p>
          </Card>
        </div>
      </section>

      {/* CTA Section */}
      <section className="container mx-auto px-4 py-16">
        <Card className="gradient-primary text-primary-foreground p-12 text-center shadow-2xl">
          <h2 className="text-4xl font-bold mb-4">Ready to Transform Your Learning?</h2>
          <p className="text-xl opacity-90 mb-8 max-w-2xl mx-auto">
            Join thousands of students who are already achieving their academic goals with Study App
          </p>
          <Button
            variant="secondary"
            size="xl"
            onClick={handleGetStarted}
            className="shadow-lg hover:scale-105 transition-transform"
          >
            Get Started Now
            <ArrowRight size={20} />
          </Button>
        </Card>
      </section>
    </div>
  );
};

export default Index;
