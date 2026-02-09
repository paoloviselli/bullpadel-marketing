"use client";

import { cn } from "@/lib/utils";

interface LogoProps {
  className?: string;
  size?: "sm" | "md" | "lg";
  variant?: "full" | "mark";
}

export function Logo({ className, size = "md", variant = "full" }: LogoProps) {
  const sizeClasses = {
    sm: "text-sm",
    md: "text-lg",
    lg: "text-2xl",
  };

  return (
    <div className={cn("flex items-center gap-2", sizeClasses[size], className)}>
      <div className={cn(
        "flex items-center justify-center rounded-md font-black tracking-tighter",
        size === "sm" && "w-6 h-6 text-[10px]",
        size === "md" && "w-8 h-8 text-xs",
        size === "lg" && "w-10 h-10 text-sm",
        "bg-current/10"
      )}>
        <span>B</span>
      </div>
      {variant === "full" && (
        <div className="flex flex-col leading-none">
          <span className="font-bold tracking-tight">Bull Studio</span>
        </div>
      )}
    </div>
  );
}
