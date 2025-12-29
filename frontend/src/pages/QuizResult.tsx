import { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { UserButton } from "@clerk/clerk-react";
import {
  Trophy, CheckCircle2, XCircle, Home, RotateCcw, Brain,
  TrendingUp, TrendingDown, ChevronDown, ChevronUp, Sparkles
} from "lucide-react";
import MathText from "@/components/MathText";
import { QuizResult as QuizResultType, QuizOutput } from "@/hooks/useQuizGeneration";
import confetti from 'canvas-confetti';

export default function QuizResult() {
  const navigate = useNavigate();
  const location = useLocation();

  const [quizResult, setQuizResult] = useState<QuizResultType | null>(
    location.state?.quizResult || null
  );
  const [quizData, setQuizData] = useState<QuizOutput | null>(
    location.state?.quizData || null
  );
  const [expandedQuestions, setExpandedQuestions] = useState<Set<number>>(new Set());
  const [showStrengths, setShowStrengths] = useState(true);
  const [showImprovements, setShowImprovements] = useState(true);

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

  const toggleQuestion = (questionId: number) => {
    const newExpanded = new Set(expandedQuestions);
    if (newExpanded.has(questionId)) {
      newExpanded.delete(questionId);
    } else {
      newExpanded.add(questionId);
    }
    setExpandedQuestions(newExpanded);
  };

  const expandAll = () => {
    const allIds = quizResult.question_results.map(r => r.question_id);
    setExpandedQuestions(new Set(allIds));
  };

  const collapseAll = () => {
    setExpandedQuestions(new Set());
  };

  const getScoreColor = (percentage: number) => {
    if (percentage >= 80) return 'bg-green-400';
    if (percentage >= 60) return 'bg-yellow-400';
    if (percentage >= 40) return 'bg-orange-400';
    return 'bg-red-400';
  };

  const getScoreEmoji = (percentage: number) => {
    if (percentage >= 90) return '🏆';
    if (percentage >= 80) return '⭐';
    if (percentage >= 70) return '😊';
    if (percentage >= 60) return '👍';
    if (percentage >= 40) return '💪';
    return '📚';
  };

  const getScoreMessage = (percentage: number) => {
    if (percentage >= 90) return 'OUTSTANDING!';
    if (percentage >= 80) return 'EXCELLENT!';
    if (percentage >= 70) return 'GREAT JOB!';
    if (percentage >= 60) return 'GOOD EFFORT!';
    if (percentage >= 40) return 'KEEP PRACTICING!';
    return "DON'T GIVE UP!";
  };

  const progressPercentage = (quizResult.correct_answers / quizResult.total_questions) * 100;

  return (
    <div className="min-h-screen bg-yellow-50 pb-8">
      {/* Header */}
      <header className="border-b-4 border-black bg-white sticky top-0 z-20 shadow-[0_4px_0_0_rgba(0,0,0,1)]">
        <div className="container mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3 min-w-0 flex-1">
              <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-br from-yellow-400 to-orange-400 border-4 border-black flex items-center justify-center transform -rotate-3 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] shrink-0">
                <Trophy size={20} className="text-black" />
              </div>
              <div className="min-w-0 flex-1">
                <h1 className="text-lg sm:text-2xl font-black text-black uppercase truncate">Quiz Results</h1>
                <p className="text-xs sm:text-sm font-bold text-gray-600 truncate">{quizData.quiz_title}</p>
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

      <main className="container mx-auto px-4 py-6 space-y-6 max-w-4xl">
        {/* Hero Score Section */}
        <Card className={`${getScoreColor(quizResult.percentage_score)} border-4 border-black neo-shadow-lg p-6 sm:p-8 transform -rotate-1`}>
          <div className="flex flex-col sm:flex-row items-center gap-6">
            {/* Score Circle */}
            <div className="bg-white border-4 border-black p-6 sm:p-8 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] transform rotate-2 shrink-0">
              <div className="text-5xl sm:text-7xl font-black text-black text-center">
                {quizResult.percentage_score.toFixed(0)}%
              </div>
              <div className="text-sm font-black text-center mt-2 uppercase tracking-wider">Your Score</div>
            </div>

            {/* Message & Stats */}
            <div className="text-center sm:text-left flex-1">
              <div className="text-5xl sm:text-6xl mb-2">{getScoreEmoji(quizResult.percentage_score)}</div>
              <h2 className="text-2xl sm:text-4xl font-black text-black uppercase mb-3">
                {getScoreMessage(quizResult.percentage_score)}
              </h2>
              <div className="space-y-2">
                <p className="text-sm sm:text-base font-black text-black/80">
                  {quizResult.correct_answers}/{quizResult.total_questions} questions correct
                </p>
                <p className="text-sm font-bold text-black/70">
                  {quizResult.total_marks_earned}/{quizResult.total_marks_possible} marks earned
                </p>
              </div>

              {/* Progress Bar */}
              <div className="mt-4 bg-white border-4 border-black p-2">
                <div className="h-4 bg-gray-200 border-2 border-black">
                  <div
                    className="h-full bg-black transition-all duration-1000 ease-out"
                    style={{ width: `${progressPercentage}%` }}
                  />
                </div>
              </div>
            </div>
          </div>
        </Card>

        {/* Quick Stats Grid */}
        <div className="grid grid-cols-2 gap-4">
          <Card className="bg-green-400 border-4 border-black neo-shadow p-4 transform rotate-1">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CheckCircle2 size={24} className="text-black" />
                <span className="font-black uppercase text-sm sm:text-base">Correct</span>
              </div>
              <span className="text-3xl sm:text-4xl font-black">{quizResult.correct_answers}</span>
            </div>
          </Card>

          <Card className="bg-red-400 border-4 border-black neo-shadow p-4 transform -rotate-1">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <XCircle size={24} className="text-black" />
                <span className="font-black uppercase text-sm sm:text-base">Wrong</span>
              </div>
              <span className="text-3xl sm:text-4xl font-black">{quizResult.total_questions - quizResult.correct_answers}</span>
            </div>
          </Card>
        </div>

        {/* AI Feedback */}
        <Card className="bg-gradient-to-r from-blue-400 to-purple-400 border-4 border-black neo-shadow-lg p-5 sm:p-6">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 bg-yellow-300 border-4 border-black flex items-center justify-center rounded-full shrink-0 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]">
              <Brain className="text-black" size={24} />
            </div>
            <div className="text-black flex-1">
              <h3 className="font-black uppercase mb-2 text-lg flex items-center gap-2">
                <Sparkles size={18} /> AI Feedback
              </h3>
              <p className="font-bold text-sm sm:text-base leading-relaxed">{quizResult.overall_feedback}</p>
            </div>
          </div>
        </Card>

        {/* Strengths & Areas to Improve - Collapsible */}
        {(quizResult.areas_of_strength.length > 0 || quizResult.areas_to_improve.length > 0) && (
          <div className="space-y-4">
            {/* Strengths */}
            {quizResult.areas_of_strength.length > 0 && (
              <Card className="bg-green-400 border-4 border-black neo-shadow overflow-hidden">
                <button
                  onClick={() => setShowStrengths(!showStrengths)}
                  className="w-full p-4 flex items-center justify-between touch-target"
                >
                  <div className="flex items-center gap-2">
                    <TrendingUp size={24} className="text-black" />
                    <h3 className="font-black uppercase text-base sm:text-lg">Strengths ({quizResult.areas_of_strength.length})</h3>
                  </div>
                  {showStrengths ? <ChevronUp size={24} /> : <ChevronDown size={24} />}
                </button>
                {showStrengths && (
                  <div className="px-4 pb-4 border-t-4 border-black bg-green-300">
                    <ul className="space-y-2 pt-3">
                      {quizResult.areas_of_strength.map((area, idx) => (
                        <li key={idx} className="flex items-start gap-2 font-bold text-black text-sm sm:text-base">
                          <CheckCircle2 className="shrink-0 mt-0.5" size={18} />
                          <span>{area}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </Card>
            )}

            {/* Areas to Improve */}
            {quizResult.areas_to_improve.length > 0 && (
              <Card className="bg-orange-400 border-4 border-black neo-shadow overflow-hidden">
                <button
                  onClick={() => setShowImprovements(!showImprovements)}
                  className="w-full p-4 flex items-center justify-between touch-target"
                >
                  <div className="flex items-center gap-2">
                    <TrendingDown size={24} className="text-black" />
                    <h3 className="font-black uppercase text-base sm:text-lg">Areas to Improve ({quizResult.areas_to_improve.length})</h3>
                  </div>
                  {showImprovements ? <ChevronUp size={24} /> : <ChevronDown size={24} />}
                </button>
                {showImprovements && (
                  <div className="px-4 pb-4 border-t-4 border-black bg-orange-300">
                    <ul className="space-y-2 pt-3">
                      {quizResult.areas_to_improve.map((area, idx) => (
                        <li key={idx} className="flex items-start gap-2 font-bold text-black text-sm sm:text-base">
                          <XCircle className="shrink-0 mt-0.5" size={18} />
                          <span>{area}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </Card>
            )}
          </div>
        )}

        {/* Question Review Section */}
        <Card className="bg-white border-4 border-black neo-shadow-lg overflow-hidden">
          {/* Section Header */}
          <div className="p-4 border-b-4 border-black bg-yellow-300 flex items-center justify-between flex-wrap gap-2">
            <h3 className="font-black uppercase text-lg sm:text-xl">Question Review</h3>
            <div className="flex gap-2">
              <button
                onClick={expandAll}
                className="px-3 py-1.5 bg-white border-2 border-black font-bold text-xs uppercase hover:bg-gray-100 transition-colors touch-target"
              >
                Expand All
              </button>
              <button
                onClick={collapseAll}
                className="px-3 py-1.5 bg-white border-2 border-black font-bold text-xs uppercase hover:bg-gray-100 transition-colors touch-target"
              >
                Collapse All
              </button>
            </div>
          </div>

          {/* Questions Accordion */}
          <div className="divide-y-4 divide-black">
            {quizResult.question_results.map((result) => {
              const question = quizData.questions.find(q => q.question_id === result.question_id);
              if (!question) return null;
              const isExpanded = expandedQuestions.has(result.question_id);

              return (
                <div key={result.question_id} className="transition-all">
                  {/* Accordion Header */}
                  <button
                    onClick={() => toggleQuestion(result.question_id)}
                    className={`w-full p-4 flex items-center gap-3 touch-target transition-colors ${result.is_correct ? 'bg-green-100 hover:bg-green-200' : 'bg-red-100 hover:bg-red-200'
                      }`}
                  >
                    {/* Question Number Badge */}
                    <div className={`w-10 h-10 sm:w-12 sm:h-12 border-4 border-black flex items-center justify-center font-black text-lg sm:text-xl shrink-0 ${result.is_correct ? 'bg-green-400' : 'bg-red-400'
                      }`}>
                      {result.question_id}
                    </div>

                    {/* Question Preview */}
                    <div className="flex-1 text-left min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        {result.is_correct ? (
                          <CheckCircle2 size={18} className="text-green-600 shrink-0" />
                        ) : (
                          <XCircle size={18} className="text-red-600 shrink-0" />
                        )}
                        <span className="font-black text-xs sm:text-sm uppercase">
                          {result.is_correct ? 'Correct' : 'Incorrect'}
                        </span>
                        <span className="text-xs font-bold text-gray-600">
                          {result.marks_earned}/{result.marks_possible} marks
                        </span>
                      </div>
                      <p className="text-sm font-bold text-gray-700 truncate">
                        <MathText>{question.question_text}</MathText>
                      </p>
                    </div>

                    {/* Expand Icon */}
                    <div className="shrink-0">
                      {isExpanded ? <ChevronUp size={24} /> : <ChevronDown size={24} />}
                    </div>
                  </button>

                  {/* Accordion Content */}
                  {isExpanded && (
                    <div className={`p-4 space-y-4 border-t-2 border-black ${result.is_correct ? 'bg-green-50' : 'bg-red-50'
                      }`}>
                      {/* Question Text */}
                      <div>
                        <h4 className="font-black text-xs uppercase text-gray-600 mb-2">Question:</h4>
                        <div className="font-bold text-sm sm:text-base bg-white border-2 border-black p-3">
                          <MathText>{question.question_text}</MathText>
                        </div>
                      </div>

                      {/* Options for MCQ */}
                      {question.question_type === 'multiple_choice' && question.options && (
                        <div>
                          <h4 className="font-black text-xs uppercase text-gray-600 mb-2">Options:</h4>
                          <div className="space-y-2">
                            {question.options.map((opt) => {
                              const isUserChoice = opt.option_id === result.user_answer;
                              const isCorrectAnswer = opt.option_id === result.correct_answer;
                              let optBg = 'bg-white';
                              if (isCorrectAnswer) optBg = 'bg-green-200';
                              else if (isUserChoice && !result.is_correct) optBg = 'bg-red-200';

                              return (
                                <div
                                  key={opt.option_id}
                                  className={`p-3 border-2 border-black ${optBg} flex items-start gap-2`}
                                >
                                  <span className="font-black shrink-0">{opt.option_id}.</span>
                                  <span className="font-bold text-sm"><MathText>{opt.option_text}</MathText></span>
                                  {isUserChoice && (
                                    <span className="ml-auto text-xs font-black uppercase bg-black text-white px-2 py-0.5">
                                      Your Answer
                                    </span>
                                  )}
                                  {isCorrectAnswer && (
                                    <span className="ml-auto text-xs font-black uppercase bg-green-600 text-white px-2 py-0.5">
                                      Correct
                                    </span>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {/* Open-ended Answer Display */}
                      {question.question_type === 'open_ended' && (
                        <>
                          <div>
                            <h4 className="font-black text-xs uppercase text-gray-600 mb-2">Your Answer:</h4>
                            <div className={`p-3 border-2 border-black font-bold text-sm ${result.is_correct ? 'bg-green-200' : 'bg-red-200'
                              }`}>
                              <MathText>{result.user_answer || "(No answer provided)"}</MathText>
                            </div>
                          </div>
                          {!result.is_correct && (
                            <div>
                              <h4 className="font-black text-xs uppercase text-gray-600 mb-2">Correct Answer:</h4>
                              <div className="p-3 border-2 border-black bg-green-200 font-bold text-sm">
                                <MathText>{result.correct_answer}</MathText>
                              </div>
                            </div>
                          )}
                        </>
                      )}

                      {/* AI Feedback */}
                      <div>
                        <h4 className="font-black text-xs uppercase text-gray-600 mb-2">Feedback:</h4>
                        <div className="p-3 border-2 border-black bg-blue-100 font-bold text-sm">
                          {result.ai_feedback}
                        </div>
                      </div>

                      {/* Solution Steps */}
                      {result.solution_steps && result.solution_steps.length > 0 && (
                        <div>
                          <h4 className="font-black text-xs uppercase text-gray-600 mb-2">Solution Steps:</h4>
                          <ol className="space-y-2 bg-purple-100 border-2 border-black p-3">
                            {result.solution_steps.map((step, idx) => (
                              <li key={idx} className="flex gap-2 text-sm">
                                <span className="font-black text-purple-700 shrink-0">{idx + 1}.</span>
                                <span className="font-bold"><MathText>{step}</MathText></span>
                              </li>
                            ))}
                          </ol>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </Card>

        {/* Action Buttons */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
          <Button
            onClick={() => navigate("/dashboard")}
            className="w-full touch-target bg-cyan-400 hover:bg-cyan-300 text-black border-4 border-black neo-shadow hover:shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[3px] hover:translate-y-[3px] transition-all font-black uppercase py-6 text-base sm:text-lg"
          >
            <Home className="mr-2" size={24} />
            Back to Dashboard
          </Button>
          <Button
            onClick={() => navigate("/generate-quiz")}
            className="w-full touch-target bg-yellow-400 hover:bg-yellow-300 text-black border-4 border-black neo-shadow hover:shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[3px] hover:translate-y-[3px] transition-all font-black uppercase py-6 text-base sm:text-lg"
          >
            <RotateCcw className="mr-2" size={24} />
            Take Another Quiz
          </Button>
        </div>
      </main>
    </div>
  );
}
