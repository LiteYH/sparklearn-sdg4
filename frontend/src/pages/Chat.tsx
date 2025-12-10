import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { UserButton } from "@clerk/clerk-react";
import { ArrowLeft, Send, Bot, User } from "lucide-react";

interface Message {
  id: number;
  text: string;
  sender: "user" | "bot";
  timestamp: Date;
}

export default function Chat() {
  const navigate = useNavigate();
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 1,
      text: "Hello! I'm your AI tutor. How can I help you today?",
      sender: "bot",
      timestamp: new Date(),
    },
  ]);
  const [inputValue, setInputValue] = useState("");

  const handleSend = () => {
    if (!inputValue.trim()) return;

    const userMessage: Message = {
      id: messages.length + 1,
      text: inputValue,
      sender: "user",
      timestamp: new Date(),
    };

    setMessages([...messages, userMessage]);
    setInputValue("");

    // Simulate bot response
    setTimeout(() => {
      const botMessage: Message = {
        id: messages.length + 2,
        text: "That's a great question! Let me help you understand that better. Could you provide more details about what you're struggling with?",
        sender: "bot",
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, botMessage]);
    }, 1000);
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
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex gap-3 ${
                  message.sender === "user" ? "flex-row-reverse" : "flex-row"
                }`}
              >
                <div
                  className={`w-12 h-12 flex items-center justify-center flex-shrink-0 border-4 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] ${
                    message.sender === "user"
                      ? "bg-pink-400"
                      : "bg-purple-400"
                  }`}
                >
                  {message.sender === "user" ? (
                    <User size={24} className="text-black" />
                  ) : (
                    <Bot size={24} className="text-black" />
                  )}
                </div>

                <Card
                  className={`max-w-[80%] p-4 border-4 border-black shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] ${
                    message.sender === "user"
                      ? "bg-pink-400 text-black"
                      : "bg-white text-black"
                  }`}
                >
                  <p className="text-sm leading-relaxed font-bold">{message.text}</p>
                  <p
                    className="text-xs mt-2 font-bold"
                  >
                    {message.timestamp.toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </p>
                </Card>
              </div>
            ))}
          </div>
        </div>

        {/* Input - Neo Brutalism */}
        <div className="border-t-4 border-black bg-white shadow-[0_-8px_0px_0px_rgba(0,0,0,1)]">
          <div className="container mx-auto px-4 py-4">
            <div className="max-w-4xl mx-auto flex gap-3">
              <Input
                placeholder="Ask me anything about your lessons..."
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyPress={handleKeyPress}
                className="flex-1 h-14 bg-white border-4 border-black text-black placeholder:text-gray-600 font-bold shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]"
              />
              <Button
                size="icon"
                className="h-14 w-14 bg-green-400 hover:bg-green-300 text-black border-4 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[2px] hover:translate-y-[2px] transition-all disabled:opacity-50"
                onClick={handleSend}
                disabled={!inputValue.trim()}
              >
                <Send size={24} />
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
