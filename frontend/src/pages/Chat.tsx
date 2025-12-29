import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { UserButton } from "@clerk/clerk-react";
import { ArrowLeft, Send, Bot, User, Loader2, AlertCircle } from "lucide-react";
import { useChatbot } from "@/hooks/useChatbot";
import { MathMessage } from "@/components/MathMessage";
import { Alert, AlertDescription } from "@/components/ui/alert";

export default function Chat() {
  const navigate = useNavigate();
  const [inputValue, setInputValue] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { messages, isStreaming, error, sendMessage } = useChatbot();

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = async () => {
    if (!inputValue.trim() || isStreaming) return;
    
    const messageToSend = inputValue;
    setInputValue("");
    await sendMessage(messageToSend);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="min-h-screen bg-yellow-50 flex flex-col">
      {/* Content */}
      <div className="flex flex-col min-h-screen">
        {/* Header - Neo Brutalism */}
        <header className="border-b-2 sm:border-b-4 border-black bg-white neo-shadow-lg">
          <div className="container mx-auto px-3 sm:px-4 py-3 sm:py-4">
            <div className="flex items-center justify-between gap-2 sm:gap-4">
              <div className="flex items-center gap-2 sm:gap-4 min-w-0 flex-1">
                <Button
                  size="icon"
                  onClick={() => navigate(-1)}
                  className="w-8 h-8 sm:w-10 sm:h-10 bg-cyan-400 hover:bg-cyan-300 text-black border-2 sm:border-4 border-black neo-shadow hover:shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] sm:hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[1px] hover:translate-y-[1px] sm:hover:translate-x-[2px] sm:hover:translate-y-[2px] transition-all shrink-0 p-0"
                >
                  <ArrowLeft size={16} className="sm:hidden" />
                  <ArrowLeft size={20} className="hidden sm:block" />
                </Button>
                <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
                  <div className="w-8 h-8 sm:w-12 sm:h-12 bg-purple-400 border-2 sm:border-4 border-black flex items-center justify-center neo-shadow shrink-0">
                    <Bot size={16} className="text-black sm:hidden" />
                    <Bot size={24} className="text-black hidden sm:block" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h1 className="text-base sm:text-2xl font-black text-black uppercase truncate">AI Tutor</h1>
                    <p className="text-xs sm:text-sm text-black font-bold truncate">Always here to help</p>
                  </div>
                </div>
              </div>
              <UserButton 
                appearance={{
                  elements: {
                    avatarBox: "w-8 h-8 sm:w-10 sm:h-10 border-2 sm:border-4 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] sm:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]"
                  }
                }}
              />
            </div>
          </div>
        </header>

        {/* Messages */}
        <div className="flex-1 container mx-auto px-3 sm:px-4 py-3 sm:py-6 overflow-y-auto pb-safe">
          <div className="max-w-4xl mx-auto space-y-3 sm:space-y-4">
            {/* Welcome message */}
            {messages.length === 0 && (
              <div className="flex gap-2 sm:gap-3">
                <div className="w-8 h-8 sm:w-12 sm:h-12 flex items-center justify-center flex-shrink-0 border-2 sm:border-4 border-black neo-shadow bg-purple-400">
                  <Bot size={16} className="text-black sm:hidden" />
                  <Bot size={24} className="text-black hidden sm:block" />
                </div>
                <Card className="max-w-[85%] sm:max-w-[80%] p-2 sm:p-4 border-2 sm:border-4 border-black neo-shadow bg-white text-black">
                  <p className="text-xs sm:text-sm leading-relaxed font-bold">
                    Hello! I'm your friendly Malaysian math tutor! 👋
                    <br /><br />
                    I can help you with:
                    <br />• Form 1-5 mathematics (algebra, geometry, calculus, statistics, etc.)
                    <br />• Step-by-step problem solving
                    <br />• Understanding mathematical concepts
                    <br /><br />
                    Feel free to ask me anything lah! 😊
                  </p>
                </Card>
              </div>
            )}

            {/* Chat messages */}
            {messages.map((message, index) => (
              <div
                key={index}
                className={`flex gap-2 sm:gap-3 ${
                  message.role === "user" ? "flex-row-reverse" : "flex-row"
                }`}
              >
                <div
                  className={`w-8 h-8 sm:w-12 sm:h-12 flex items-center justify-center flex-shrink-0 border-2 sm:border-4 border-black neo-shadow ${
                    message.role === "user"
                      ? "bg-pink-400"
                      : "bg-purple-400"
                  }`}
                >
                  {message.role === "user" ? (
                    <>
                      <User size={16} className="text-black sm:hidden" />
                      <User size={24} className="text-black hidden sm:block" />
                    </>
                  ) : (
                    <>
                      <Bot size={16} className="text-black sm:hidden" />
                      <Bot size={24} className="text-black hidden sm:block" />
                    </>
                  )}
                </div>

                <Card
                  className={`max-w-[85%] sm:max-w-[80%] p-2 sm:p-4 border-2 sm:border-4 border-black neo-shadow ${
                    message.role === "user"
                      ? "bg-pink-400 text-black"
                      : "bg-white text-black"
                  }`}
                >
                  {message.role === "user" ? (
                    <p className="text-xs sm:text-sm leading-relaxed font-bold whitespace-pre-wrap">
                      {message.content}
                    </p>
                  ) : (
                    <MathMessage 
                      content={message.content} 
                      className="text-xs sm:text-sm leading-relaxed font-bold"
                    />
                  )}
                  {message.content && (
                    <p className="text-[10px] sm:text-xs mt-1 sm:mt-2 font-bold opacity-70">
                      {new Date().toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </p>
                  )}
                </Card>
              </div>
            ))}

            {/* Streaming indicator - only show when waiting for first chunk */}
            {isStreaming && messages.length > 0 && messages[messages.length - 1].role === 'assistant' && !messages[messages.length - 1].content && (
              <div className="flex gap-2 sm:gap-3">
                <div className="w-8 h-8 sm:w-12 sm:h-12 flex items-center justify-center flex-shrink-0 border-2 sm:border-4 border-black neo-shadow bg-purple-400">
                  <Loader2 size={16} className="text-black animate-spin sm:hidden" />
                  <Loader2 size={24} className="text-black animate-spin hidden sm:block" />
                </div>
                <Card className="p-2 sm:p-4 border-2 sm:border-4 border-black neo-shadow bg-white text-black">
                  <p className="text-xs sm:text-sm font-bold">Thinking...</p>
                </Card>
              </div>
            )}

            {/* Error message */}
            {error && (
              <Alert className="border-2 sm:border-4 border-black bg-red-100 neo-shadow">
                <AlertCircle className="h-3 w-3 sm:h-4 sm:w-4" />
                <AlertDescription className="font-bold text-xs sm:text-sm">
                  {error}
                </AlertDescription>
              </Alert>
            )}

            <div ref={messagesEndRef} />
          </div>
        </div>

        {/* Input - Neo Brutalism */}
        <div className="border-t-2 sm:border-t-4 border-black bg-white neo-shadow-lg pb-safe">
          <div className="container mx-auto px-3 sm:px-4 py-2 sm:py-4">
            <div className="max-w-4xl mx-auto flex gap-2 sm:gap-3">
              <Input
                placeholder="Ask me anything about math..."
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyPress={handleKeyPress}
                className="flex-1 h-11 sm:h-14 bg-white border-2 sm:border-4 border-black text-black placeholder:text-gray-600 font-bold neo-shadow text-sm sm:text-base"
                disabled={isStreaming}
              />
              <Button
                size="icon"
                className="h-11 w-11 sm:h-14 sm:w-14 bg-green-400 hover:bg-green-300 text-black border-2 sm:border-4 border-black neo-shadow hover:shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] sm:hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[1px] hover:translate-y-[1px] sm:hover:translate-x-[2px] sm:hover:translate-y-[2px] transition-all disabled:opacity-50 p-0 shrink-0"
                onClick={handleSend}
                disabled={!inputValue.trim() || isStreaming}
              >
                {isStreaming ? (
                  <>
                    <Loader2 size={18} className="animate-spin sm:hidden" />
                    <Loader2 size={24} className="animate-spin hidden sm:block" />
                  </>
                ) : (
                  <>
                    <Send size={18} className="sm:hidden" />
                    <Send size={24} className="hidden sm:block" />
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
