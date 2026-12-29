import { useState, type FormEvent } from 'react';
import { ArrowRight } from 'lucide-react';
import type { FollowUpEntry } from '../types/decision';

interface FollowUpBarProps {
  leadingOptionLabel: string;
  followUps: FollowUpEntry[];
  isAsking: boolean;
  error: string | null;
  onAsk: (question: string) => void;
}

export function FollowUpBar({
  leadingOptionLabel,
  followUps,
  isAsking,
  error,
  onAsk,
}: FollowUpBarProps) {
  const [draft, setDraft] = useState('');

  const defaultSuggestions = [
    `Play devil's advocate against ${leadingOptionLabel}`,
    'What hidden costs or second-order risks am I missing?',
    'How does this change if I want the most reversible option?',
  ];

  const latestSuggestions =
    followUps.length > 0 && followUps[followUps.length - 1].suggestedQuestions.length > 0
      ? followUps[followUps.length - 1].suggestedQuestions
      : defaultSuggestions;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!draft.trim() || isAsking) return;
    onAsk(draft.trim());
    setDraft('');
  };

  return (
    <section className="no-print mt-10 border-t border-[#E2E6EC] pt-8">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
        <h3 className="font-display text-[20px] font-medium text-[#14181F]">
          Stress-test this decision
        </h3>
        <span className="text-[12.5px] text-[#6A7585]">
          Ask a follow-up or shift a constraint
        </span>
      </div>

      {followUps.length > 0 && (
        <div className="mt-5 space-y-4">
          {followUps.map((entry) => (
            <div
              key={entry.id}
              className="rounded-xl border border-[#E2E6EC] bg-white p-5 space-y-3"
            >
              <div className="text-[13.5px] font-semibold text-[#14181F]">
                {entry.question}
              </div>
              <p className="text-[14px] leading-relaxed text-[#4C5868]">
                {entry.answer}
              </p>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-[#F1F3F6] pt-3 text-[13px]">
                <span className="text-[#14181F]">
                  <strong>Takeaway:</strong> {entry.keyTakeaway}
                </span>
                {entry.shiftsBalanceToward && (
                  <span className="text-[#1E3A5F]">
                    · Tilts toward {entry.shiftsBalanceToward}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-5">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <input
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="e.g., What if my timeline drops from 12 months to 3 months?"
            aria-label="Ask a follow-up question about this decision"
            className="flex-1 rounded-lg border border-[#CBD2DC] bg-white px-4 py-2.5 text-[14px] text-[#14181F] placeholder:text-[#6A7585] focus:border-[#1E3A5F]"
          />
          <button
            type="submit"
            disabled={isAsking || !draft.trim()}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#1E3A5F] px-5 py-2.5 text-[13.5px] font-medium text-white transition-colors hover:bg-[#172D4B] disabled:opacity-50 cursor-pointer whitespace-nowrap shrink-0"
          >
            <span>{isAsking ? 'Thinking…' : 'Ask'}</span>
            <ArrowRight className="h-4 w-4 shrink-0" />
          </button>
        </div>

        {error && (
          <p role="alert" className="mt-2 text-[13px] text-[#9B2C2C]">
            {error}
          </p>
        )}

        <div className="mt-3 flex flex-wrap gap-2">
          {latestSuggestions.map((prompt) => (
            <button
              key={prompt}
              type="button"
              disabled={isAsking}
              onClick={() => onAsk(prompt)}
              className="rounded-md border border-[#E2E6EC] bg-white px-3 py-1.5 text-[12.5px] text-[#4C5868] transition-colors hover:border-[#CBD2DC] hover:text-[#14181F] disabled:opacity-50 cursor-pointer text-left"
            >
              {prompt}
            </button>
          ))}
        </div>
      </form>
    </section>
  );
}
