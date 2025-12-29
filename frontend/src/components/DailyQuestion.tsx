import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Loader2, CheckCircle2, XCircle, Sparkles, Brain } from "lucide-react";
import { useAuth } from "@clerk/clerk-react";
import MathText from "@/components/MathText";

interface DailyQuestionData {
  question_text: string;
  topic: string;
  difficulty: string;
  solution_steps: string[];
  explanation: string;
  latex_expressions: string[];
  common_mistakes: string[];
  date: string;
  completed: boolean;
  correct_answer?: string;
}

interface DailyQuestionResult {
  is_correct: boolean;
  correct_answer: string;
  user_answer: string;
  solution_steps: string[];
  explanation: string;
  points_earned: number;
  streak_updated: boolean;
  ai_feedback?: string;
}

export default function DailyQuestion() {
  const { getToken } = useAuth();
  const [question, setQuestion] = useState<DailyQuestionData | null>(null);
  const [loading, setLoading] = useState(true);
  const [userAnswer, setUserAnswer] = useState("");
  const [result, setResult] = useState<DailyQuestionResult | null>(null);
  const [showSolution, setShowSolution] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchDailyQuestion = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = await getToken();
      const response = await fetch(
        `${import.meta.env.VITE_API_URL || "http://localhost:8000/api/v1"}/daily-questions/today`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error("Failed to fetch daily question");
      }

      const data = await response.json();
      setQuestion(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load question");
      console.error("Error fetching daily question:", err);
    } finally {
      setLoading(false);
    }
  };

  // Auto-fetch question on component mount
  useEffect(() => {
    fetchDailyQuestion();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const submitAnswer = async () => {
    if (!question || !userAnswer.trim()) return;

    setLoading(true);
    setError(null);
    try {
      const token = await getToken();
      const response = await fetch(
        `${import.meta.env.VITE_API_URL || "http://localhost:8000/api/v1"}/daily-questions/submit`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            user_answer: userAnswer,
            question_data: question,
          }),
        }
      );

      if (!response.ok) {
        throw new Error("Failed to submit answer");
      }

      const data = await response.json();
      setResult(data);
      setShowSolution(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to submit answer");
      console.error("Error submitting answer:", err);
    } finally {
      setLoading(false);
    }
  };

  // Show loading state while fetching question
  if (loading && !question) {
    return (
      <Card className="bg-purple-300 border-4 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-black">
            <Sparkles className="h-6 w-6 text-black" />
            <span className="font-black uppercase">Daily Math Challenge</span>
          </CardTitle>
          <CardDescription className="text-black font-bold">
            Generating your personalized question...
          </CardDescription>
        </CardHeader>
        <CardContent className="flex justify-center py-8">
          <div className="flex flex-col items-center gap-3">
            <Loader2 className="h-10 w-10 animate-spin text-black" />
            <p className="text-sm text-black font-bold">Creating question based on your learning progress...</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Show error state
  if (error && !question) {
    return (
      <Card className="bg-red-300 border-4 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-black">
            <XCircle className="h-6 w-6 text-black" />
            <span className="font-black uppercase">Error Loading Question</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Alert className="bg-white border-4 border-black font-bold text-black mb-4">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
          <Button
            onClick={fetchDailyQuestion}
            className="w-full bg-black text-white font-black uppercase border-4 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:bg-gray-800"
          >
            Try Again
          </Button>
        </CardContent>
      </Card>
    );
  }

  if (!question) {
    return null;
  }

  if (question.completed) {
    return (
      <Card className="bg-green-300 border-4 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-black">
            <CheckCircle2 className="h-6 w-6 text-black" />
            <span className="font-black uppercase">Daily Challenge Complete!</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <MathText className="text-black font-bold text-lg">{question.question_text}</MathText>
          <p className="text-black font-bold mt-4">Come back tomorrow for a new challenge!</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-purple-300 neo-border neo-shadow-lg transform rotate-1">
      <CardHeader className="p-3 sm:p-4 md:p-6">
        <CardTitle className="flex items-center gap-2 text-black">
          <Sparkles className="h-5 w-5 sm:h-6 sm:w-6 text-black" />
          <span className="font-black uppercase text-sm sm:text-base md:text-lg">Daily Math Challenge</span>
        </CardTitle>
        <CardDescription className="text-black font-bold text-xs sm:text-sm md:text-base">
          {question.topic} • {question.difficulty.charAt(0).toUpperCase() + question.difficulty.slice(1)}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3 sm:space-y-4 p-3 sm:p-4 md:p-6">
        {/* Question */}
        <div className="p-3 sm:p-4 md:p-6 bg-white neo-border neo-shadow">
          <h3 className="font-black text-black uppercase text-xs sm:text-sm mb-2">Evaluate</h3>
          <MathText className="text-lg sm:text-xl md:text-2xl text-black leading-relaxed font-bold">
            {question.question_text}
          </MathText>
        </div>

        {/* Answer Input */}
        {!result && (
          <div className="space-y-2">
            <label className="text-xs sm:text-sm text-black font-black uppercase">Your Answer:</label>
            <Input
              value={userAnswer}
              onChange={(e) => setUserAnswer(e.target.value)}
              placeholder="Enter your answer..."
              className="bg-white neo-border text-black placeholder:text-gray-500 font-bold neo-shadow"
              disabled={loading}
            />
          </div>
        )}

        {/* Result */}
        {result && (
          <div className={`p-3 sm:p-4 md:p-6 neo-border neo-shadow ${
            result.is_correct ? "bg-green-300" : "bg-red-300"
          }`}>
            <div className="flex items-start gap-2 sm:gap-3">
              {result.is_correct ? (
                <CheckCircle2 className="h-6 w-6 sm:h-7 sm:w-7 text-black flex-shrink-0" />
              ) : (
                <XCircle className="h-6 w-6 sm:h-7 sm:w-7 text-black flex-shrink-0" />
              )}
              <div className="flex-1 space-y-2 sm:space-y-3">
                {result.is_correct ? (
                  <>
                    <p className="font-black text-xl sm:text-2xl text-black uppercase">Correct! 🎉</p>
                    <p className="text-black font-bold text-sm sm:text-base md:text-lg">
                      You earned {result.points_earned} points!
                      {result.streak_updated && " Your streak has been updated!"}
                    </p>
                  </>
                ) : (
                  <>
                    <p className="font-black text-xl sm:text-2xl text-black uppercase">Not Quite Right</p>
                    <div className="space-y-2 font-bold text-black text-sm sm:text-base">
                      <p>
                        Your answer: <MathText className="inline">{result.user_answer}</MathText>
                      </p>
                      <p>
                        Correct answer: <MathText className="inline">{result.correct_answer}</MathText>
                      </p>
                    </div>
                  </>
                )}
                
                {/* AI Feedback */}
                {result.ai_feedback && (
                  <div className="mt-3 sm:mt-4 pt-3 sm:pt-4 border-t-2 sm:border-t-4 border-black">
                    <div className="flex items-center gap-2 mb-2">
                      <Brain className="h-4 w-4 sm:h-5 sm:w-5 text-black" />
                      <p className="font-black text-black uppercase text-xs sm:text-sm">AI Teacher Feedback:</p>
                    </div>
                    <MathText className="text-black font-bold text-xs sm:text-sm md:text-base">{result.ai_feedback}</MathText>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Solution Steps */}
        {showSolution && result && result.solution_steps.length > 0 && (
          <div className="space-y-2 p-3 sm:p-4 bg-blue-300 neo-border neo-shadow">
            <h4 className="font-black text-black flex items-center gap-2 uppercase text-xs sm:text-sm">
              <Brain className="h-4 w-4 sm:h-5 sm:w-5 text-black" />
              Solution Steps:
            </h4>
            <ol className="list-decimal list-inside space-y-2 text-black text-xs sm:text-sm font-bold">
              {result.solution_steps.map((step, idx) => (
                <li key={idx} className="ml-2">
                  <MathText className="inline">{step}</MathText>
                </li>
              ))}
            </ol>
            {result.explanation && (
              <MathText className="text-xs sm:text-sm text-black mt-3 font-bold">{result.explanation}</MathText>
            )}
          </div>
        )}

        {/* Common Mistakes */}
        {question.common_mistakes.length > 0 && (
          <div className="p-3 sm:p-4 bg-yellow-300 neo-border neo-shadow">
            <h4 className="font-black text-black text-xs sm:text-sm mb-2 uppercase">Common Mistakes to Avoid:</h4>
            <ul className="list-disc list-inside space-y-1 text-black text-xs sm:text-sm font-bold">
              {question.common_mistakes.map((mistake, idx) => (
                <li key={idx}>
                  <MathText className="inline">{mistake}</MathText>
                </li>
              ))}
            </ul>
          </div>
        )}

        {error && (
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}
      </CardContent>
      <CardFooter className="flex gap-2 p-3 sm:p-4 md:p-6">
        {!result ? (
          <Button
            onClick={submitAnswer}
            disabled={loading || !userAnswer.trim()}
            className="flex-1 min-h-[44px] bg-green-400 hover:bg-green-300 text-black font-black uppercase neo-border neo-shadow hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[2px] hover:translate-y-[2px] transition-all disabled:opacity-50 disabled:cursor-not-allowed text-xs sm:text-sm md:text-base"
          >
            {loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 sm:h-5 sm:w-5 animate-spin" />
                Submitting...
              </>
            ) : (
              "Submit Answer"
            )}
          </Button>
        ) : (
          <Button
            onClick={() => {
              setQuestion(null);
              setUserAnswer("");
              setResult(null);
              setShowSolution(false);
            }}
            className="flex-1 min-h-[44px] bg-red-400 hover:bg-red-300 text-black font-black uppercase neo-border neo-shadow hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[2px] hover:translate-y-[2px] transition-all text-xs sm:text-sm md:text-base"
          >
            Close
          </Button>
        )}
      </CardFooter>
    </Card>
  );
}
