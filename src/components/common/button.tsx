import * as React from "react";
import { cn } from "@/lib/utils";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
}
export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", ...props }, ref) => {
    const variants = {
      primary: "bg-teal-700 text-white hover:bg-teal-800 border-transparent",
      secondary: "bg-slate-900 text-white hover:bg-slate-800 border-transparent",
      outline: "bg-white text-slate-800 border-slate-300 hover:bg-slate-50",
      ghost: "bg-transparent text-slate-700 border-transparent hover:bg-slate-100",
      danger: "bg-red-600 text-white hover:bg-red-700 border-transparent",
    };
    const sizes = { sm: "h-8 px-3 text-sm", md: "h-10 px-4 text-sm", lg: "h-11 px-5 text-base" };
    return (
      <button ref={ref} className={cn("inline-flex items-center justify-center gap-2 rounded-lg border font-medium transition-colors disabled:opacity-50 disabled:pointer-events-none", variants[variant], sizes[size], className)} {...props} />
    );
  }
);
Button.displayName = "Button";
