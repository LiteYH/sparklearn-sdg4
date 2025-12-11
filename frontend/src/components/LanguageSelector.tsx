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
    <div className="min-h-screen bg-black flex items-center justify-center p-4 relative overflow-hidden">
      <Card className="w-full max-w-md p-8 space-y-6 relative z-10 bg-gradient-to-br from-cyan-400 to-purple-400 border-8 border-white shadow-[16px_16px_0px_0px_rgba(255,255,255,1)] transform rotate-1">
        <div className="text-center space-y-4">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-black border-4 border-white shadow-[6px_6px_0px_0px_rgba(255,255,255,0.5)] mb-4 transform -rotate-3">
            <Languages size={40} className="text-white" />
          </div>
          <h1 className="text-4xl font-black text-black uppercase drop-shadow-[3px_3px_0px_rgba(255,255,255,0.5)]">Welcome to SparkLearn</h1>
          <p className="text-black font-black text-lg">
            Choose your preferred language to get started
          </p>
        </div>

        <div className="space-y-3">
          {languages.map((lang) => (
            <Button
              key={lang.code}
              size="lg"
              className="w-full justify-between text-left h-auto py-4 bg-black hover:bg-gray-900 text-white border-4 border-white shadow-[6px_6px_0px_0px_rgba(255,255,255,1)] hover:shadow-[8px_8px_0px_0px_rgba(255,255,255,1)] hover:translate-y-[-2px] transition-all font-black uppercase"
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
