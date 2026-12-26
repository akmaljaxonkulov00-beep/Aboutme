import { Sparkles } from "lucide-react";

interface EmptyStateProps {
  title: string;
  description?: string;
  compact?: boolean;
}

export function EmptyState({ title, description, compact }: EmptyStateProps) {
  return (
    <div
      className={`luxury-card rounded-2xl text-center border border-dashed border-[#c9a24b]/25 ${
        compact ? "px-6 py-8" : "px-8 py-14 sm:py-16"
      }`}
    >
      <div className="mx-auto mb-4 w-10 h-10 rounded-full border border-[#c9a24b]/30 bg-[#c9a24b]/5 flex items-center justify-center text-[#c9a24b]">
        <Sparkles className="w-4 h-4" />
      </div>
      <p className="font-serif text-xl sm:text-2xl text-[#ebe7df]">{title}</p>
      {description && (
        <p className="mt-2.5 text-sm text-[#8e897f] max-w-md mx-auto leading-relaxed">
          {description}
        </p>
      )}
    </div>
  );
}
