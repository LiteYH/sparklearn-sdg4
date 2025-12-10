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
        `${import.meta.env.VITE_API_URL || "http://localhost:8000"}/api/v1/daily-questions/today`,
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
        `${import.meta.env.VITE_API_URL || "http://localhost:8000"}/api/v1/daily-questions/submit`,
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
      <Card className="bg-gray-900/50 border-purple-500/30 backdrop-blur">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-white">
            <Sparkles className="h-5 w-5 text-purple-400" />
            Daily Math Challenge
          </CardTitle>
          <CardDescription className="text-gray-400">
            Generating your personalized question...
          </CardDescription>
        </CardHeader>
        <CardContent className="flex justify-center py-8">
          <div className="flex flex-col items-center gap-3">
            <Loader2 className="h-8 w-8 animate-spin text-purple-400" />
            <p className="text-sm text-gray-400">Creating question based on your learning progress...</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Show error state
  if (error && !question) {
    return (
      <Card className="bg-gray-900/50 border-red-500/30 backdrop-blur">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-white">
            <XCircle className="h-5 w-5 text-red-400" />
            Error Loading Question
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
          <Button
            onClick={fetchDailyQuestion}
            className="w-full mt-4 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700"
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
      <Card className="bg-gray-900/50 border-green-500/30 backdrop-blur">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-white">
            <CheckCircle2 className="h-5 w-5 text-green-400" />
            Daily Challenge Complete!
          </CardTitle>
        </CardHeader>
        <CardContent>
          <MathText className="text-gray-300">{question.question_text}</MathText>
          <p className="text-gray-400 mt-4">Come back tomorrow for a new challenge!</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-gray-900/50 border-purple-500/30 backdrop-blur">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-white">
          <Sparkles className="h-5 w-5 text-purple-400" />
          Daily Math Integration Challenge
        </CardTitle>
        <CardDescription className="text-gray-400">
          {question.topic} • {question.difficulty.charAt(0).toUpperCase() + question.difficulty.slice(1)}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Question */}
        <div className="p-4 bg-gray-800/50 rounded-lg">
          <MathText className="text-lg text-gray-100 leading-relaxed">
            {question.question_text}
          </MathText>
        </div>

        {/* Answer Input */}
        {!result && (
          <div className="space-y-2">
            <label className="text-sm text-gray-400">Your Answer:</label>
            <Input
              value={userAnswer}
              onChange={(e) => setUserAnswer(e.target.value)}
              placeholder="Enter your answer..."
              className="bg-gray-800 border-gray-700 text-white"
              disabled={loading}
            />
          </div>
        )}

        {/* Result */}
        {result && (
          <Alert className={result.is_correct ? "bg-green-900/20 border-green-500/30" : "bg-red-900/20 border-red-500/30"}>
            <div className="flex items-start gap-2">
              {result.is_correct ? (
                <CheckCircle2 className="h-5 w-5 text-green-400 mt-0.5" />
              ) : (
                <XCircle className="h-5 w-5 text-red-400 mt-0.5" />
              )}
              <div className="flex-1">
                <AlertDescription className="text-white">
                  {result.is_correct ? (
                    <>
                      <p className="font-semibold">Correct! 🎉</p>
                      <p className="text-sm text-gray-300 mt-1">
                        You earned {result.points_earned} points!
                        {result.streak_updated && " Your streak has been updated!"}
                      </p>
                    </>
                  ) : (
                    <>
                      <p className="font-semibold">Not quite right</p>
                      <p className="text-sm text-gray-300 mt-1">
                        Your answer: <MathText className="inline">{result.user_answer}</MathText>
                      </p>
                      <p className="text-sm text-gray-300">
                        Correct answer: <MathText className="inline">{result.correct_answer}</MathText>
                      </p>
                    </>
                  )}
                  {/* AI Feedback */}
                  {result.ai_feedback && (
                    <div className="mt-3 pt-3 border-t border-gray-600/30">
                      <p className="text-xs font-semibold text-purple-400 mb-1">AI Teacher Feedback:</p>
                      <MathText className="text-sm text-gray-200 italic">{result.ai_feedback}</MathText>
                    </div>
                  )}
                </AlertDescription>
              </div>
            </div>
          </Alert>
        )}

        {/* Solution Steps */}
        {showSolution && result && result.solution_steps.length > 0 && (
          <div className="space-y-2 p-4 bg-gray-800/30 rounded-lg">
            <h4 className="font-semibold text-white flex items-center gap-2">
              <Brain className="h-4 w-4 text-purple-400" />
              Solution Steps:
            </h4>
            <ol className="list-decimal list-inside space-y-2 text-gray-300 text-sm">
              {result.solution_steps.map((step, idx) => (
                <li key={idx} className="ml-2">
                  <MathText className="inline">{step}</MathText>
                </li>
              ))}
            </ol>
            {result.explanation && (
              <MathText className="text-sm text-gray-400 mt-3 italic">{result.explanation}</MathText>
            )}
          </div>
        )}

        {/* Common Mistakes */}
        {question.common_mistakes.length > 0 && (
          <div className="p-4 bg-yellow-900/10 border border-yellow-500/20 rounded-lg">
            <h4 className="font-semibold text-yellow-400 text-sm mb-2">Common Mistakes to Avoid:</h4>
            <ul className="list-disc list-inside space-y-1 text-gray-300 text-sm">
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
      <CardFooter className="flex gap-2">
        {!result ? (
          <Button
            onClick={submitAnswer}
            disabled={loading || !userAnswer.trim()}
            className="flex-1 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700"
          >
            {loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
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
            className="flex-1 bg-gray-700 hover:bg-gray-600"
          >
            Close
          </Button>
        )}
      </CardFooter>
    </Card>
  );
}
