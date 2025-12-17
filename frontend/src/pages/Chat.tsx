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
        <header className="border-b-4 border-black bg-white shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
          <div className="container mx-auto px-4 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <Button
                  size="icon"
                  onClick={() => navigate(-1)}
                  className="bg-cyan-400 hover:bg-cyan-300 text-black border-4 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[2px] hover:translate-y-[2px] transition-all"
                >
                  <ArrowLeft size={20} />
                </Button>
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-purple-400 border-4 border-black flex items-center justify-center shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
                    <Bot size={24} className="text-black" />
                  </div>
                  <div>
                    <h1 className="text-2xl font-black text-black uppercase">AI Tutor</h1>
                    <p className="text-sm text-black font-bold">Always here to help</p>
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

        {/* Messages */}
        <div className="flex-1 container mx-auto px-4 py-6 overflow-y-auto">
          <div className="max-w-4xl mx-auto space-y-4">
            {/* Welcome message */}
            {messages.length === 0 && (
              <div className="flex gap-3">
                <div className="w-12 h-12 flex items-center justify-center flex-shrink-0 border-4 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] bg-purple-400">
                  <Bot size={24} className="text-black" />
                </div>
                <Card className="max-w-[80%] p-4 border-4 border-black shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] bg-white text-black">
                  <p className="text-sm leading-relaxed font-bold">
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
                className={`flex gap-3 ${
                  message.role === "user" ? "flex-row-reverse" : "flex-row"
                }`}
              >
                <div
                  className={`w-12 h-12 flex items-center justify-center flex-shrink-0 border-4 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] ${
                    message.role === "user"
                      ? "bg-pink-400"
                      : "bg-purple-400"
                  }`}
                >
                  {message.role === "user" ? (
                    <User size={24} className="text-black" />
                  ) : (
                    <Bot size={24} className="text-black" />
                  )}
                </div>

                <Card
                  className={`max-w-[80%] p-4 border-4 border-black shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] ${
                    message.role === "user"
                      ? "bg-pink-400 text-black"
                      : "bg-white text-black"
                  }`}
                >
                  {message.role === "user" ? (
                    <p className="text-sm leading-relaxed font-bold whitespace-pre-wrap">
                      {message.content}
                    </p>
                  ) : (
                    <MathMessage 
                      content={message.content} 
                      className="text-sm leading-relaxed font-bold"
                    />
                  )}
                  {message.content && (
                    <p className="text-xs mt-2 font-bold opacity-70">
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
              <div className="flex gap-3">
                <div className="w-12 h-12 flex items-center justify-center flex-shrink-0 border-4 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] bg-purple-400">
                  <Loader2 size={24} className="text-black animate-spin" />
                </div>
                <Card className="p-4 border-4 border-black shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] bg-white text-black">
                  <p className="text-sm font-bold">Thinking...</p>
                </Card>
              </div>
            )}

            {/* Error message */}
            {error && (
              <Alert className="border-4 border-black bg-red-100 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription className="font-bold">
                  {error}
                </AlertDescription>
              </Alert>
            )}

            <div ref={messagesEndRef} />
          </div>
        </div>

        {/* Input - Neo Brutalism */}
        <div className="border-t-4 border-black bg-white shadow-[0_-8px_0px_0px_rgba(0,0,0,1)]">
          <div className="container mx-auto px-4 py-4">
            <div className="max-w-4xl mx-auto flex gap-3">
              <Input
                placeholder="Ask me anything about math... e.g., 'What is the quadratic formula?'"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyPress={handleKeyPress}
                className="flex-1 h-14 bg-white border-4 border-black text-black placeholder:text-gray-600 font-bold shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]"
                disabled={isStreaming}
              />
              <Button
                size="icon"
                className="h-14 w-14 bg-green-400 hover:bg-green-300 text-black border-4 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[2px] hover:translate-y-[2px] transition-all disabled:opacity-50"
                onClick={handleSend}
                disabled={!inputValue.trim() || isStreaming}
              >
                {isStreaming ? (
                  <Loader2 size={24} className="animate-spin" />
                ) : (
                  <Send size={24} />
                )}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
