import { cn } from "@/lib/utils";
import { Star, Trophy, Flame, Book, Lightbulb, Crown } from "lucide-react";

interface BadgeProps {
  type: "star" | "trophy" | "streak" | "book" | "lightbulb" | "crown";
  earned?: boolean;
  size?: "sm" | "md" | "lg";
  className?: string;
}

// Neo-brutalism style badge configuration with bold colors
const badgeConfig = {
  star: { 
    icon: Star, 
    earnedBg: "bg-yellow-400",
    unearnedBg: "bg-gray-200",
    iconColor: "text-black",
    shadow: "shadow-[6px_6px_0px_0px_rgba(0,0,0,1)]",
    hoverShadow: "hover:shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]"
  },
  trophy: { 
    icon: Trophy, 
    earnedBg: "bg-orange-400",
    unearnedBg: "bg-gray-200",
    iconColor: "text-black",
    shadow: "shadow-[6px_6px_0px_0px_rgba(0,0,0,1)]",
    hoverShadow: "hover:shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]"
  },
  streak: { 
    icon: Flame, 
    earnedBg: "bg-red-400",
    unearnedBg: "bg-gray-200",
    iconColor: "text-black",
    shadow: "shadow-[6px_6px_0px_0px_rgba(0,0,0,1)]",
    hoverShadow: "hover:shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]"
  },
  book: { 
    icon: Book, 
    earnedBg: "bg-purple-400",
    unearnedBg: "bg-gray-200",
    iconColor: "text-black",
    shadow: "shadow-[6px_6px_0px_0px_rgba(0,0,0,1)]",
    hoverShadow: "hover:shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]"
  },
  lightbulb: { 
    icon: Lightbulb, 
    earnedBg: "bg-cyan-400",
    unearnedBg: "bg-gray-200",
    iconColor: "text-black",
    shadow: "shadow-[6px_6px_0px_0px_rgba(0,0,0,1)]",
    hoverShadow: "hover:shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]"
  },
  crown: { 
    icon: Crown, 
    earnedBg: "bg-pink-400",
    unearnedBg: "bg-gray-200",
    iconColor: "text-black",
    shadow: "shadow-[6px_6px_0px_0px_rgba(0,0,0,1)]",
    hoverShadow: "hover:shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]"
  },
};

const sizeClasses = {
  sm: "w-12 h-12",
  md: "w-16 h-16",
  lg: "w-20 h-20",
};

const iconSizes = {
  sm: 20,
  md: 28,
  lg: 36,
};

const checkmarkSizes = {
  sm: "w-5 h-5 -top-1 -right-1",
  md: "w-6 h-6 -top-1 -right-1",
  lg: "w-8 h-8 -top-2 -right-2",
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
        "relative flex items-center justify-center rounded-full transition-all duration-300 border-4 border-black transform",
        sizeClasses[size],
        earned
          ? cn(
              config.earnedBg,
              config.shadow,
              config.hoverShadow,
              "hover:translate-y-[-2px] hover:rotate-3 cursor-pointer"
            )
          : cn(
              config.unearnedBg,
              "shadow-[3px_3px_0px_0px_rgba(0,0,0,0.3)] opacity-60"
            ),
        earned ? "-rotate-2" : "rotate-0",
        className
      )}
    >
      <Icon 
        size={iconSizes[size]} 
        className={cn(
          "transition-all relative z-10",
          earned 
            ? "text-black font-bold" 
            : "text-gray-400"
        )}
        strokeWidth={earned ? 3 : 2}
        fill={earned ? "currentColor" : "none"}
      />
      {earned && (
        <div 
          className={cn(
            "absolute bg-green-400 rounded-full border-4 border-black flex items-center justify-center shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] transform rotate-12",
            checkmarkSizes[size]
          )}
        >
          <span className="text-black text-xs font-black">✓</span>
        </div>
      )}
    </div>
  );
};
