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
        "relative flex items-center justify-center rounded-full border-4 transition-all duration-300",
        sizeClasses[size],
        earned
          ? "bg-gradient-to-br from-accent to-warning border-accent shadow-glow animate-pulse-glow"
          : "bg-muted border-muted-foreground/20 opacity-50 grayscale",
        className
      )}
    >
      <Icon 
        size={iconSizes[size]} 
        className={cn(
          "transition-colors",
          earned ? config.color : "text-muted-foreground"
        )}
      />
    </div>
  );
};
