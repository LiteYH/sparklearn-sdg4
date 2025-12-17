import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { UserButton } from "@clerk/clerk-react";
import { ArrowLeft, Zap, BookOpen, Target, Brain } from "lucide-react";

export default function CustomQuiz() {
  const navigate = useNavigate();
  const [numQuestions, setNumQuestions] = useState(5);
  const [difficulty, setDifficulty] = useState<"easy" | "medium" | "hard">("medium");
  const [questionType, setQuestionType] = useState<"mcq" | "open-ended" | "mixed">("mcq");

  const questionOptions = [3, 5, 10, 15, 20];

  const handleStartQuiz = () => {
    // TODO: Navigate to quiz with custom parameters
    navigate(`/quiz/custom?num=${numQuestions}&difficulty=${difficulty}&type=${questionType}`);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-100 via-purple-100 to-blue-100">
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
                <div className="w-12 h-12 bg-purple-400 border-4 border-black flex items-center justify-center transform -rotate-3 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
                  <Zap size={24} className="text-black" />
                </div>
                <h1 className="text-2xl font-black text-black uppercase">Custom Quiz</h1>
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

      <main className="container mx-auto px-4 py-8 max-w-7xl">
        {/* Hero Card */}
        <Card className="p-8 bg-gradient-to-r from-yellow-300 to-orange-300 border-4 border-black shadow-[12px_12px_0px_0px_rgba(0,0,0,1)] transform -rotate-1 mb-8">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-16 h-16 bg-black flex items-center justify-center border-4 border-black shadow-[4px_4px_0px_0px_rgba(255,255,255,0.3)]">
              <Brain size={32} className="text-yellow-300" />
            </div>
            <div>
              <h2 className="text-3xl font-black text-black uppercase">Create Your Quiz</h2>
              <p className="text-black font-bold mt-1">Customize your learning experience</p>
            </div>
          </div>
        </Card>

        {/* Customization Options in Columns */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {/* Number of Questions */}
          <Card className="p-8 bg-cyan-300 border-4 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] transform rotate-1 hover:rotate-0 transition-all">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-black flex items-center justify-center border-2 border-black">
                <BookOpen size={20} className="text-cyan-300" />
              </div>
              <Label className="text-2xl font-black text-black uppercase">Number of Questions</Label>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              {questionOptions.map((num) => (
                <button
                  key={num}
                  onClick={() => setNumQuestions(num)}
                  className={`
                    p-6 text-2xl font-black border-4 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] 
                    hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] hover:translate-y-[-2px] transition-all
                    ${numQuestions === num 
                      ? 'bg-pink-400 scale-105' 
                      : 'bg-white hover:bg-pink-200'
                    }
                  `}
                >
                  {num}
                </button>
              ))}
            </div>
          </Card>

          {/* Difficulty Level */}
          <Card className="p-8 bg-purple-300 border-4 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] transform -rotate-1 hover:rotate-0 transition-all h-fit">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-black flex items-center justify-center border-2 border-black">
                <Target size={20} className="text-purple-300" />
              </div>
              <Label className="text-2xl font-black text-black uppercase">Difficulty Level</Label>
            </div>
            
            <RadioGroup value={difficulty} onValueChange={(value: any) => setDifficulty(value)} className="space-y-4">
              <div 
                onClick={() => setDifficulty("easy")}
                className={`
                  p-6 border-4 border-black cursor-pointer transition-all
                  shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] hover:translate-y-[-2px]
                  ${difficulty === "easy" ? 'bg-green-400' : 'bg-white hover:bg-green-200'}
                `}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <RadioGroupItem value="easy" id="easy" className="border-4 border-black w-6 h-6" />
                    <div>
                      <Label htmlFor="easy" className="text-xl font-black text-black uppercase cursor-pointer">Easy</Label>
                      <p className="text-sm font-bold text-black mt-1">Perfect for beginners and practice</p>
                    </div>
                  </div>
                  <span className="text-4xl">😊</span>
                </div>
              </div>

              <div 
                onClick={() => setDifficulty("medium")}
                className={`
                  p-6 border-4 border-black cursor-pointer transition-all
                  shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] hover:translate-y-[-2px]
                  ${difficulty === "medium" ? 'bg-orange-400' : 'bg-white hover:bg-orange-200'}
                `}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <RadioGroupItem value="medium" id="medium" className="border-4 border-black w-6 h-6" />
                    <div>
                      <Label htmlFor="medium" className="text-xl font-black text-black uppercase cursor-pointer">Medium</Label>
                      <p className="text-sm font-bold text-black mt-1">Balanced challenge for learners</p>
                    </div>
                  </div>
                  <span className="text-4xl">🤔</span>
                </div>
              </div>

              <div 
                onClick={() => setDifficulty("hard")}
                className={`
                  p-6 border-4 border-black cursor-pointer transition-all
                  shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] hover:translate-y-[-2px]
                  ${difficulty === "hard" ? 'bg-red-400' : 'bg-white hover:bg-red-200'}
                `}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <RadioGroupItem value="hard" id="hard" className="border-4 border-black w-6 h-6" />
                    <div>
                      <Label htmlFor="hard" className="text-xl font-black text-black uppercase cursor-pointer">Hard</Label>
                      <p className="text-sm font-bold text-black mt-1">Advanced concepts and tricky problems</p>
                    </div>
                  </div>
                  <span className="text-4xl">🔥</span>
                </div>
              </div>
            </RadioGroup>
          </Card>

          {/* Question Type */}
          <Card className="p-8 bg-yellow-300 border-4 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] transform rotate-1 hover:rotate-0 transition-all h-fit">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-black flex items-center justify-center border-2 border-black">
                <Zap size={20} className="text-yellow-300" />
              </div>
              <Label className="text-2xl font-black text-black uppercase">Question Type</Label>
            </div>
            
            <RadioGroup value={questionType} onValueChange={(value: any) => setQuestionType(value)} className="space-y-4">
              <div 
                onClick={() => setQuestionType("mcq")}
                className={`
                  p-6 border-4 border-black cursor-pointer transition-all
                  shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] hover:translate-y-[-2px]
                  ${questionType === "mcq" ? 'bg-blue-400' : 'bg-white hover:bg-blue-200'}
                `}
              >
                <div className="flex items-center gap-4">
                  <RadioGroupItem value="mcq" id="mcq" className="border-4 border-black w-6 h-6" />
                  <div>
                    <Label htmlFor="mcq" className="text-xl font-black text-black uppercase cursor-pointer">Multiple Choice</Label>
                    <p className="text-sm font-bold text-black mt-1">Choose from 4 options - faster to complete</p>
                  </div>
                </div>
              </div>

              <div 
                onClick={() => setQuestionType("open-ended")}
                className={`
                  p-6 border-4 border-black cursor-pointer transition-all
                  shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] hover:translate-y-[-2px]
                  ${questionType === "open-ended" ? 'bg-green-400' : 'bg-white hover:bg-green-200'}
                `}
              >
                <div className="flex items-center gap-4">
                  <RadioGroupItem value="open-ended" id="open-ended" className="border-4 border-black w-6 h-6" />
                  <div>
                    <Label htmlFor="open-ended" className="text-xl font-black text-black uppercase cursor-pointer">Open Ended</Label>
                    <p className="text-sm font-bold text-black mt-1">Write your own answers - more challenging</p>
                  </div>
                </div>
              </div>

              <div 
                onClick={() => setQuestionType("mixed")}
                className={`
                  p-6 border-4 border-black cursor-pointer transition-all
                  shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] hover:translate-y-[-2px]
                  ${questionType === "mixed" ? 'bg-purple-400' : 'bg-white hover:bg-purple-200'}
                `}
              >
                <div className="flex items-center gap-4">
                  <RadioGroupItem value="mixed" id="mixed" className="border-4 border-black w-6 h-6" />
                  <div>
                    <Label htmlFor="mixed" className="text-xl font-black text-black uppercase cursor-pointer">Mixed</Label>
                    <p className="text-sm font-bold text-black mt-1">Combination of both types - best practice</p>
                  </div>
                </div>
              </div>
            </RadioGroup>
          </Card>
        </div>

        {/* Start Quiz Button */}
        <div className="flex justify-center pt-4">
            <Button 
              onClick={handleStartQuiz}
              className="bg-pink-400 hover:bg-pink-300 text-black font-black uppercase px-16 py-10 text-2xl border-4 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] hover:shadow-[12px_12px_0px_0px_rgba(0,0,0,1)] hover:translate-y-[-4px] transition-all transform -rotate-1 hover:rotate-0"
              size="lg"
            >
              <Zap size={32} className="mr-3" />
              Start Quiz Now!
            </Button>
          </div>

        {/* Summary Card */}
        <Card className="p-6 bg-white border-4 border-black shadow-[6px_6px_0px_0px_rgba(0,0,0,1)]">
          <div className="text-center space-y-2">
            <p className="text-lg font-black text-black uppercase">Your Quiz Configuration:</p>
            <div className="flex justify-center gap-6 mt-4">
              <span className="bg-cyan-300 px-4 py-2 border-2 border-black font-bold shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
                {numQuestions} Questions
              </span>
              <span className="bg-purple-300 px-4 py-2 border-2 border-black font-bold shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
                {difficulty.charAt(0).toUpperCase() + difficulty.slice(1)} Level
              </span>
              <span className="bg-yellow-300 px-4 py-2 border-2 border-black font-bold shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
                {questionType === "mcq" ? "Multiple Choice" : questionType === "open-ended" ? "Open Ended" : "Mixed"} Type
              </span>
            </div>
          </div>
        </Card>
      </main>
    </div>
  );
}
