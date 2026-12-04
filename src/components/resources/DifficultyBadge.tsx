import type { Difficulty } from "@/generated/prisma/enums";
import { cn } from "@/lib/utils";
import { DIFFICULTY_LABEL } from "./labels";

// Background + bar count show the level; the word is always written, so colour is never the only cue.
const STYLE: Record<Difficulty, { tone: string; bars: number }> = {
  BEGINNER: { tone: "bg-approved-soft", bars: 1 },
  INTERMEDIATE: { tone: "bg-sage/50", bars: 2 },
  ADVANCED: { tone: "bg-pending-soft", bars: 3 },
  EXPERT: { tone: "bg-rejected-soft", bars: 4 },
};

/** Small pill with the difficulty level and a 4-step bar indicator. */
export function DifficultyBadge({ difficulty, className }: { difficulty: Difficulty; className?: string }) {
  const { tone, bars } = STYLE[difficulty];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold text-text-main",
        tone,
        className,
      )}
    >
      <span className="flex items-end gap-px" aria-hidden="true">
        {[1, 2, 3, 4].map((i) => (
          <span
            key={i}
            className={cn("w-[3px] rounded-sm", i <= bars ? "bg-primary-deep" : "bg-primary-deep/20")}
            style={{ height: `${4 + i * 2}px` }}
          />
        ))}
      </span>
      {DIFFICULTY_LABEL[difficulty]}
    </span>
  );
}
