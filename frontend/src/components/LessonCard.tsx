import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ProgressBar } from "./ProgressBar";
import { BookOpen, Clock, Star } from "lucide-react";
import { cn } from "@/lib/utils";

interface LessonCardProps {
  title: string;
  description: string;
  progress: number;
  duration: string;
  difficulty: "beginner" | "intermediate" | "advanced";
  recommended?: boolean;
  onClick?: () => void;
}

const difficultyConfig = {
  beginner: { label: "Beginner", color: "text-success" },
  intermediate: { label: "Intermediate", color: "text-warning" },
  advanced: { label: "Advanced", color: "text-destructive" },
};

export const LessonCard = ({
  title,
  description,
  progress,
  duration,
  difficulty,
  recommended = false,
  onClick,
}: LessonCardProps) => {
  const diffConfig = difficultyConfig[difficulty];

  return (
    <Card
      className={cn(
        "group relative overflow-hidden transition-all duration-300 cursor-pointer bg-cyan-300 border-4 border-black shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] hover:shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] hover:translate-y-[-4px] transform",
        recommended ? "-rotate-1" : "rotate-1"
      )}
      onClick={onClick}
    >
      {recommended && (
        <div className="absolute top-0 right-0 bg-orange-400 text-black text-xs font-black uppercase px-3 py-2 border-l-4 border-b-4 border-black shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] flex items-center gap-1">
          <Star size={14} className="fill-current" />
          Recommended
        </div>
      )}
      
      <div className="p-6 space-y-4">
        <div>
          <h3 className="text-xl font-black mb-2 text-black uppercase group-hover:translate-x-1 transition-transform">
            {title}
          </h3>
          <p className="text-black text-sm line-clamp-2 font-bold">{description}</p>
        </div>

        <div className="flex items-center gap-4 text-sm text-black font-bold">
          <div className="flex items-center gap-1">
            <Clock size={16} />
            {duration}
          </div>
          <div className="flex items-center gap-1">
            <BookOpen size={16} />
            <span className={cn(
              "font-semibold",
              difficulty === "beginner" && "text-green-400",
              difficulty === "intermediate" && "text-orange-400",
              difficulty === "advanced" && "text-red-400"
            )}>{diffConfig.label}</span>
          </div>
        </div>

        {progress > 0 && (
          <ProgressBar value={progress} max={100} showLabel={false} />
        )}

        <Button 
          className="w-full font-black uppercase bg-black hover:bg-gray-800 text-white border-4 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[2px] hover:translate-y-[2px] transition-all"
          size="lg"
        >
          {progress > 0 ? "Continue" : "Start"} Lesson
        </Button>
      </div>
    </Card>
  );
};
