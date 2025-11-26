import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Languages } from "lucide-react";

interface LanguageSelectorProps {
  onSelect: (language: "en" | "ms" | "zh") => void;
}

const languages = [
  { code: "en" as const, name: "English", nativeName: "English" },
  { code: "ms" as const, name: "Malay", nativeName: "Bahasa Melayu" },
  { code: "zh" as const, name: "Chinese", nativeName: "中文" },
];

export const LanguageSelector = ({ onSelect }: LanguageSelectorProps) => {
  return (
    <div className="min-h-screen gradient-subtle flex items-center justify-center p-4">
      <Card className="w-full max-w-md p-8 space-y-6 shadow-xl">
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
              className="w-full justify-between text-left h-auto py-4"
              onClick={() => onSelect(lang.code)}
            >
              <div>
                <div className="font-semibold text-base">{lang.name}</div>
                <div className="text-sm text-muted-foreground">{lang.nativeName}</div>
              </div>
            </Button>
          ))}
        </div>
      </Card>
    </div>
  );
};
