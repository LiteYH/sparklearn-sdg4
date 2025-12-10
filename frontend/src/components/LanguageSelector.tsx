import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Languages } from "lucide-react";
import { useNavigate } from "react-router-dom";
import Aurora from "./Aurora";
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
    <div className="min-h-screen bg-gradient-to-br from-purple-400 via-pink-400 to-blue-400 flex items-center justify-center p-4 relative overflow-hidden">
      <Card className="w-full max-w-md p-8 space-y-6 relative z-10 bg-yellow-300 border-4 border-black shadow-[12px_12px_0px_0px_rgba(0,0,0,1)]">
        <div className="text-center space-y-4">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-cyan-400 border-4 border-black shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] mb-4">
            <Languages size={40} className="text-black" />
          </div>
          <h1 className="text-4xl font-black text-black uppercase">Welcome to Study App</h1>
          <p className="text-black font-bold text-lg">
            Choose your preferred language to get started
          </p>
        </div>

        <div className="space-y-3">
          {languages.map((lang) => (
            <Button
              key={lang.code}
              size="lg"
              className="w-full justify-between text-left h-auto py-4 bg-white hover:bg-pink-300 text-black border-4 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] hover:translate-y-[-2px] transition-all font-black uppercase"
              onClick={() => handleLanguageSelect(lang.code)}
            >
              <div>
                <div className="font-black text-base">{lang.name}</div>
                <div className="text-sm font-bold">{lang.nativeName}</div>
              </div>
            </Button>
          ))}
        </div>
      </Card>
    </div>
  );
};
