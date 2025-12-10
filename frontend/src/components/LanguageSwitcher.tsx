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
        <Button size="sm" className="gap-2 bg-cyan-300 hover:bg-cyan-400 text-black border-4 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] hover:translate-y-[-2px] transition-all font-black uppercase">
          <Languages size={16} className="text-black" />
          {getLanguageName(currentLanguage)}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="bg-white border-4 border-black shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] p-2">
        {languages.map((language) => (
          <DropdownMenuItem
            key={language.code}
            onClick={() => switchLanguage(language.code)}
            className={`cursor-pointer my-1 border-2 border-black p-3 font-bold ${
              currentLanguage === language.code 
                ? "bg-yellow-300 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]" 
                : "bg-white hover:bg-pink-200 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]"
            }`}
          >
            <div>
              <div className="font-black text-black uppercase">{language.name}</div>
              <div className="text-sm font-bold text-black">{language.nativeName}</div>
            </div>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};