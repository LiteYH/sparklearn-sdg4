import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { ArrowLeft } from "lucide-react";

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
    <div className="min-h-screen gradient-subtle">
      {/* Header */}
      <header className="border-b bg-card/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={() => navigate(`/lesson/${id}`)}>
              <ArrowLeft size={20} />
            </Button>
            <div className="flex-1">
              <div className="flex items-center justify-between mb-2">
                <h1 className="text-xl font-bold">Practice Quiz</h1>
                <span className="text-sm text-muted-foreground">
                  Question {currentQuestion + 1} / {questions.length}
                </span>
              </div>
              <Progress value={progress} className="h-2" />
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <Card className="max-w-3xl mx-auto p-8 md:p-12 shadow-xl">
          <div className="space-y-8">
            <div className="space-y-6 animate-slide-in">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-semibold">
                Question {currentQuestion + 1}
              </div>
              
              <h2 className="text-2xl md:text-3xl font-bold leading-tight">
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
                    className="flex items-center space-x-3 rounded-lg border-2 p-4 cursor-pointer transition-all hover:border-primary hover:bg-primary/5"
                  >
                    <RadioGroupItem value={option} id={`option-${index}`} />
                    <Label
                      htmlFor={`option-${index}`}
                      className="flex-1 cursor-pointer text-base font-medium"
                    >
                      {option}
                    </Label>
                  </div>
                ))}
              </RadioGroup>
            </div>

            <div className="flex items-center justify-between pt-8 border-t">
              <Button
                variant="outline"
                size="lg"
                onClick={handlePrevious}
                disabled={currentQuestion === 0}
              >
                Previous
              </Button>

              <Button
                variant={currentQuestion === questions.length - 1 ? "gradient" : "default"}
                size="lg"
                onClick={handleNext}
                disabled={!selectedAnswers[currentQuestion]}
              >
                {currentQuestion === questions.length - 1 ? "Submit Quiz" : "Next Question"}
              </Button>
            </div>
          </div>
        </Card>
      </main>
    </div>
  );
}
