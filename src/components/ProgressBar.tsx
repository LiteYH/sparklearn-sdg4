import { cn } from "@/lib/utils";

interface ProgressBarProps {
  value: number;
  max?: number;
  className?: string;
  showLabel?: boolean;
  variant?: "primary" | "success" | "accent";
}

export const ProgressBar = ({ 
  value, 
  max = 100, 
  className, 
  showLabel = true,
  variant = "primary" 
}: ProgressBarProps) => {
  const percentage = Math.min((value / max) * 100, 100);
  
  const variantClasses = {
    primary: "gradient-primary",
    success: "gradient-success",
    accent: "gradient-accent",
  };

  return (
    <div className={cn("w-full", className)}>
      <div className="relative h-3 w-full overflow-hidden rounded-full bg-muted">
        <div
          className={cn(
            "h-full transition-all duration-500 ease-out rounded-full",
            variantClasses[variant]
          )}
          style={{ width: `${percentage}%` }}
        />
      </div>
      {showLabel && (
        <p className="mt-2 text-sm font-medium text-muted-foreground text-center">
          {value} / {max}
        </p>
      )}
    </div>
  );
};
