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
        "group relative overflow-hidden transition-all duration-300 hover:shadow-lg hover:-translate-y-1 cursor-pointer bg-gray-900/60 backdrop-blur-md border border-gray-700/50 hover:border-purple-500/50",
        recommended && "ring-2 ring-purple-500 shadow-lg shadow-purple-500/20"
      )}
      onClick={onClick}
    >
      {recommended && (
        <div className="absolute top-0 right-0 bg-gradient-to-r from-orange-500 to-yellow-500 text-white text-xs font-bold px-3 py-1 rounded-bl-lg flex items-center gap-1">
          <Star size={12} className="fill-current" />
          Recommended
        </div>
      )}
      
      <div className="p-6 space-y-4">
        <div>
          <h3 className="text-xl font-bold mb-2 text-white group-hover:text-purple-400 transition-colors">
            {title}
          </h3>
          <p className="text-gray-300 text-sm line-clamp-2">{description}</p>
        </div>

        <div className="flex items-center gap-4 text-sm text-gray-400">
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
          className={cn(
            "w-full font-semibold",
            recommended 
              ? "bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white" 
              : "bg-purple-600 hover:bg-purple-700 text-white"
          )}
          size="lg"
        >
          {progress > 0 ? "Continue" : "Start"} Lesson
        </Button>
      </div>
    </Card>
  );
};
