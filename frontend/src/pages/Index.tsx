import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { LanguageSelector } from "@/components/LanguageSelector";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import heroImage from "@/assets/hero-learning.jpg";
import { BookOpen, Trophy, Users, Sparkles, ArrowRight } from "lucide-react";
import Galaxy from "@/components/Galaxy";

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
    <div className="min-h-screen bg-black text-white relative overflow-hidden">
      {/* Galaxy Background */}
      <div className="fixed inset-0 z-0">
        <Galaxy 
          mouseRepulsion={true}
          mouseInteraction={true}
          density={1.2}
          glowIntensity={0.5}
          saturation={0.8}
          hueShift={240}
          transparent={false}
        />
      </div>

      {/* Content Overlay */}
      <div className="relative z-10">
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="container mx-auto px-4 py-16 md:py-24">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="space-y-8 animate-slide-in">
              <div className="space-y-4">
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-purple-600/20 text-purple-300 text-sm font-semibold border border-purple-500/30">
                  <Sparkles size={16} />
                  Quality Education for Everyone
                </div>
                <h1 className="text-5xl md:text-6xl font-bold leading-tight text-white">
                  Learn Smarter,
                  <span className="bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent"> Not Harder</span>
                </h1>
                <p className="text-xl text-gray-300">
                  Personalized, gamified learning that adapts to your pace. Master subjects with AI-powered guidance and earn achievements along the way.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-4">
                <Button 
                  size="lg"
                  onClick={handleGetStarted}
                  className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white"
                >
                  Start Learning
                  <ArrowRight size={20} />
                </Button>
                <Button 
                  variant="outline" 
                  size="lg"
                  className="border-gray-600 bg-gray-800/50 text-white hover:bg-gray-700/80 hover:border-gray-500"
                >
                  Watch Demo
                </Button>
              </div>

              <div className="flex items-center gap-8 pt-4">
                <div>
                  <p className="text-3xl font-bold text-white">10k+</p>
                  <p className="text-sm text-gray-400">Active Learners</p>
                </div>
                <div className="h-12 w-px bg-gray-700" />
                <div>
                  <p className="text-3xl font-bold text-white">500+</p>
                  <p className="text-sm text-gray-400">Lessons</p>
                </div>
                <div className="h-12 w-px bg-gray-700" />
                <div>
                  <p className="text-3xl font-bold text-white">98%</p>
                  <p className="text-sm text-gray-400">Success Rate</p>
                </div>
              </div>
            </div>

            <div className="relative animate-float">
              <div className="absolute inset-0 bg-gradient-to-r from-purple-600 to-pink-600 blur-3xl opacity-20 rounded-full" />
              <img
                src={heroImage}
                alt="Students learning together"
                className="relative rounded-2xl shadow-2xl w-full border border-purple-500/30"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="container mx-auto px-4 py-16">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold mb-4 text-white">Why Choose Study App?</h2>
          <p className="text-xl text-gray-300 max-w-2xl mx-auto">
            Experience learning designed for students aged 7-17 with features that make education engaging and effective
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          <Card className="p-8 hover:shadow-xl transition-all duration-300 hover:-translate-y-2 bg-gray-900/60 backdrop-blur-md border-gray-700/50">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-purple-600 to-purple-700 flex items-center justify-center mb-6 shadow-lg">
              <BookOpen size={32} className="text-white" />
            </div>
            <h3 className="text-2xl font-bold mb-4 text-white">Personalized Learning</h3>
            <p className="text-gray-300">
              AI-powered lessons that adapt to your learning style and pace, ensuring you master each concept before moving forward.
            </p>
          </Card>

          <Card className="p-8 hover:shadow-xl transition-all duration-300 hover:-translate-y-2 bg-gray-900/60 backdrop-blur-md border-gray-700/50">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-orange-500 to-orange-600 flex items-center justify-center mb-6 shadow-lg">
              <Trophy size={32} className="text-white" />
            </div>
            <h3 className="text-2xl font-bold mb-4 text-white">Gamified Experience</h3>
            <p className="text-gray-300">
              Earn badges, maintain streaks, and compete on leaderboards. Learning becomes an exciting journey of achievements.
            </p>
          </Card>

          <Card className="p-8 hover:shadow-xl transition-all duration-300 hover:-translate-y-2 bg-gray-900/60 backdrop-blur-md border-gray-700/50">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-green-500 to-green-600 flex items-center justify-center mb-6 shadow-lg">
              <Users size={32} className="text-white" />
            </div>
            <h3 className="text-2xl font-bold mb-4 text-white">AI Tutor Support</h3>
            <p className="text-gray-300">
              Get instant help with any question. Our AI tutor is available 24/7 to explain concepts and guide you through challenges.
            </p>
          </Card>
        </div>
      </section>

      {/* CTA Section */}
      <section className="container mx-auto px-4 py-16">
        <Card className="bg-gradient-to-r from-purple-600 to-pink-600 text-white p-12 text-center shadow-2xl border-purple-500/30">
          <h2 className="text-4xl font-bold mb-4">Ready to Transform Your Learning?</h2>
          <p className="text-xl opacity-90 mb-8 max-w-2xl mx-auto">
            Join thousands of students who are already achieving their academic goals with Study App
          </p>
          <Button
            size="lg"
            onClick={handleGetStarted}
            className="bg-white text-purple-600 hover:bg-gray-100 shadow-lg hover:scale-105 transition-transform"
          >
            Get Started Now
            <ArrowRight size={20} />
          </Button>
        </Card>
      </section>
      </div>
    </div>
  );
};

export default Index;
