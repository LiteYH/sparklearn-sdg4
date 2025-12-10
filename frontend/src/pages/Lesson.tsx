import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { UserButton } from "@clerk/clerk-react";
import { ArrowLeft, CheckCircle2 } from "lucide-react";
import Galaxy from "@/components/Galaxy";

export default function Lesson() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [currentSlide, setCurrentSlide] = useState(0);

  const lessonContent = [
    {
      title: "Welcome to the Lesson",
      content: "Today we'll learn about algebraic expressions. Get ready to explore the world of mathematics!",
    },
    {
      title: "What is Algebra?",
      content: "Algebra is a branch of mathematics that uses letters and symbols to represent numbers and quantities in formulas and equations.",
    },
    {
      title: "Basic Concepts",
      content: "In algebra, we use variables (like x or y) to represent unknown values. For example: x + 5 = 10. Here, x is a variable that equals 5.",
    },
    {
      title: "Practice Time!",
      content: "Now let's try some practice questions to test your understanding.",
    },
  ];

  const totalSlides = lessonContent.length;
  const progress = ((currentSlide + 1) / totalSlides) * 100;

  const handleNext = () => {
    if (currentSlide < totalSlides - 1) {
      setCurrentSlide(currentSlide + 1);
    } else {
      navigate(`/quiz/${id}`);
    }
  };

  const handlePrevious = () => {
    if (currentSlide > 0) {
      setCurrentSlide(currentSlide - 1);
    }
  };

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
            <div className="flex items-center gap-4">
              <Button 
                variant="ghost" 
                size="icon" 
                onClick={() => navigate("/dashboard")}
                className="hover:bg-white/10 text-white"
              >
                <ArrowLeft size={20} />
              </Button>
              <div className="flex-1">
                <div className="flex items-center justify-between mb-2">
                  <h1 className="text-xl font-bold text-white">Introduction to Mathematics</h1>
                  <span className="text-sm text-gray-400">
                    {currentSlide + 1} / {totalSlides}
                  </span>
                </div>
                <Progress value={progress} className="h-2 bg-gray-800" />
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

        <main className="container mx-auto px-4 py-8">
          <Card className="max-w-4xl mx-auto p-8 md:p-12 shadow-xl bg-white/5 backdrop-blur-md border border-white/10">
            <div className="space-y-8 min-h-[400px] flex flex-col justify-between">
              <div className="space-y-6 animate-slide-in">
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-purple-600/20 text-purple-300 text-sm font-semibold border border-purple-500/30">
                  <CheckCircle2 size={16} />
                  Slide {currentSlide + 1}
                </div>
                
                <h2 className="text-3xl md:text-4xl font-bold text-white">
                  {lessonContent[currentSlide].title}
                </h2>
                
                <div className="prose prose-lg max-w-none">
                  <p className="text-lg text-gray-300 leading-relaxed">
                    {lessonContent[currentSlide].content}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between pt-8 border-t border-white/10">
                {currentSlide > 0 ? (
                  <Button
                    variant="outline"
                    size="lg"
                    onClick={handlePrevious}
                    className="border-gray-600 bg-gray-800/50 text-white hover:bg-gray-700/80 hover:border-gray-500"
                  >
                    Previous
                  </Button>
                ) : (
                  <div></div>
                )}

                <Button
                  size="lg"
                  onClick={handleNext}
                  className={currentSlide === totalSlides - 1 
                    ? "bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white" 
                    : "bg-purple-600 hover:bg-purple-700 text-white"}
                >
                  {currentSlide === totalSlides - 1 ? "Start Practice" : "Next"}
                </Button>
              </div>
            </div>
          </Card>
        </main>
      </div>
    </div>
  );
}
