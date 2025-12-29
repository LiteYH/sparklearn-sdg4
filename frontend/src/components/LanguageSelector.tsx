import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Languages, Globe, BookOpen } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { languages, SupportedLanguage } from "@/utils/language";

interface LanguageSelectorProps {
  onSelect?: (language: SupportedLanguage) => void;
}

export const LanguageSelector = ({ onSelect }: LanguageSelectorProps) => {
  const navigate = useNavigate();

  const handleLanguageSelect = (language: SupportedLanguage) => {
    if (onSelect) {
      onSelect(language);
    } else {
      navigate(`/${language}`);
    }
  };

  return (
    <div className="min-h-screen bg-yellow-50 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Decorative Background Elements */}
      <div className="absolute top-10 left-10 w-32 h-32 bg-pink-400 border-4 border-black transform rotate-12 opacity-60" />
      <div className="absolute top-20 right-20 w-24 h-24 bg-cyan-400 border-4 border-black transform -rotate-6 opacity-60" />
      <div className="absolute bottom-20 left-20 w-20 h-20 bg-purple-400 border-4 border-black transform rotate-3 opacity-60" />
      <div className="absolute bottom-10 right-10 w-28 h-28 bg-green-400 border-4 border-black transform -rotate-12 opacity-60" />
      <div className="absolute top-1/2 left-5 w-16 h-16 bg-orange-400 border-4 border-black transform rotate-45 opacity-50" />
      <div className="absolute top-1/3 right-5 w-14 h-14 bg-blue-400 border-4 border-black transform -rotate-12 opacity-50" />

      <Card className="w-full max-w-md p-8 space-y-6 relative z-10 bg-gradient-to-br from-cyan-400 to-purple-400 border-8 border-black shadow-[16px_16px_0px_0px_rgba(0,0,0,1)] transform rotate-1 hover:rotate-0 transition-all">
        <div className="text-center space-y-4">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-yellow-300 border-4 border-black shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] mb-4 transform -rotate-3">
            <Languages size={40} className="text-black" />
          </div>
          <h1 className="text-4xl font-black text-black uppercase">Welcome to Learn4All</h1>
          <p className="text-black font-bold text-lg">
            Choose your preferred language to get started
          </p>
        </div>

        <div className="space-y-3">
          {languages.map((lang, index) => {
            const colors = ['bg-pink-400 hover:bg-pink-300', 'bg-green-400 hover:bg-green-300', 'bg-orange-400 hover:bg-orange-300'];
            const colorClass = colors[index % colors.length];
            const rotation = index % 2 === 0 ? 'transform -rotate-1 hover:rotate-0' : 'transform rotate-1 hover:rotate-0';

            return (
              <Button
                key={lang.code}
                size="lg"
                className={`w-full justify-between text-left h-auto py-4 ${colorClass} text-black border-4 border-black shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] hover:shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] hover:translate-y-[-2px] transition-all font-black uppercase ${rotation}`}
                onClick={() => handleLanguageSelect(lang.code)}
              >
                <div>
                  <div className="font-black text-base">{lang.name}</div>
                  <div className="text-sm font-bold opacity-80">{lang.nativeName}</div>
                </div>
                <Globe size={24} className="text-black" />
              </Button>
            );
          })}
        </div>

        {/* SDG 4 Badge */}
        <div className="flex justify-center pt-2">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-yellow-300 text-black text-sm font-black border-4 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] uppercase transform -rotate-2">
            <BookOpen size={16} />
            SDG 4: Quality Education
          </div>
        </div>
      </Card>
    </div>
  );
};
