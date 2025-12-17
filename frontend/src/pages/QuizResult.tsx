import { useEffect, useState } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { UserButton } from "@clerk/clerk-react";
import { 
  Trophy, Star, TrendingUp, TrendingDown, CheckCircle2, 
  XCircle, Award, Zap, Home, RotateCcw, ChevronDown, ChevronUp
} from "lucide-react";
import MathText from "@/components/MathText";
import { QuizResult as QuizResultType, QuizOutput, QuestionResult } from "@/hooks/useQuizGeneration";
import confetti from 'canvas-confetti';

export default function QuizResult() {
  const navigate = useNavigate();
  const location = useLocation();
  const { quizId } = useParams<{ quizId: string }>();
  
  const [quizResult, setQuizResult] = useState<QuizResultType | null>(
    location.state?.quizResult || null
  );
  const [quizData, setQuizData] = useState<QuizOutput | null>(
    location.state?.quizData || null
  );
  const [selectedQuestion, setSelectedQuestion] = useState<number | null>(null);

  useEffect(() => {
    if (!quizResult || !quizData) {
      navigate("/dashboard");
      return;
    }

    // Trigger confetti for good scores
    if (quizResult.percentage_score >= 70) {
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 }
      });
    }
  }, [quizResult, quizData, navigate]);

  if (!quizResult || !quizData) {
    return null;
  }

  const getScoreColor = (percentage: number) => {
    if (percentage >= 80) return 'bg-green-400';
    if (percentage >= 60) return 'bg-yellow-400';
    return 'bg-red-400';
  };

  const getScoreEmoji = (percentage: number) => {
    if (percentage >= 90) return '🏆';
    if (percentage >= 80) return '⭐';
    if (percentage >= 70) return '😊';
    if (percentage >= 60) return '👍';
    return '💪';
  };

  const getScoreMessage = (percentage: number) => {
    if (percentage >= 90) return 'OUTSTANDING!';
    if (percentage >= 80) return 'EXCELLENT!';
    if (percentage >= 70) return 'GREAT JOB!';
    if (percentage >= 60) return 'GOOD EFFORT!';
    if (percentage >= 40) return 'KEEP PRACTICING!';
    return 'DON\'T GIVE UP!';
  };

  const selectedQuestionData = selectedQuestion !== null 
    ? {
        result: quizResult.question_results.find(r => r.question_id === selectedQuestion),
        question: quizData.questions.find(q => q.question_id === selectedQuestion)
      }
    : null;

  return (
    <div className="h-screen bg-gradient-to-br from-purple-100 via-pink-100 to-orange-100 flex flex-col overflow-hidden">
      {/* Header */}
      <header className="border-b-4 border-black bg-white shadow-[0px_8px_0px_0px_rgba(0,0,0,1)] shrink-0">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-gradient-to-br from-yellow-400 to-orange-400 border-4 border-black flex items-center justify-center transform -rotate-3 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
                <Trophy size={24} className="text-black" />
              </div>
              <div>
                <h1 className="text-2xl font-black text-black uppercase">Quiz Results</h1>
                <p className="text-sm font-bold text-gray-600">{quizData.quiz_title}</p>
              </div>
            </div>
            <UserButton 
              appearance={{
                elements: {
                  avatarBox: "w-10 h-10 border-4 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]"
                }
              }}
            />
          </div>
        </div>
      </header>

      {/* Main Content - Full Width Grid */}
      <div className="flex-1 overflow-hidden px-6 py-6">
        <div className="h-full grid grid-cols-12 gap-4">
          
          {/* Left Column - Score & Stats */}
          <div className="col-span-3 flex flex-col gap-4 overflow-y-auto">
            {/* Main Score Card */}
            <Card className={`${getScoreColor(quizResult.percentage_score)} border-4 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] p-6 shrink-0`}>
              <div className="text-center space-y-3">
                <div className="text-6xl">{getScoreEmoji(quizResult.percentage_score)}</div>
                <h2 className="text-2xl font-black text-black uppercase leading-tight">
                  {getScoreMessage(quizResult.percentage_score)}
                </h2>
                <div className="bg-white border-4 border-black p-4 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
                  <div className="text-5xl font-black text-black">{quizResult.percentage_score.toFixed(0)}%</div>
                  <div className="text-sm font-bold mt-1">YOUR SCORE</div>
                </div>
              </div>
            </Card>

            {/* Stats */}
            <Card className="bg-white border-4 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] p-4 shrink-0">
              <h3 className="font-black uppercase mb-3 text-lg">Stats</h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between bg-green-400 border-4 border-black p-3">
                  <span className="font-black flex items-center gap-2">
                    <CheckCircle2 size={18} />
                    CORRECT
                  </span>
                  <span className="text-2xl font-black">{quizResult.correct_answers}</span>
                </div>
                <div className="flex items-center justify-between bg-red-400 border-4 border-black p-3">
                  <span className="font-black flex items-center gap-2">
                    <XCircle size={18} />
                    INCORRECT
                  </span>
                  <span className="text-2xl font-black">{quizResult.total_questions - quizResult.correct_answers}</span>
                </div>
                <div className="flex items-center justify-between bg-blue-400 border-4 border-black p-3">
                  <span className="font-black">MARKS</span>
                  <span className="text-2xl font-black">{quizResult.total_marks_earned}/{quizResult.total_marks_possible}</span>
                </div>
              </div>
            </Card>

            {/* Actions */}
            <div className="space-y-3 shrink-0">
              <Button
                onClick={() => navigate("/dashboard")}
                className="w-full h-14 bg-cyan-400 hover:bg-cyan-300 text-black border-4 border-black shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] hover:shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[3px] hover:translate-y-[3px] transition-all font-black uppercase"
              >
                <Home className="mr-2" size={20} />
                Dashboard
              </Button>
              <Button
                onClick={() => navigate("/generate-quiz")}
                className="w-full h-14 bg-yellow-400 hover:bg-yellow-300 text-black border-4 border-black shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] hover:shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[3px] hover:translate-y-[3px] transition-all font-black uppercase"
              >
                <RotateCcw className="mr-2" size={20} />
                New Quiz
              </Button>
            </div>
          </div>

          {/* Middle Column - Questions List */}
          <div className="col-span-4 flex flex-col gap-4 overflow-hidden">
            <Card className="bg-white border-4 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] p-4 shrink-0">
              <h3 className="text-xl font-black uppercase">Questions</h3>
              <p className="text-sm font-bold text-gray-600">Click to view details</p>
            </Card>
            
            <div className="flex-1 overflow-y-auto space-y-3 pr-2">
              {quizResult.question_results.map((result) => {
                const question = quizData.questions.find(q => q.question_id === result.question_id);
                if (!question) return null;

                return (
                  <button
                    key={result.question_id}
                    onClick={() => setSelectedQuestion(result.question_id)}
                    className={`w-full text-left border-4 border-black shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] hover:shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[3px] hover:translate-y-[3px] transition-all p-4 ${
                      result.is_correct ? 'bg-green-400' : 'bg-red-400'
                    } ${selectedQuestion === result.question_id ? 'ring-4 ring-black ring-offset-4' : ''}`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 border-4 border-black bg-white flex items-center justify-center font-black text-xl shrink-0">
                        {result.question_id}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="font-black text-sm uppercase mb-1">Question {result.question_id}</div>
                        <div className="text-xs font-bold text-black/80 truncate">
                          <MathText>{question.question_text}</MathText>
                        </div>
                        <div className="flex items-center gap-2 mt-2">
                          {result.is_correct ? (
                            <CheckCircle2 size={16} className="text-green-800" />
                          ) : (
                            <XCircle size={16} className="text-red-800" />
                          )}
                          <span className="text-xs font-black">{result.marks_earned}/{result.marks_possible} marks</span>
                        </div>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Column - Question Details & Feedback */}
          <div className="col-span-5 flex flex-col gap-4 overflow-hidden">
            {/* AI Feedback */}
            <Card className="bg-gradient-to-r from-blue-400 to-purple-400 border-4 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] p-4 shrink-0">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 bg-yellow-300 border-4 border-black flex items-center justify-center rounded-full shrink-0">
                  <Zap className="text-black" size={20} />
                </div>
                <div className="text-black flex-1">
                  <h3 className="font-black uppercase mb-2">AI Feedback</h3>
                  <p className="font-bold text-sm leading-tight">{quizResult.overall_feedback}</p>
                </div>
              </div>
            </Card>

            {/* Strengths & Improvements */}
            <div className="grid grid-cols-2 gap-4 shrink-0">
              {quizResult.areas_of_strength.length > 0 && (
                <Card className="bg-green-400 border-4 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <TrendingUp className="text-black" size={20} />
                    <h3 className="font-black uppercase text-sm">Strengths</h3>
                  </div>
                  <ul className="space-y-1">
                    {quizResult.areas_of_strength.slice(0, 3).map((area, idx) => (
                      <li key={idx} className="flex items-start gap-1 font-bold text-black text-xs">
                        <CheckCircle2 className="shrink-0 mt-0.5" size={14} />
                        <span className="line-clamp-2">{area}</span>
                      </li>
                    ))}
                  </ul>
                </Card>
              )}

              {quizResult.areas_to_improve.length > 0 && (
                <Card className="bg-orange-400 border-4 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <TrendingDown className="text-black" size={20} />
                    <h3 className="font-black uppercase text-sm">Improve</h3>
                  </div>
                  <ul className="space-y-1">
                    {quizResult.areas_to_improve.slice(0, 3).map((area, idx) => (
                      <li key={idx} className="flex items-start gap-1 font-bold text-black text-xs">
                        <XCircle className="shrink-0 mt-0.5" size={14} />
                        <span className="line-clamp-2">{area}</span>
                      </li>
                    ))}
                  </ul>
                </Card>
              )}
            </div>

            {/* Question Detail Panel */}
            <Card className="flex-1 bg-white border-4 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] overflow-hidden flex flex-col">
              {selectedQuestionData ? (
                <>
                  <div className="p-4 border-b-4 border-black bg-yellow-300 shrink-0">
                    <h3 className="font-black uppercase">Question {selectedQuestion} Details</h3>
                  </div>
                  <div className="flex-1 overflow-y-auto p-4 space-y-4">
                    {/* Question */}
                    <div>
                      <h4 className="font-black text-xs uppercase text-gray-600 mb-1">Question:</h4>
                      <div className="font-bold text-sm bg-gray-50 border-2 border-black p-3">
                        <MathText>{selectedQuestionData.question?.question_text}</MathText>
                      </div>
                    </div>

                    {/* Your Answer */}
                    <div>
                      <h4 className="font-black text-xs uppercase text-gray-600 mb-1">Your Answer:</h4>
                      <div className={`p-3 border-4 border-black font-bold text-sm ${
                        selectedQuestionData.result?.is_correct ? 'bg-green-200' : 'bg-red-200'
                      }`}>
                        <MathText>{selectedQuestionData.result?.user_answer || "(No answer)"}</MathText>
                      </div>
                    </div>

                    {/* Correct Answer */}
                    {!selectedQuestionData.result?.is_correct && (
                      <div>
                        <h4 className="font-black text-xs uppercase text-gray-600 mb-1">Correct Answer:</h4>
                        <div className="p-3 border-4 border-black bg-green-200 font-bold text-sm">
                          <MathText>{selectedQuestionData.result?.correct_answer}</MathText>
                        </div>
                      </div>
                    )}

                    {/* AI Feedback */}
                    <div>
                      <h4 className="font-black text-xs uppercase text-gray-600 mb-1">Feedback:</h4>
                      <div className="p-3 border-4 border-black bg-blue-100 font-bold text-sm">
                        {selectedQuestionData.result?.ai_feedback}
                      </div>
                    </div>

                    {/* Solution Steps */}
                    {selectedQuestionData.result?.solution_steps.length > 0 && (
                      <div>
                        <h4 className="font-black text-xs uppercase text-gray-600 mb-1">Solution:</h4>
                        <ol className="space-y-2 bg-purple-50 border-4 border-black p-3">
                          {selectedQuestionData.result.solution_steps.map((step, idx) => (
                            <li key={idx} className="flex gap-2 text-sm">
                              <span className="font-black text-purple-600">{idx + 1}.</span>
                              <span className="font-bold"><MathText>{step}</MathText></span>
                            </li>
                          ))}
                        </ol>
                      </div>
                    )}
                  </div>
                </>
              ) : (
                <div className="flex-1 flex items-center justify-center p-8 text-center">
                  <div>
                    <div className="text-6xl mb-4">👈</div>
                    <p className="font-black uppercase text-gray-400">Select a question to view details</p>
                  </div>
                </div>
              )}
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
