import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { UserButton } from "@clerk/clerk-react";
import { ArrowLeft } from "lucide-react";
import Galaxy from "@/components/Galaxy";

const questions = [
  {
    id: 1,
    question: "What is the value of x in the equation: x + 5 = 10?",
    options: ["3", "5", "10", "15"],
    correct: "5",
  },
  {
    id: 2,
    question: "Which symbol represents multiplication in algebra?",
    options: ["+", "×", "-", "÷"],
    correct: "×",
  },
  {
    id: 3,
    question: "What is 2x + 3x equal to?",
    options: ["5x", "5x²", "6x", "5"],
    correct: "5x",
  },
];

export default function Quiz() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, string>>({});
  const [showResults, setShowResults] = useState(false);

  const progress = ((currentQuestion + 1) / questions.length) * 100;
  const currentQ = questions[currentQuestion];

  const handleAnswer = (value: string) => {
    setSelectedAnswers({ ...selectedAnswers, [currentQuestion]: value });
  };

  const handleNext = () => {
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    } else {
      navigate(`/feedback/${id}`, { 
        state: { 
          answers: selectedAnswers, 
          questions 
        } 
      });
    }
  };

  const handlePrevious = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1);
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
                onClick={() => navigate(`/lesson/${id}`)}
                className="hover:bg-white/10 text-white"
              >
                <ArrowLeft size={20} />
              </Button>
              <div className="flex-1">
                <div className="flex items-center justify-between mb-2">
                  <h1 className="text-xl font-bold text-white">Practice Quiz</h1>
                  <span className="text-sm text-gray-400">
                    Question {currentQuestion + 1} / {questions.length}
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
          <Card className="max-w-3xl mx-auto p-8 md:p-12 shadow-xl bg-white/5 backdrop-blur-md border border-white/10">
            <div className="space-y-8">
              <div className="space-y-6 animate-slide-in">
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-purple-600/20 text-purple-300 text-sm font-semibold border border-purple-500/30">
                  Question {currentQuestion + 1}
                </div>
                
                <h2 className="text-2xl md:text-3xl font-bold leading-tight text-white">
                  {currentQ.question}
                </h2>

                <RadioGroup
                  value={selectedAnswers[currentQuestion] || ""}
                  onValueChange={handleAnswer}
                  className="space-y-4 pt-4"
                >
                  {currentQ.options.map((option, index) => (
                    <div
                      key={index}
                      className="flex items-center space-x-3 rounded-lg border-2 border-gray-700 p-4 cursor-pointer transition-all hover:border-purple-500 hover:bg-purple-500/10 bg-gray-900/40"
                    >
                      <RadioGroupItem value={option} id={`option-${index}`} className="border-gray-600 text-purple-500" />
                      <Label
                        htmlFor={`option-${index}`}
                        className="flex-1 cursor-pointer text-base font-medium text-white"
                      >
                        {option}
                      </Label>
                    </div>
                  ))}
                </RadioGroup>
              </div>

              <div className="flex items-center justify-between pt-8 border-t border-white/10">
                {currentQuestion > 0 ? (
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
                  disabled={!selectedAnswers[currentQuestion]}
                  className={currentQuestion === questions.length - 1 
                    ? "bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white disabled:opacity-50 disabled:cursor-not-allowed" 
                    : "bg-purple-600 hover:bg-purple-700 text-white disabled:opacity-50 disabled:cursor-not-allowed"}
                >
                  {currentQuestion === questions.length - 1 ? "Submit Quiz" : "Next Question"}
                </Button>
              </div>
            </div>
          </Card>
        </main>
      </div>
    </div>
  );
}
