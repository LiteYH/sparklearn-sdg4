import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Checkbox } from "@/components/ui/checkbox";
import { UserButton, useUser } from "@clerk/clerk-react";
import { ArrowLeft, Zap, Sparkles, Brain, Trophy, Loader2 } from "lucide-react";
import { useQuizGeneration } from "@/hooks/useQuizGeneration";

export default function GenerateQuiz() {
  const navigate = useNavigate();
  const { user } = useUser();
  const { generateQuiz, isLoading, error } = useQuizGeneration();
  
  const [numQuestions, setNumQuestions] = useState(10);
  const [difficulty, setDifficulty] = useState<"easy" | "medium" | "hard" | "auto">("auto");
  const [includeOpenEnded, setIncludeOpenEnded] = useState(true);
  const [questionTypes, setQuestionTypes] = useState<string[]>(["multiple_choice", "open_ended"]);

  const questionOptions = [5, 10, 15, 20, 25, 30];
  const [loadingMessage, setLoadingMessage] = useState("Analyzing your learning history...");
  
  // Cycle through loading messages
  useEffect(() => {
    if (!isLoading) return;
    
    const messages = [
      "Analyzing your learning history...",
      "Identifying your weak areas...",
      "Selecting appropriate questions...",
      "Generating personalized quiz...",
      "Almost ready!"
    ];
    
    let messageIndex = 0;
    const interval = setInterval(() => {
      messageIndex = (messageIndex + 1) % messages.length;
      setLoadingMessage(messages[messageIndex]);
    }, 2000);
    
    return () => clearInterval(interval);
  }, [isLoading]);

  const handleQuestionTypeToggle = (type: string) => {
    setQuestionTypes(prev =>
      prev.includes(type)
        ? prev.filter(t => t !== type)
        : [...prev, type]
    );
  };

  const handleStartQuiz = async () => {
    if (!user?.id) {
      alert("Please sign in to generate a quiz");
      return;
    }

    const request = {
      user_id: user.id,
      num_questions: numQuestions,
      difficulty_preference: difficulty === "auto" ? undefined : (difficulty as 'easy' | 'medium' | 'hard'),
      include_open_ended: includeOpenEnded,
      question_types: questionTypes.length > 0 ? (questionTypes as ('multiple_choice' | 'open_ended')[]) : undefined,
    };

    const result = await generateQuiz(request);
    
    if (result) {
      // Navigate to quiz taking page with quiz ID
      navigate(`/quiz/generated/${result.quiz_id}`, {
        state: { quizData: result.quiz_data }
      });
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-yellow-100 via-pink-100 to-purple-100">
      {/* Loading Overlay - Neo Brutalism */}
      {isLoading && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <Card className="bg-gradient-to-br from-purple-400 via-pink-400 to-orange-400 border-4 sm:border-8 border-black neo-shadow-lg p-6 sm:p-8 md:p-12 max-w-md w-full">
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
                  Generating Your Quiz
                </h2>
                <p className="font-bold text-sm sm:text-base md:text-lg text-gray-700">
                  {loadingMessage}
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
      
      {/* Header - Neo Brutalism */}
      <header className="border-b-2 sm:border-b-4 border-black bg-white sticky top-0 z-20 neo-shadow-lg">
        <div className="container mx-auto px-4 py-3 sm:py-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 sm:gap-4 flex-1 min-w-0">
              <Button 
                size="icon" 
                onClick={() => navigate("/dashboard")}
                className="w-9 h-9 sm:w-10 sm:h-10 flex-shrink-0 bg-cyan-400 hover:bg-cyan-300 text-black border-2 sm:border-4 border-black neo-shadow hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[2px] hover:translate-y-[2px] transition-all"
              >
                <ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5" />
              </Button>
              <div className="flex items-center gap-2 sm:gap-3 flex-1 min-w-0">
                <div className="w-9 h-9 sm:w-10 sm:h-10 md:w-12 md:h-12 bg-gradient-to-br from-purple-400 to-pink-400 neo-border flex items-center justify-center transform -rotate-3 neo-shadow flex-shrink-0">
                  <Sparkles className="w-4 h-4 sm:w-5 sm:h-5 md:w-6 md:h-6 text-black" />
                </div>
                <div className="min-w-0">
                  <h1 className="text-sm sm:text-base md:text-2xl font-black text-black uppercase truncate">AI Quiz Generator</h1>
                  <p className="text-xs sm:text-sm font-bold text-gray-600">Powered by Gemini AI</p>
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
        </div>
      </header>

      {/* Main Content - Responsive Layout */}
      <div className="px-4 py-4 sm:py-6">
        <div className="flex flex-col lg:grid lg:grid-cols-12 gap-4 sm:gap-6">
          
          {/* Left Column - Info & Settings */}
          <div className="lg:col-span-7 flex flex-col gap-4 sm:gap-6">
            {/* Info Banner */}
            <Card className="bg-gradient-to-r from-blue-400 to-purple-400 neo-border neo-shadow-lg p-4 sm:p-6 shrink-0">
              <div className="flex items-start gap-3 sm:gap-4">
                <div className="w-10 h-10 sm:w-12 sm:h-12 bg-yellow-300 neo-border flex items-center justify-center rounded-full shrink-0">
                  <Brain className="text-black w-5 h-5 sm:w-6 sm:h-6" />
                </div>
                <div className="text-black">
                  <h3 className="font-black text-base sm:text-lg mb-2 uppercase">Personalized For You!</h3>
                  <p className="font-bold text-xs sm:text-sm">
                    AI generates questions based on your learning history, focusing on weak areas 
                    while maintaining appropriate difficulty. Tailored for Malaysian SPM curriculum!
                  </p>
                </div>
              </div>
            </Card>

            {/* Number of Questions */}
            <Card className="bg-white neo-border neo-shadow-lg p-3 sm:p-4 md:p-5 shrink-0">
              <div className="flex items-center gap-2 sm:gap-3 mb-3">
                <div className="w-8 h-8 sm:w-9 sm:h-9 md:w-10 md:h-10 bg-green-400 neo-border flex items-center justify-center transform rotate-6 shrink-0">
                  <span className="font-black text-lg sm:text-xl">1</span>
                </div>
                <h2 className="text-sm sm:text-base md:text-lg font-black uppercase">Number of Questions</h2>
              </div>
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                {questionOptions.map((num) => (
                  <Button
                    key={num}
                    onClick={() => setNumQuestions(num)}
                    className={`
                      h-11 sm:h-12 md:h-14 text-base sm:text-lg font-black neo-border text-black touch-target
                      neo-shadow
                      hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]
                      hover:translate-x-[2px] hover:translate-y-[2px]
                      transition-all
                      ${numQuestions === num 
                        ? 'bg-yellow-400 hover:bg-yellow-300' 
                        : 'bg-white hover:bg-gray-100'
                      }
                    `}
                  >
                    {num}
                  </Button>
                ))}
              </div>
            </Card>

            {/* Difficulty Level */}
            <Card className="bg-white neo-border neo-shadow-lg p-3 sm:p-4 md:p-5 shrink-0">
              <div className="flex items-center gap-2 sm:gap-3 mb-3">
                <div className="w-8 h-8 sm:w-9 sm:h-9 md:w-10 md:h-10 bg-orange-400 neo-border flex items-center justify-center transform -rotate-6 shrink-0">
                  <span className="font-black text-lg sm:text-xl">2</span>
                </div>
                <h2 className="text-sm sm:text-base md:text-lg font-black uppercase">Difficulty Level</h2>
              </div>
              <RadioGroup value={difficulty} onValueChange={(value) => setDifficulty(value as typeof difficulty)}>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {[
                    { value: "auto", label: "AI Auto", color: "purple" },
                    { value: "easy", label: "Easy", color: "green" },
                    { value: "medium", label: "Medium", color: "yellow" },
                    { value: "hard", label: "Hard", color: "red" },
                  ].map(({ value, label, color }) => (
                    <Label
                      key={value}
                      htmlFor={value}
                      className={`
                        flex items-center gap-2 p-2 sm:p-3 neo-border cursor-pointer touch-target
                        neo-shadow
                        hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]
                        hover:translate-x-[2px] hover:translate-y-[2px]
                        transition-all
                        ${difficulty === value 
                          ? `bg-${color}-400` 
                          : 'bg-white hover:bg-gray-50'
                        }
                      `}
                    >
                      <RadioGroupItem value={value} id={value} className="border-2 border-black" />
                      <span className="font-black text-[10px] sm:text-xs uppercase">{label}</span>
                    </Label>
                  ))}
                </div>
              </RadioGroup>
            </Card>

            {/* Question Types */}
            <Card className="bg-white neo-border neo-shadow-lg p-3 sm:p-4 md:p-5 shrink-0">
              <div className="flex items-center gap-2 sm:gap-3 mb-3">
                <div className="w-8 h-8 sm:w-9 sm:h-9 md:w-10 md:h-10 bg-pink-400 neo-border flex items-center justify-center transform rotate-6 shrink-0">
                  <span className="font-black text-lg sm:text-xl">3</span>
                </div>
                <h2 className="text-sm sm:text-base md:text-lg font-black uppercase">Question Types</h2>
              </div>
              <div className="space-y-2">
                {[
                  { id: "multiple_choice", label: "Multiple Choice", description: "A, B, C, D options" },
                  { id: "open_ended", label: "Open-Ended", description: "Upload photos/PDFs" },
                ].map((type) => (
                  <Label
                    key={type.id}
                    htmlFor={type.id}
                    className={`
                      flex items-center gap-2 sm:gap-3 p-3 neo-border cursor-pointer touch-target
                      neo-shadow
                      hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]
                      hover:translate-x-[2px] hover:translate-y-[2px]
                      transition-all
                      ${questionTypes.includes(type.id) 
                        ? 'bg-cyan-400' 
                        : 'bg-white hover:bg-gray-50'
                      }
                    `}
                  >
                    <Checkbox
                      id={type.id}
                      checked={questionTypes.includes(type.id)}
                      onCheckedChange={() => handleQuestionTypeToggle(type.id)}
                      className="border-2 border-black"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="font-black text-xs sm:text-sm uppercase">{type.label}</div>
                      <div className="text-[10px] sm:text-xs font-bold text-gray-600">{type.description}</div>
                    </div>
                  </Label>
                ))}
              </div>
            </Card>

            {/* Error Display */}
            {error && (
              <Card className="bg-red-400 neo-border neo-shadow-lg p-3 sm:p-4 shrink-0">
                <p className="font-black text-black text-xs sm:text-sm">ERROR: {error}</p>
              </Card>
            )}
          </div>

          {/* Right Column - Summary & Action */}
          <div className="lg:col-span-5 flex flex-col gap-4 sm:gap-6">
            {/* Quiz Summary */}
            <Card className="bg-gradient-to-br from-yellow-400 to-orange-400 neo-border neo-shadow-lg p-4 sm:p-6">
              <div className="flex items-center gap-2 sm:gap-3 mb-4 sm:mb-6">
                <Trophy className="text-black w-6 h-6 sm:w-7 sm:h-7 md:w-8 md:h-8" />
                <h2 className="text-lg sm:text-xl md:text-2xl font-black uppercase">Your Quiz</h2>
              </div>
              
              <div className="space-y-3 sm:space-y-4">
                {/* Questions Count */}
                <div className="bg-white neo-border p-3 sm:p-4 neo-shadow">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-gray-600 uppercase text-xs sm:text-sm">Questions</span>
                    <span className="text-3xl sm:text-4xl font-black">{numQuestions}</span>
                  </div>
                </div>

                {/* Difficulty */}
                <div className={`${
                  difficulty === 'auto' ? 'bg-purple-400' :
                  difficulty === 'easy' ? 'bg-green-400' :
                  difficulty === 'medium' ? 'bg-yellow-400' :
                  'bg-red-400'
                } neo-border p-3 sm:p-4 neo-shadow`}>
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-black uppercase text-xs sm:text-sm">Difficulty</span>
                    <span className="text-xl sm:text-2xl font-black uppercase">
                      {difficulty === "auto" ? "AI Auto" : difficulty}
                    </span>
                  </div>
                </div>

                {/* Question Types */}
                <div className="bg-cyan-400 neo-border p-3 sm:p-4 neo-shadow">
                  <div className="font-bold text-black uppercase text-xs sm:text-sm mb-2">Question Types</div>
                  <div className="space-y-2">
                    {questionTypes.map((type) => (
                      <div key={type} className="flex items-center gap-2 bg-white border-2 border-black px-2 sm:px-3 py-1 font-black text-xs sm:text-sm uppercase">
                        <span>✓</span>
                        <span>{type === "multiple_choice" ? "Multiple Choice" : "Open-Ended"}</span>
                      </div>
                    ))}
                    {questionTypes.length === 0 && (
                      <div className="text-xs sm:text-sm font-bold text-red-600">⚠️ Select at least one type!</div>
                    )}
                  </div>
                </div>

                {/* Estimated Time */}
                <div className="bg-blue-400 neo-border p-3 sm:p-4 neo-shadow">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-black uppercase text-xs sm:text-sm">Est. Time</span>
                    <span className="text-xl sm:text-2xl font-black">~{Math.ceil(numQuestions * 2)} min</span>
                  </div>
                </div>
              </div>
            </Card>

            {/* Generate Button */}
            <Card className="bg-gradient-to-r from-green-400 to-emerald-400 neo-border neo-shadow-lg p-4 sm:p-6">
              <Button
                onClick={handleStartQuiz}
                disabled={isLoading || questionTypes.length === 0}
                className="w-full h-16 sm:h-18 md:h-20 text-xl sm:text-2xl md:text-3xl font-black uppercase bg-yellow-400 hover:bg-yellow-300 text-black neo-border neo-shadow-lg hover:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[4px] hover:translate-y-[4px] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 animate-spin w-6 h-6 sm:w-7 sm:h-7 md:w-8 md:h-8" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Zap className="mr-2 w-6 h-6 sm:w-7 sm:h-7 md:w-8 md:h-8" />
                    Generate Quiz!
                  </>
                )}
              </Button>
              {questionTypes.length === 0 && (
                <p className="text-center mt-3 font-black text-red-600 text-xs sm:text-sm">
                  ⚠️ Please select at least one question type
                </p>
              )}
            </Card>

          </div>
        </div>
      </div>
    </div>
  );
}
