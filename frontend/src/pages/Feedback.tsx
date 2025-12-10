import { useLocation, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { UserButton } from "@clerk/clerk-react";
import { CheckCircle2, XCircle, Trophy, ArrowRight } from "lucide-react";
import Galaxy from "@/components/Galaxy";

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
    <div className="min-h-screen bg-black text-white relative overflow-hidden flex items-center justify-center p-4">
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

      {/* User Button - Fixed top right */}
      <div className="fixed top-4 right-4 z-30">
        <UserButton 
          appearance={{
            elements: {
              avatarBox: "w-10 h-10"
            }
          }}
        />
      </div>

      {/* Content */}
      <Card className="relative z-10 max-w-2xl w-full p-8 md:p-12 shadow-xl space-y-8 bg-white/5 backdrop-blur-md border border-white/10">
        {/* Results Header */}
        <div className="text-center space-y-4">
          <div
            className={`inline-flex items-center justify-center w-24 h-24 rounded-full ${
              passed ? "bg-gradient-to-br from-green-500 to-emerald-500" : "bg-gradient-to-br from-orange-500 to-yellow-500"
            } shadow-lg shadow-${passed ? "green" : "orange"}-500/50`}
          >
            <Trophy size={40} className={passed ? "text-white" : "text-white"} />
          </div>
          
          <div>
            <h1 className="text-3xl md:text-4xl font-bold mb-2 text-white">
              {passed ? "Great Job!" : "Keep Practicing!"}
            </h1>
            <p className="text-lg text-gray-300">
              You scored {correctAnswers} out of {totalQuestions}
            </p>
          </div>

          <div className="inline-flex items-center justify-center px-6 py-3 rounded-full bg-purple-600/20 text-purple-300 text-4xl font-bold border border-purple-500/30">
            {percentage}%
          </div>
        </div>

        {/* Question Review */}
        <div className="space-y-4">
          <h2 className="text-xl font-bold text-white">Review Your Answers</h2>
          
          {questions.map((q: any, index: number) => {
            const userAnswer = answers[index];
            const isCorrect = userAnswer === q.correct;

            return (
              <Card key={q.id} className="p-4 space-y-3 bg-gray-900/40 backdrop-blur-md border border-gray-700/50">
                <div className="flex items-start gap-3">
                  {isCorrect ? (
                    <CheckCircle2 size={24} className="text-green-400 flex-shrink-0 mt-1" />
                  ) : (
                    <XCircle size={24} className="text-red-400 flex-shrink-0 mt-1" />
                  )}
                  <div className="flex-1 space-y-2">
                    <p className="font-semibold text-white">{q.question}</p>
                    <div className="text-sm space-y-1">
                      <p className={isCorrect ? "text-green-400" : "text-red-400"}>
                        Your answer: {userAnswer || "No answer"}
                      </p>
                      {!isCorrect && (
                        <p className="text-green-400">Correct answer: {q.correct}</p>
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
          <Card className="p-6 bg-gradient-to-r from-orange-500 to-yellow-500 text-white text-center border-none">
            <p className="text-sm opacity-90 mb-1">Points Earned</p>
            <p className="text-3xl font-bold">+{correctAnswers * 10} points</p>
          </Card>
        )}

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4">
          <Button
            variant="outline"
            size="lg"
            className="flex-1 border-gray-600 bg-gray-800/50 text-white hover:bg-gray-700/80 hover:border-gray-500"
            onClick={() => navigate("/dashboard")}
          >
            Back to Dashboard
          </Button>
          <Button
            size="lg"
            className="flex-1 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white"
            onClick={() => navigate("/dashboard")}
          >
            Continue Learning
            <ArrowRight size={18} />
          </Button>
        </div>
      </Card>
    </div>
  );
}
