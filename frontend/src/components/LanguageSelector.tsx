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
      {/* Aurora Background */}
      <Aurora
        colorStops={["#8B5CF6", "#06B6D4", "#10B981"]}
        blend={0.6}
        amplitude={1.2}
        speed={0.3}
      />
      <Card className="w-full max-w-md p-8 space-y-6 shadow-xl relative z-10 bg-card/90 backdrop-blur-md border border-white/30">
        <div className="text-center space-y-4">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full gradient-primary shadow-glow mb-4">
            <Languages size={40} className="text-primary-foreground" />
          </div>
          <h1 className="text-3xl font-bold">Welcome to Study App</h1>
          <p className="text-muted-foreground">
            Choose your preferred language to get started
          </p>
        </div>

        <div className="space-y-3">
          {languages.map((lang) => (
            <Button
              key={lang.code}
              variant="outline"
              size="lg"
              className="w-full justify-between text-left h-auto py-4 bg-white/10 border-white/30 text-white hover:bg-white/20 hover:border-white/50 backdrop-blur-sm"
              onClick={() => handleLanguageSelect(lang.code)}
            >
              <div>
                <div className="font-semibold text-base text-white">{lang.name}</div>
                <div className="text-sm text-white/70">{lang.nativeName}</div>
              </div>
            </Button>
          ))}
        </div>
      </Card>
    </div>
  );
};
