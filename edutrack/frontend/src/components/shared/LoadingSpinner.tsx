// LoadingSpinner.tsx
import { cn } from "@/lib/utils";
export default function LoadingSpinner({ fullScreen, size = "md" }: { fullScreen?: boolean; size?: "sm" | "md" | "lg" }) {
  const s = { sm: "h-5 w-5 border-2", md: "h-8 w-8 border-2", lg: "h-12 w-12 border-[3px]" }[size];
  const spinner = <div className={cn("rounded-full border-slate-600 border-t-brand-500 animate-spin", s)} />;
  if (fullScreen) return <div className="min-h-screen flex items-center justify-center bg-slate-950">{spinner}</div>;
  return <div className="flex items-center justify-center p-8">{spinner}</div>;
}
