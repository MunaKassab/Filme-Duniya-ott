import { cn } from "../lib/format";

export function Logo({
  className,
  size = "md",
}: {
  className?: string;
  size?: "sm" | "md" | "lg" | "xl";
}) {
  const sizes = {
    sm: "text-xl",
    md: "text-2xl",
    lg: "text-4xl",
    xl: "text-6xl md:text-7xl",
  };
  return (
    <span
      className={cn(
        "font-display tracking-tight inline-flex items-center gap-0.5",
        sizes[size],
        className
      )}
      aria-label="StreamFlix"
    >
      <span className="text-brand-500">STREAM</span>
      <span className="gradient-text">FLIX</span>
    </span>
  );
}
