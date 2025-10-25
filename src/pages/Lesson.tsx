import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { ArrowLeft, CheckCircle2 } from "lucide-react";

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
    <div className="min-h-screen gradient-subtle">
      {/* Header */}
      <header className="border-b bg-card/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={() => navigate("/dashboard")}>
              <ArrowLeft size={20} />
            </Button>
            <div className="flex-1">
              <div className="flex items-center justify-between mb-2">
                <h1 className="text-xl font-bold">Introduction to Mathematics</h1>
                <span className="text-sm text-muted-foreground">
                  {currentSlide + 1} / {totalSlides}
                </span>
              </div>
              <Progress value={progress} className="h-2" />
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <Card className="max-w-4xl mx-auto p-8 md:p-12 shadow-xl">
          <div className="space-y-8 min-h-[400px] flex flex-col justify-between">
            <div className="space-y-6 animate-slide-in">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-semibold">
                <CheckCircle2 size={16} />
                Slide {currentSlide + 1}
              </div>
              
              <h2 className="text-3xl md:text-4xl font-bold">
                {lessonContent[currentSlide].title}
              </h2>
              
              <div className="prose prose-lg max-w-none">
                <p className="text-lg text-muted-foreground leading-relaxed">
                  {lessonContent[currentSlide].content}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between pt-8 border-t">
              <Button
                variant="outline"
                size="lg"
                onClick={handlePrevious}
                disabled={currentSlide === 0}
              >
                Previous
              </Button>

              <Button
                variant={currentSlide === totalSlides - 1 ? "gradient" : "default"}
                size="lg"
                onClick={handleNext}
              >
                {currentSlide === totalSlides - 1 ? "Start Practice" : "Next"}
              </Button>
            </div>
          </div>
        </Card>
      </main>
    </div>
  );
}
