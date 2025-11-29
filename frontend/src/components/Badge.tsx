import { cn } from "@/lib/utils";
import { Star, Trophy, Flame, Book, Lightbulb, Crown } from "lucide-react";

interface BadgeProps {
  type: "star" | "trophy" | "streak" | "book" | "lightbulb" | "crown";
  earned?: boolean;
  size?: "sm" | "md" | "lg";
  className?: string;
}

const badgeConfig = {
  star: { icon: Star, color: "text-accent" },
  trophy: { icon: Trophy, color: "text-warning" },
  streak: { icon: Flame, color: "text-destructive" },
  book: { icon: Book, color: "text-primary" },
  lightbulb: { icon: Lightbulb, color: "text-accent" },
  crown: { icon: Crown, color: "text-warning" },
};

const sizeClasses = {
  sm: "w-12 h-12",
  md: "w-16 h-16",
  lg: "w-20 h-20",
};

const iconSizes = {
  sm: 24,
  md: 32,
  lg: 40,
};

export const BadgeComponent = ({ 
  type, 
  earned = false, 
  size = "md",
  className 
}: BadgeProps) => {
  const config = badgeConfig[type];
  const Icon = config.icon;

  return (
    <div
      className={cn(
        "relative flex items-center justify-center rounded-full transition-all duration-300",
        sizeClasses[size],
        earned
          ? "bg-gradient-to-br from-orange-500 via-pink-500 to-purple-500 border-4 border-orange-400/50 shadow-lg shadow-orange-500/40 animate-pulse-glow"
          : "bg-white border-4 border-gray-300 shadow-md",
        className
      )}
    >
      {earned && (
        <div className="absolute inset-0 rounded-full bg-gradient-to-br from-orange-400/20 to-pink-400/20 animate-pulse" />
      )}
      <Icon 
        size={iconSizes[size]} 
        className={cn(
          "transition-all relative z-10",
          earned 
            ? "text-white drop-shadow-lg" 
            : "text-gray-400"
        )}
        strokeWidth={earned ? 2.5 : 2}
      />
      {earned && (
        <div className="absolute -top-1 -right-1 w-6 h-6 bg-green-500 rounded-full border-2 border-white flex items-center justify-center">
          <span className="text-white text-xs font-bold">✓</span>
        </div>
      )}
    </div>
  );
};
