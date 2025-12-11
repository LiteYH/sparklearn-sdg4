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
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <Card className="bg-gradient-to-br from-purple-400 via-pink-400 to-orange-400 border-8 border-black shadow-[16px_16px_0px_0px_rgba(0,0,0,1)] p-12 max-w-md">
            <div className="text-center space-y-6">
              <div className="flex justify-center gap-3">
                <div className="w-16 h-16 bg-white border-4 border-black rounded-full flex items-center justify-center animate-bounce shadow-[6px_6px_0px_0px_rgba(0,0,0,1)]">
                  <Brain className="text-black" size={32} />
                </div>
                <div className="w-16 h-16 bg-white border-4 border-black rounded-full flex items-center justify-center animate-bounce shadow-[6px_6px_0px_0px_rgba(0,0,0,1)]" style={{ animationDelay: '0.2s' }}>
                  <Sparkles className="text-black" size={32} />
                </div>
                <div className="w-16 h-16 bg-white border-4 border-black rounded-full flex items-center justify-center animate-bounce shadow-[6px_6px_0px_0px_rgba(0,0,0,1)]" style={{ animationDelay: '0.4s' }}>
                  <Loader2 className="text-black animate-spin" size={32} />
                </div>
              </div>
              <div className="bg-white border-4 border-black p-6 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
                <h2 className="text-3xl font-black uppercase text-black mb-2">
                  Generating Your Quiz
                </h2>
                <p className="font-bold text-lg text-gray-700">
                  {loadingMessage}
                </p>
              </div>
              <div className="flex gap-2 justify-center">
                <div className="w-4 h-4 bg-white border-2 border-black rounded-full animate-ping"></div>
                <div className="w-4 h-4 bg-white border-2 border-black rounded-full animate-ping" style={{ animationDelay: '0.2s' }}></div>
                <div className="w-4 h-4 bg-white border-2 border-black rounded-full animate-ping" style={{ animationDelay: '0.4s' }}></div>
              </div>
            </div>
          </Card>
        </div>
      )}
      
      {/* Header - Neo Brutalism */}
      <header className="border-b-4 border-black bg-white sticky top-0 z-20 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button 
                size="icon" 
                onClick={() => navigate("/dashboard")}
                className="bg-cyan-400 hover:bg-cyan-300 text-black border-4 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[2px] hover:translate-y-[2px] transition-all"
              >
                <ArrowLeft size={20} />
              </Button>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-gradient-to-br from-purple-400 to-pink-400 border-4 border-black flex items-center justify-center transform -rotate-3 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
                  <Sparkles size={24} className="text-black" />
                </div>
                <div>
                  <h1 className="text-2xl font-black text-black uppercase">AI Quiz Generator</h1>
                  <p className="text-sm font-bold text-gray-600">Powered by Gemini AI</p>
                </div>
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

      {/* Main Content - Full Width Grid Layout */}
      <div className="px-6 py-6">
        <div className="grid grid-cols-12 gap-6">
          
          {/* Left Column - Info & Settings */}
          <div className="col-span-7 flex flex-col gap-6">
            {/* Info Banner */}
            <Card className="bg-gradient-to-r from-blue-400 to-purple-400 border-4 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] p-6 shrink-0">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-yellow-300 border-4 border-black flex items-center justify-center rounded-full shrink-0">
                  <Brain className="text-black" size={24} />
                </div>
                <div className="text-black">
                  <h3 className="font-black text-lg mb-2 uppercase">Personalized For You!</h3>
                  <p className="font-bold text-sm">
                    AI generates questions based on your learning history, focusing on weak areas 
                    while maintaining appropriate difficulty. Tailored for Malaysian SPM curriculum!
                  </p>
                </div>
              </div>
            </Card>

            {/* Number of Questions */}
            <Card className="bg-white border-4 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] p-5 shrink-0">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 bg-green-400 border-4 border-black flex items-center justify-center transform rotate-6 shrink-0">
                  <span className="font-black text-xl">1</span>
                </div>
                <h2 className="text-lg font-black uppercase">Number of Questions</h2>
              </div>
              <div className="grid grid-cols-6 gap-2">
                {questionOptions.map((num) => (
                  <Button
                    key={num}
                    onClick={() => setNumQuestions(num)}
                    className={`
                      h-14 text-lg font-black border-4 border-black text-black
                      shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]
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
            <Card className="bg-white border-4 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] p-5 shrink-0">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 bg-orange-400 border-4 border-black flex items-center justify-center transform -rotate-6 shrink-0">
                  <span className="font-black text-xl">2</span>
                </div>
                <h2 className="text-lg font-black uppercase">Difficulty Level</h2>
              </div>
              <RadioGroup value={difficulty} onValueChange={(value) => setDifficulty(value as typeof difficulty)}>
                <div className="grid grid-cols-4 gap-2">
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
                        flex items-center gap-2 p-3 border-4 border-black cursor-pointer
                        shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]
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
                      <span className="font-black text-xs uppercase">{label}</span>
                    </Label>
                  ))}
                </div>
              </RadioGroup>
            </Card>

            {/* Question Types */}
            <Card className="bg-white border-4 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] p-5 shrink-0">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 bg-pink-400 border-4 border-black flex items-center justify-center transform rotate-6 shrink-0">
                  <span className="font-black text-xl">3</span>
                </div>
                <h2 className="text-lg font-black uppercase">Question Types</h2>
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
                      flex items-center gap-3 p-3 border-4 border-black cursor-pointer
                      shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]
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
                    <div className="flex-1">
                      <div className="font-black text-sm uppercase">{type.label}</div>
                      <div className="text-xs font-bold text-gray-600">{type.description}</div>
                    </div>
                  </Label>
                ))}
              </div>
            </Card>

            {/* Error Display */}
            {error && (
              <Card className="bg-red-400 border-4 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] p-4 shrink-0">
                <p className="font-black text-black">ERROR: {error}</p>
              </Card>
            )}
          </div>

          {/* Right Column - Summary & Action */}
          <div className="col-span-5 flex flex-col gap-6">
            {/* Quiz Summary */}
            <Card className="bg-gradient-to-br from-yellow-400 to-orange-400 border-4 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] p-6">
              <div className="flex items-center gap-3 mb-6">
                <Trophy className="text-black" size={32} />
                <h2 className="text-2xl font-black uppercase">Your Quiz</h2>
              </div>
              
              <div className="space-y-4">
                {/* Questions Count */}
                <div className="bg-white border-4 border-black p-4 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-gray-600 uppercase text-sm">Questions</span>
                    <span className="text-4xl font-black">{numQuestions}</span>
                  </div>
                </div>

                {/* Difficulty */}
                <div className={`${
                  difficulty === 'auto' ? 'bg-purple-400' :
                  difficulty === 'easy' ? 'bg-green-400' :
                  difficulty === 'medium' ? 'bg-yellow-400' :
                  'bg-red-400'
                } border-4 border-black p-4 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]`}>
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-black uppercase text-sm">Difficulty</span>
                    <span className="text-2xl font-black uppercase">
                      {difficulty === "auto" ? "AI Auto" : difficulty}
                    </span>
                  </div>
                </div>

                {/* Question Types */}
                <div className="bg-cyan-400 border-4 border-black p-4 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
                  <div className="font-bold text-black uppercase text-sm mb-2">Question Types</div>
                  <div className="space-y-2">
                    {questionTypes.map((type) => (
                      <div key={type} className="flex items-center gap-2 bg-white border-2 border-black px-3 py-1 font-black text-sm uppercase">
                        <span>✓</span>
                        <span>{type === "multiple_choice" ? "Multiple Choice" : "Open-Ended"}</span>
                      </div>
                    ))}
                    {questionTypes.length === 0 && (
                      <div className="text-sm font-bold text-red-600">⚠️ Select at least one type!</div>
                    )}
                  </div>
                </div>

                {/* Estimated Time */}
                <div className="bg-blue-400 border-4 border-black p-4 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-black uppercase text-sm">Est. Time</span>
                    <span className="text-2xl font-black">~{Math.ceil(numQuestions * 2)} min</span>
                  </div>
                </div>
              </div>
            </Card>

            {/* Generate Button */}
            <Card className="bg-gradient-to-r from-green-400 to-emerald-400 border-4 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] p-6">
              <Button
                onClick={handleStartQuiz}
                disabled={isLoading || questionTypes.length === 0}
                className="w-full h-20 text-3xl font-black uppercase bg-yellow-400 hover:bg-yellow-300 text-black border-4 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] hover:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[4px] hover:translate-y-[4px] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 animate-spin" size={32} />
                    Generating...
                  </>
                ) : (
                  <>
                    <Zap className="mr-2" size={32} />
                    Generate Quiz!
                  </>
                )}
              </Button>
              {questionTypes.length === 0 && (
                <p className="text-center mt-3 font-black text-red-600 text-sm">
                  ⚠️ Please select at least one question type
                </p>
              )}
            </Card>

            {/* AI Features */}
            <Card className="bg-gradient-to-br from-pink-400 to-purple-400 border-4 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] p-6">
              <div className="space-y-3">
                <h3 className="font-black uppercase text-lg text-black">AI Features</h3>
                <div className="space-y-2">
                  {[
                    "Personalized to your learning history",
                    "Focus on your weak areas",
                    "Malaysian SPM curriculum aligned",
                    "Instant AI grading & feedback",
                    "Solution steps provided"
                  ].map((feature, idx) => (
                    <div key={idx} className="flex items-center gap-2 text-black">
                      <div className="w-6 h-6 bg-yellow-300 border-2 border-black rounded-full flex items-center justify-center font-black text-xs">
                        ✓
                      </div>
                      <span className="font-bold text-sm">{feature}</span>
                    </div>
                  ))}
                </div>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
