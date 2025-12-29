import { useState, useEffect, useRef } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { UserButton } from "@clerk/clerk-react";
import { 
  ArrowLeft, ArrowRight, Check, Upload, X, FileText, 
  Image as ImageIcon, AlertCircle, Clock, Target, Loader2, Brain, Sparkles 
} from "lucide-react";
import MathText from "@/components/MathText";
import { useUser } from "@clerk/clerk-react";
import { useQuizGeneration, QuizOutput, QuestionOutput, Answer } from "@/hooks/useQuizGeneration";

export default function TakeQuiz() {
  const navigate = useNavigate();
  const location = useLocation();
  const { quizId } = useParams<{ quizId: string }>();
  const { user } = useUser();
  const { submitQuiz, submitQuizWithFiles, isLoading } = useQuizGeneration();

  const [quizData, setQuizData] = useState<QuizOutput | null>(
    location.state?.quizData || null
  );
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [uploadedFiles, setUploadedFiles] = useState<Record<number, File>>({});
  const [startTime] = useState(Date.now());
  const [showWarning, setShowWarning] = useState(false);
  
  const fileInputRefs = useRef<Record<number, HTMLInputElement | null>>({});

  useEffect(() => {
    if (!quizData && quizId) {
      // Could fetch quiz data here if needed
      navigate("/dashboard");
    }
  }, [quizData, quizId, navigate]);

  if (!quizData) {
    return null;
  }

  const currentQuestion = quizData.questions[currentQuestionIndex];
  const progress = ((currentQuestionIndex + 1) / quizData.total_questions) * 100;
  const isLastQuestion = currentQuestionIndex === quizData.total_questions - 1;
  const hasAnswer = currentQuestion.question_id in answers;

  const handleAnswerChange = (value: string) => {
    setAnswers(prev => ({
      ...prev,
      [currentQuestion.question_id]: value
    }));
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (files && files[0]) {
      const file = files[0];
      
      // Validate file type
      const allowedTypes = ['application/pdf', 'image/jpeg', 'image/jpg', 'image/png'];
      if (!allowedTypes.includes(file.type)) {
        alert('Please upload only PDF, JPG, or PNG files');
        return;
      }
      
      // Validate file size (10MB)
      if (file.size > 10 * 1024 * 1024) {
        alert('File size must be less than 10MB');
        return;
      }

      setUploadedFiles(prev => ({
        ...prev,
        [currentQuestion.question_id]: file
      }));

      // Auto-fill answer field with file name
      if (!answers[currentQuestion.question_id]) {
        handleAnswerChange(`See uploaded file: ${file.name}`);
      }
    }
  };

  const removeFile = (questionId: number) => {
    setUploadedFiles(prev => {
      const newFiles = { ...prev };
      delete newFiles[questionId];
      return newFiles;
    });
  };

  const handleNext = () => {
    if (!hasAnswer) {
      setShowWarning(true);
      return;
    }
    setShowWarning(false);
    
    if (currentQuestionIndex < quizData.total_questions - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
    }
  };

  const handlePrevious = () => {
    setShowWarning(false);
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(prev => prev - 1);
    }
  };

  const handleSubmitQuiz = async () => {
    // Check if all questions are answered
    const unansweredQuestions = quizData.questions
      .filter(q => !(q.question_id in answers))
      .map(q => q.question_id);

    if (unansweredQuestions.length > 0) {
      const confirm = window.confirm(
        `You have ${unansweredQuestions.length} unanswered question(s). Submit anyway?`
      );
      if (!confirm) return;
    }

    if (!user?.id || !quizId) {
      alert("Error: Missing user ID or quiz ID");
      return;
    }

    // Calculate time taken
    const timeTakenMinutes = Math.round((Date.now() - startTime) / 60000);

    // Prepare answers array with file indices
    const answersArray: Answer[] = [];
    const filesArray: File[] = [];
    let fileIndex = 0;

    quizData.questions.forEach(question => {
      const answer: Answer = {
        question_id: question.question_id,
        user_answer: answers[question.question_id] || "",
      };

      // If there's a file for this question, add file_index
      if (uploadedFiles[question.question_id]) {
        answer.file_index = fileIndex;
        filesArray.push(uploadedFiles[question.question_id]);
        fileIndex++;
      }

      answersArray.push(answer);
    });

    // Submit quiz
    let result;
    if (filesArray.length > 0) {
      result = await submitQuizWithFiles(quizId, user.id, answersArray, filesArray);
    } else {
      result = await submitQuiz(quizId, user.id, answersArray);
    }

    if (result) {
      // Navigate to results page
      navigate(`/quiz/result/${quizId}`, {
        state: { 
          quizResult: result,
          quizData: quizData,
          timeTaken: timeTakenMinutes
        }
      });
    }
  };

  const getQuestionIcon = (type: string) => {
    switch (type) {
      case 'multiple_choice':
        return '📝';
      case 'open_ended':
        return '✍️';
      case 'true_false':
        return '✓✗';
      default:
        return '❓';
    }
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy':
        return 'bg-green-400';
      case 'medium':
        return 'bg-yellow-400';
      case 'hard':
        return 'bg-red-400';
      default:
        return 'bg-gray-400';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-100 via-purple-100 to-pink-100">
      {/* Loading Overlay - Neo Brutalism */}
      {isLoading && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <Card className="bg-gradient-to-br from-yellow-400 via-orange-400 to-pink-400 border-4 sm:border-8 border-black neo-shadow-lg p-6 sm:p-8 md:p-12 max-w-md animate-pulse w-full">
            <div className="text-center space-y-4 sm:space-y-6">
              <div className="flex justify-center gap-2 sm:gap-3">
                <div className="w-12 h-12 sm:w-14 sm:h-14 md:w-16 md:h-16 bg-white neo-border rounded-full flex items-center justify-center animate-bounce neo-shadow">
                  <Brain className="text-black w-6 h-6 sm:w-7 sm:h-7 md:w-8 md:h-8" />
                </div>
                <div className="w-12 h-12 sm:w-14 sm:h-14 md:w-16 md:h-16 bg-white neo-border rounded-full flex items-center justify-center animate-bounce neo-shadow" style={{ animationDelay: '0.2s' }}>
                  <Sparkles className="text-black w-6 h-6 sm:w-7 sm:h-7 md:w-8 md:h-8" />
                </div>
                <div className="w-12 h-12 sm:w-14 sm:h-14 md:w-16 md:h-16 bg-white neo-border rounded-full flex items-center justify-center animate-bounce neo-shadow" style={{ animationDelay: '0.4s' }}>
                  <Loader2 className="text-black animate-spin w-6 h-6 sm:w-7 sm:h-7 md:w-8 md:h-8" />
                </div>
              </div>
              <div className="bg-white neo-border p-4 sm:p-6 neo-shadow-lg">
                <h2 className="text-xl sm:text-2xl md:text-3xl font-black uppercase text-black mb-2">
                  Analyzing Your Answers
                </h2>
                <p className="font-bold text-sm sm:text-base md:text-lg text-gray-700">
                  AI is grading your quiz and preparing personalized feedback...
                </p>
              </div>
              <div className="flex gap-2 justify-center">
                <div className="w-3 h-3 sm:w-4 sm:h-4 bg-white border-2 border-black rounded-full animate-ping"></div>
                <div className="w-3 h-3 sm:w-4 sm:h-4 bg-white border-2 border-black rounded-full animate-ping" style={{ animationDelay: '0.2s' }}></div>
                <div className="w-3 h-3 sm:w-4 sm:h-4 bg-white border-2 border-black rounded-full animate-ping" style={{ animationDelay: '0.4s' }}></div>
              </div>
            </div>
          </Card>
        </div>
      )}
      
      {/* Header */}
      <header className="border-b-2 sm:border-b-4 border-black bg-white sticky top-0 z-20 neo-shadow-lg">
        <div className="container mx-auto px-4 py-3 sm:py-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 sm:gap-4 flex-1 min-w-0">
              <Button 
                size="icon" 
                onClick={() => {
                  const confirm = window.confirm("Are you sure you want to leave? Your progress will be lost.");
                  if (confirm) navigate("/dashboard");
                }}
                className="w-9 h-9 sm:w-10 sm:h-10 flex-shrink-0 bg-red-400 hover:bg-red-300 text-black border-2 sm:border-4 border-black neo-shadow hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[2px] hover:translate-y-[2px] transition-all"
              >
                <ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5" />
              </Button>
              <div className="flex-1 min-w-0">
                <h1 className="text-sm sm:text-base md:text-xl font-black text-black uppercase truncate">{quizData.quiz_title}</h1>
                <div className="flex items-center gap-2 sm:gap-4 text-xs sm:text-sm font-bold text-gray-600 flex-wrap">
                  <span className="flex items-center gap-1">
                    <Target className="w-3 h-3 sm:w-4 sm:h-4" />
                    <span className="hidden xs:inline">Question </span>{currentQuestionIndex + 1} / {quizData.total_questions}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3 sm:w-4 sm:h-4" />
                    ~{quizData.estimated_duration_minutes} min
                  </span>
                </div>
              </div>
            </div>
            <UserButton 
              appearance={{
                elements: {
                  avatarBox: "w-8 h-8 sm:w-10 sm:h-10 border-2 sm:border-4 border-black neo-shadow"
                }
              }}
            />
          </div>
          <div className="mt-3 sm:mt-4">
            <Progress 
              value={progress} 
              className="h-2 sm:h-3 neo-border neo-shadow"
            />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-4 sm:py-6 md:py-8">
        <div className="max-w-4xl mx-auto space-y-4 sm:space-y-6">
          {/* Question Card */}
          <Card className="bg-white neo-border neo-shadow-lg p-4 sm:p-6 md:p-8">
            {/* Question Header */}
            <div className="flex items-start gap-2 sm:gap-4 mb-4 sm:mb-6 flex-wrap">
              <div className={`${getDifficultyColor(currentQuestion.difficulty)} neo-border px-3 py-1 sm:px-4 sm:py-2 font-black uppercase text-xs sm:text-sm neo-shadow`}>
                {currentQuestion.difficulty}
              </div>
              <div className="bg-purple-400 neo-border px-3 py-1 sm:px-4 sm:py-2 font-black uppercase text-xs sm:text-sm neo-shadow">
                {currentQuestion.marks} MARKS
              </div>
              <div className="flex-1" />
              <div className="text-2xl sm:text-3xl md:text-4xl">{getQuestionIcon(currentQuestion.question_type)}</div>
            </div>

            {/* Topic Badge */}
            <div className="mb-3 sm:mb-4">
              <span className="inline-block bg-cyan-400 neo-border px-2 py-1 sm:px-3 font-black text-xs uppercase neo-shadow">
                {currentQuestion.topic}
              </span>
            </div>

            {/* Question Text */}
            <div className="mb-6 sm:mb-8">
              <h2 className="text-lg sm:text-xl md:text-2xl font-black mb-3 sm:mb-4 text-black">
                Question {currentQuestion.question_id}:
              </h2>
              <div className="text-base sm:text-lg font-bold text-gray-800 leading-relaxed">
                <MathText>{currentQuestion.question_text}</MathText>
              </div>
            </div>

            {/* Answer Section */}
            <div className="space-y-3 sm:space-y-4">
              {currentQuestion.question_type === 'multiple_choice' && currentQuestion.options && (
                <RadioGroup 
                  value={answers[currentQuestion.question_id] || ""} 
                  onValueChange={handleAnswerChange}
                >
                  <div className="space-y-2 sm:space-y-3">
                    {currentQuestion.options.map((option) => (
                      <Label
                        key={option.option_id}
                        htmlFor={`option-${option.option_id}`}
                        className={`
                          flex items-start gap-3 sm:gap-4 p-3 sm:p-4 neo-border cursor-pointer touch-target
                          neo-shadow
                          hover:shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]
                          hover:translate-x-[3px] hover:translate-y-[3px]
                          transition-all
                          ${answers[currentQuestion.question_id] === option.option_id
                            ? 'bg-green-400' 
                            : 'bg-white hover:bg-gray-50'
                          }
                        `}
                      >
                        <RadioGroupItem 
                          value={option.option_id} 
                          id={`option-${option.option_id}`}
                          className="mt-1 border-2 border-black"
                        />
                        <div className="flex-1">
                          <span className="font-black text-base sm:text-lg mr-2">{option.option_id}.</span>
                          <span className="font-bold text-sm sm:text-base text-gray-800">
                            <MathText>{option.option_text}</MathText>
                          </span>
                        </div>
                      </Label>
                    ))}
                  </div>
                </RadioGroup>
              )}

              {currentQuestion.question_type === 'true_false' && (
                <RadioGroup 
                  value={answers[currentQuestion.question_id] || ""} 
                  onValueChange={handleAnswerChange}
                >
                  <div className="grid grid-cols-1 xs:grid-cols-2 gap-3 sm:gap-4">
                    {['True', 'False'].map((option) => (
                      <Label
                        key={option}
                        htmlFor={`tf-${option}`}
                        className={`
                          flex items-center justify-center gap-2 sm:gap-3 p-4 sm:p-6 neo-border cursor-pointer touch-target
                          neo-shadow
                          hover:shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]
                          hover:translate-x-[3px] hover:translate-y-[3px]
                          transition-all
                          ${answers[currentQuestion.question_id] === option
                            ? option === 'True' ? 'bg-green-400' : 'bg-red-400'
                            : 'bg-white hover:bg-gray-50'
                          }
                        `}
                      >
                        <RadioGroupItem 
                          value={option} 
                          id={`tf-${option}`}
                          className="border-2 border-black"
                        />
                        <span className="font-black text-lg sm:text-xl uppercase">{option}</span>
                      </Label>
                    ))}
                  </div>
                </RadioGroup>
              )}

              {currentQuestion.question_type === 'open_ended' && (
                <div className="space-y-3 sm:space-y-4">
                  <Textarea
                    value={answers[currentQuestion.question_id] || ""}
                    onChange={(e) => handleAnswerChange(e.target.value)}
                    placeholder="Type your answer here... Show your working steps!"
                    className="min-h-[150px] sm:min-h-[200px] neo-border neo-shadow font-bold text-sm sm:text-base resize-none focus:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] transition-all"
                  />

                  {/* File Upload */}
                  <div className="space-y-2 sm:space-y-3">
                    <div className="flex items-center gap-2 font-black text-xs sm:text-sm uppercase text-gray-600">
                      <Upload className="w-4 h-4" />
                      Upload your working (Optional)
                    </div>
                    
                    <input
                      ref={(el) => fileInputRefs.current[currentQuestion.question_id] = el}
                      type="file"
                      accept=".pdf,.jpg,.jpeg,.png"
                      onChange={handleFileUpload}
                      className="hidden"
                    />

                    {uploadedFiles[currentQuestion.question_id] ? (
                      <Card className="bg-green-100 neo-border neo-shadow p-3 sm:p-4">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
                            {uploadedFiles[currentQuestion.question_id].type === 'application/pdf' ? (
                              <FileText className="text-red-600 flex-shrink-0" size={20} />
                            ) : (
                              <ImageIcon className="text-blue-600 flex-shrink-0" size={20} />
                            )}
                            <div className="min-w-0">
                              <p className="font-black text-xs sm:text-sm truncate">
                                {uploadedFiles[currentQuestion.question_id].name}
                              </p>
                              <p className="text-xs font-bold text-gray-600">
                                {(uploadedFiles[currentQuestion.question_id].size / 1024).toFixed(2)} KB
                              </p>
                            </div>
                          </div>
                          <Button
                            size="icon"
                            onClick={() => removeFile(currentQuestion.question_id)}
                            className="w-9 h-9 flex-shrink-0 bg-red-400 hover:bg-red-300 text-black neo-border neo-shadow hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] transition-all"
                          >
                            <X className="w-4 h-4" />
                          </Button>
                        </div>
                      </Card>
                    ) : (
                      <Button
                        onClick={() => fileInputRefs.current[currentQuestion.question_id]?.click()}
                        className="w-full min-h-[60px] sm:h-20 bg-white hover:bg-gray-100 text-black neo-border border-dashed neo-shadow hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[2px] hover:translate-y-[2px] transition-all"
                      >
                        <Upload className="mr-2 w-4 h-4 sm:w-5 sm:h-5" />
                        <span className="font-black text-xs sm:text-sm">Upload PDF, JPG, or PNG (Max 10MB)</span>
                      </Button>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Warning for unanswered */}
            {showWarning && !hasAnswer && (
              <Card className="mt-4 sm:mt-6 bg-yellow-400 neo-border neo-shadow p-3 sm:p-4">
                <div className="flex items-center gap-2 sm:gap-3">
                  <AlertCircle className="text-black flex-shrink-0 w-5 h-5 sm:w-6 sm:h-6" />
                  <p className="font-black text-black text-xs sm:text-sm md:text-base">Please answer this question before proceeding!</p>
                </div>
              </Card>
            )}
          </Card>

          {/* Navigation Buttons */}
          <div className="flex items-center justify-between gap-3 sm:gap-4">
            <Button
              onClick={handlePrevious}
              disabled={currentQuestionIndex === 0}
              className="flex-1 h-12 sm:h-14 md:h-16 bg-cyan-400 hover:bg-cyan-300 text-black neo-border neo-shadow hover:shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[3px] hover:translate-y-[3px] transition-all disabled:opacity-50 disabled:cursor-not-allowed font-black uppercase text-sm sm:text-base md:text-lg"
            >
              <ArrowLeft className="mr-1 sm:mr-2 w-4 h-4 sm:w-5 sm:h-5" />
              <span className="hidden xs:inline">Previous</span>
              <span className="xs:hidden">Prev</span>
            </Button>

            {isLastQuestion ? (
              <Button
                onClick={handleSubmitQuiz}
                disabled={isLoading}
                className="flex-1 h-12 sm:h-14 md:h-16 bg-green-400 hover:bg-green-300 text-black neo-border neo-shadow hover:shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[3px] hover:translate-y-[3px] transition-all disabled:opacity-50 font-black uppercase text-sm sm:text-base md:text-lg"
              >
                <Check className="mr-1 sm:mr-2 w-4 h-4 sm:w-5 sm:h-5" />
                {isLoading ? 'Submitting...' : 'Submit Quiz'}
              </Button>
            ) : (
              <Button
                onClick={handleNext}
                className="flex-1 h-12 sm:h-14 md:h-16 bg-yellow-400 hover:bg-yellow-300 text-black neo-border neo-shadow hover:shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[3px] hover:translate-y-[3px] transition-all font-black uppercase text-sm sm:text-base md:text-lg"
              >
                Next
                <ArrowRight className="ml-1 sm:ml-2 w-4 h-4 sm:w-5 sm:h-5" />
              </Button>
            )}
          </div>

          {/* Question Progress Overview */}
          <Card className="bg-white neo-border neo-shadow p-3 sm:p-4">
            <h3 className="font-black uppercase text-xs sm:text-sm mb-2 sm:mb-3">Question Progress</h3>
            <div className="flex flex-wrap gap-2">
              {quizData.questions.map((q, idx) => (
                <button
                  key={q.question_id}
                  onClick={() => setCurrentQuestionIndex(idx)}
                  className={`
                    w-10 h-10 sm:w-12 sm:h-12 neo-border font-black text-sm sm:text-base touch-target
                    neo-shadow
                    hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]
                    hover:translate-x-[2px] hover:translate-y-[2px]
                    transition-all
                    ${idx === currentQuestionIndex 
                      ? 'bg-purple-400' 
                      : answers[q.question_id]
                        ? 'bg-green-400'
                        : 'bg-white'
                    }
                  `}
                >
                  {idx + 1}
                </button>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
