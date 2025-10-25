import { useLocation, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { CheckCircle2, XCircle, Trophy, ArrowRight } from "lucide-react";

export default function Feedback() {
  const navigate = useNavigate();
  const location = useLocation();
  const { answers = {}, questions = [] } = location.state || {};

  const correctAnswers = questions.filter(
    (q: any, index: number) => answers[index] === q.correct
  ).length;
  const totalQuestions = questions.length;
  const percentage = Math.round((correctAnswers / totalQuestions) * 100);
  const passed = percentage >= 70;

  return (
    <div className="min-h-screen gradient-subtle flex items-center justify-center p-4">
      <Card className="max-w-2xl w-full p-8 md:p-12 shadow-xl space-y-8">
        {/* Results Header */}
        <div className="text-center space-y-4">
          <div
            className={`inline-flex items-center justify-center w-24 h-24 rounded-full ${
              passed ? "gradient-success" : "bg-warning"
            } shadow-glow`}
          >
            <Trophy size={48} className="text-white" />
          </div>
          
          <div>
            <h1 className="text-3xl md:text-4xl font-bold mb-2">
              {passed ? "Great Job!" : "Keep Practicing!"}
            </h1>
            <p className="text-lg text-muted-foreground">
              You scored {correctAnswers} out of {totalQuestions}
            </p>
          </div>

          <div className="inline-flex items-center justify-center px-6 py-3 rounded-full bg-primary/10 text-primary text-4xl font-bold">
            {percentage}%
          </div>
        </div>

        {/* Question Review */}
        <div className="space-y-4">
          <h2 className="text-xl font-bold">Review Your Answers</h2>
          
          {questions.map((q: any, index: number) => {
            const userAnswer = answers[index];
            const isCorrect = userAnswer === q.correct;

            return (
              <Card key={q.id} className="p-4 space-y-3">
                <div className="flex items-start gap-3">
                  {isCorrect ? (
                    <CheckCircle2 size={24} className="text-success flex-shrink-0 mt-1" />
                  ) : (
                    <XCircle size={24} className="text-destructive flex-shrink-0 mt-1" />
                  )}
                  <div className="flex-1 space-y-2">
                    <p className="font-semibold">{q.question}</p>
                    <div className="text-sm space-y-1">
                      <p className={isCorrect ? "text-success" : "text-destructive"}>
                        Your answer: {userAnswer || "No answer"}
                      </p>
                      {!isCorrect && (
                        <p className="text-success">Correct answer: {q.correct}</p>
                      )}
                    </div>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>

        {/* Points Earned */}
        {passed && (
          <Card className="p-6 gradient-accent text-accent-foreground text-center">
            <p className="text-sm opacity-90 mb-1">Points Earned</p>
            <p className="text-3xl font-bold">+{correctAnswers * 10} points</p>
          </Card>
        )}

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4">
          <Button
            variant="outline"
            size="lg"
            className="flex-1"
            onClick={() => navigate("/dashboard")}
          >
            Back to Dashboard
          </Button>
          <Button
            variant="gradient"
            size="lg"
            className="flex-1"
            onClick={() => navigate("/dashboard")}
          >
            Continue Learning
            <ArrowRight size={20} />
          </Button>
        </div>
      </Card>
    </div>
  );
}
