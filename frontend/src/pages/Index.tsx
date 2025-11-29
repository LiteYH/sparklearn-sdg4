import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { LanguageSelector } from "@/components/LanguageSelector";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import Galaxy from "@/components/Galaxy";
import ScrollFloat from "@/components/ScrollFloat";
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
    <div className="min-h-screen bg-[#0a0a0a] text-white relative overflow-hidden">
      {/* Galaxy Background */}
      <div className="fixed inset-0 z-0">
        <Galaxy 
          mouseRepulsion={true}
          mouseInteraction={true}
          density={1.2}
          glowIntensity={0.6}
          saturation={0.8}
          hueShift={240}
          rotationSpeed={0.0}
          transparent={false}
          speed={2.0}
          twinkleIntensity={0.5}
          repulsionStrength={2}
        />
      </div>

      {/* Gradient Overlay for better readability */}
      <div className="fixed inset-0 z-[1] bg-gradient-to-b from-transparent via-black/30 to-black/50 pointer-events-none" />

      {/* Content */}
      <div className="relative z-10">
        {/* Hero Section */}
        <section className="relative overflow-hidden min-h-screen flex items-center">
          <div className="container mx-auto px-4 py-16 md:py-24 max-w-7xl">
            <div className="grid md:grid-cols-2 gap-16 items-center">
              <div className="space-y-10 animate-fade-in-up">
                <div className="space-y-8">
                  <div className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-purple-500/20 border border-purple-500/30 text-purple-300 text-base font-semibold backdrop-blur-sm hover:bg-purple-500/30 transition-all">
                    <Sparkles size={18} />
                    Quality Education for Everyone
                  </div>
                  <h1 className="text-6xl md:text-8xl font-bold leading-tight">
                    Learn Smarter,{" "}
                    <span className="bg-gradient-to-r from-purple-400 via-blue-400 to-purple-400 bg-clip-text text-transparent animate-gradient">
                      Not Harder
                    </span>
                  </h1>
                  <p className="text-2xl text-gray-300 leading-relaxed">
                    Personalized, gamified learning that adapts to your pace. Master subjects with AI-powered guidance and earn achievements along the way.
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row gap-5">
                  <Button 
                    className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white px-10 py-7 text-xl rounded-lg shadow-lg shadow-purple-500/50 transition-all hover:scale-105 hover:shadow-purple-500/70"
                    onClick={handleGetStarted}
                  >
                    Start Learning
                    <ArrowRight size={24} />
                  </Button>
                  <Button 
                    variant="outline" 
                    className="border-2 border-gray-600 hover:border-purple-500 bg-black/30 backdrop-blur-sm text-white px-10 py-7 text-xl rounded-lg transition-all hover:scale-105 hover:bg-purple-500/10"
                  >
                    Watch Demo
                  </Button>
                </div>

                <div className="flex items-center gap-10 pt-6">
                  <div className="text-center">
                    <p className="text-4xl font-bold text-white">10k+</p>
                    <p className="text-base text-gray-400">Active Learners</p>
                  </div>
                  <div className="h-14 w-px bg-gray-700" />
                  <div className="text-center">
                    <p className="text-4xl font-bold text-white">500+</p>
                    <p className="text-base text-gray-400">Lessons</p>
                  </div>
                  <div className="h-14 w-px bg-gray-700" />
                  <div className="text-center">
                    <p className="text-4xl font-bold text-white">98%</p>
                    <p className="text-base text-gray-400">Success Rate</p>
                  </div>
                </div>
              </div>

              <div className="relative animate-fade-in">
                <div className="absolute inset-0 bg-gradient-to-r from-purple-600/30 to-blue-600/30 blur-3xl opacity-50 rounded-full animate-pulse-slow" />
                <img
                  src={heroImage}
                  alt="Students learning together"
                  className="relative rounded-2xl shadow-2xl w-full border border-purple-500/20 hover:border-purple-500/40 transition-all duration-500 hover:scale-105"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="container mx-auto px-4 py-32 max-w-7xl">
          <div className="text-center mb-24">
            <ScrollFloat 
              animationDuration={0.8}
              ease="power3.out"
              scrollStart="top bottom-=20%"
              scrollEnd="center center"
              stagger={0.02}
              textClassName="text-5xl md:text-7xl font-black text-center"
            >
              Why Choose Study App?
            </ScrollFloat>
            <p className="text-2xl text-gray-300 max-w-3xl mx-auto mt-8">
              Experience learning designed for students aged 7-17 with features that make education engaging and effective
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-10">
            <Card className="p-10 bg-black/40 backdrop-blur-lg border border-purple-500/20 hover:border-purple-500/50 transition-all duration-500 hover:-translate-y-4 hover:shadow-2xl hover:shadow-purple-500/20 group scroll-reveal">
              <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-purple-600 to-blue-600 flex items-center justify-center mb-8 shadow-lg shadow-purple-500/50 group-hover:scale-110 group-hover:rotate-3 transition-all duration-500">
                <BookOpen size={40} className="text-white" />
              </div>
              <ScrollFloat
                as="h3"
                animationDuration={0.8}
                ease="power3.out"
                scrollStart="top bottom-=20%"
                scrollEnd="center center+=10%"
                stagger={0.02}
                containerClassName="mb-5"
                textClassName="text-2xl font-bold text-white"
              >
                Personalized Learning
              </ScrollFloat>
              <p className="text-base text-gray-300 leading-relaxed">
                AI-powered lessons that adapt to your learning style and pace, ensuring you master each concept before moving forward.
              </p>
            </Card>

            <Card className="p-10 bg-black/40 backdrop-blur-lg border border-orange-500/20 hover:border-orange-500/50 transition-all duration-500 hover:-translate-y-4 hover:shadow-2xl hover:shadow-orange-500/20 group scroll-reveal">
              <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-orange-600 to-yellow-600 flex items-center justify-center mb-8 shadow-lg shadow-orange-500/50 group-hover:scale-110 group-hover:rotate-3 transition-all duration-500">
                <Trophy size={40} className="text-white" />
              </div>
              <ScrollFloat
                as="h3"
                animationDuration={0.8}
                ease="power3.out"
                scrollStart="top bottom-=20%"
                scrollEnd="center center+=10%"
                stagger={0.02}
                containerClassName="mb-5"
                textClassName="text-2xl font-bold text-white"
              >
                Gamified Experience
              </ScrollFloat>
              <p className="text-base text-gray-300 leading-relaxed">
                Earn badges, maintain streaks, and compete on leaderboards. Learning becomes an exciting journey of achievements.
              </p>
            </Card>

            <Card className="p-10 bg-black/40 backdrop-blur-lg border border-green-500/20 hover:border-green-500/50 transition-all duration-500 hover:-translate-y-4 hover:shadow-2xl hover:shadow-green-500/20 group scroll-reveal">
              <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-green-600 to-teal-600 flex items-center justify-center mb-8 shadow-lg shadow-green-500/50 group-hover:scale-110 group-hover:rotate-3 transition-all duration-500">
                <Users size={40} className="text-white" />
              </div>
              <ScrollFloat
                as="h3"
                animationDuration={0.8}
                ease="power3.out"
                scrollStart="top bottom-=20%"
                scrollEnd="center center+=10%"
                stagger={0.02}
                containerClassName="mb-5"
                textClassName="text-2xl font-bold text-white"
              >
                AI Tutor Support
              </ScrollFloat>
              <p className="text-base text-gray-300 leading-relaxed">
                Get instant help with any question. Our AI tutor is available 24/7 to explain concepts and guide you through challenges.
              </p>
            </Card>
          </div>
        </section>

        {/* CTA Section */}
        <section className="container mx-auto px-4 py-32 max-w-6xl">
          <Card className="relative overflow-hidden bg-gradient-to-r from-purple-900/50 to-blue-900/50 backdrop-blur-lg border border-purple-500/30 text-white p-20 text-center shadow-2xl shadow-purple-500/20">
            <div className="absolute inset-0 bg-gradient-to-br from-purple-600/10 to-blue-600/10 animate-pulse-slow" />
            <div className="relative z-10">
              <h2 className="text-5xl md:text-6xl font-bold mb-6">Ready to Transform Your Learning?</h2>
              <p className="text-2xl text-gray-200 mb-10 max-w-3xl mx-auto">
                Join thousands of students who are already achieving their academic goals with Study App
              </p>
              <Button
                className="bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white px-12 py-7 text-xl rounded-lg shadow-lg shadow-blue-500/50 transition-all hover:scale-110 hover:shadow-blue-500/70"
                onClick={handleGetStarted}
              >
                Get Started Now
                <ArrowRight size={24} />
              </Button>
            </div>
          </Card>
        </section>

        {/* Footer Spacing */}
        <div className="h-24" />
      </div>
    </div>
  );
};

export default Index;
