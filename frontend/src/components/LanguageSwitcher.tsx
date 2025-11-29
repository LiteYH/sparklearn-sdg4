import { Button } from "@/components/ui/button";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";
import { Languages } from "lucide-react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import { languages, SupportedLanguage, getLanguageName } from "@/utils/language";

export const LanguageSwitcher = () => {
  const navigate = useNavigate();
  const { lang } = useParams<{ lang?: SupportedLanguage }>();
  const location = useLocation();

  const switchLanguage = (newLang: SupportedLanguage) => {
    const currentPath = location.pathname;
    let newPath: string;
    
    if (lang) {
      // Replace current language in path
      newPath = currentPath.replace(`/${lang}`, `/${newLang}`);
    } else {
      // Add language to path
      newPath = `/${newLang}${currentPath}`;
    }
    
    navigate(newPath);
  };

  const currentLanguage = lang || "en";
  
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" className="gap-2">
          <Languages size={16} />
          {getLanguageName(currentLanguage)}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {languages.map((language) => (
          <DropdownMenuItem
            key={language.code}
            onClick={() => switchLanguage(language.code)}
            className={currentLanguage === language.code ? "bg-accent" : ""}
          >
            <div>
              <div className="font-medium">{language.name}</div>
              <div className="text-sm text-muted-foreground">{language.nativeName}</div>
            </div>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};