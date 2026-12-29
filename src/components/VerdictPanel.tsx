import { computeWeightedScores } from '../lib/storage';
import type { DecisionAnalysisResult } from '../types/decision';

interface VerdictPanelProps {
  analysis: DecisionAnalysisResult;
  onJumpToComparison: () => void;
}

export function VerdictPanel({ analysis, onJumpToComparison }: VerdictPanelProps) {
  const { verdict } = analysis;
  const scores = computeWeightedScores(analysis);
  const matrixLeader = scores[0];
  const matrixDiffers =
    matrixLeader &&
    scores[1] &&
    matrixLeader.weightedScore !== scores[1].weightedScore &&
    matrixLeader.optionId !== verdict.leadingOptionId;

  return (
    <div className="space-y-6">
      <section className="print-break-inside-avoid rounded-xl border border-[#E2E6EC] bg-white p-6 md:p-8">
        <div className="text-[12.5px] font-medium text-[#1E3A5F]">
          Recommended tie-breaker
        </div>
        <h3 className="mt-2 font-display text-[28px] font-medium leading-[1.18] tracking-[-0.015em] text-[#14181F] [text-wrap:balance]">
          {verdict.leadingOptionLabel}
        </h3>
        <p className="mt-2 text-[16px] font-medium text-[#14181F]">
          {verdict.headline}
        </p>
        <p className="mt-4 max-w-3xl text-[15px] leading-[1.68] text-[#4C5868]">
          {verdict.rationale}
        </p>

        {matrixDiffers && (
          <div className="mt-5 flex flex-col gap-2 rounded-lg border border-[#1E3A5F]/20 bg-[#EFF5FC] px-4 py-3 text-[13.5px] text-[#14181F] sm:flex-row sm:items-center sm:justify-between">
            <span>
              Based on your edited weights in the Comparison Table, <strong>{matrixLeader.label}</strong> currently scores highest ({matrixLeader.weightedScore}/{matrixLeader.maxPossible}).
            </span>
            <button
              type="button"
              onClick={onJumpToComparison}
              className="shrink-0 text-[13px] font-semibold text-[#1E3A5F] hover:underline underline-offset-2 cursor-pointer whitespace-nowrap"
            >
              Review table
            </button>
          </div>
        )}
      </section>

      <div className="grid gap-6 md:grid-cols-3">
        <div className="print-break-inside-avoid rounded-xl border border-[#E2E6EC] bg-white p-6">
          <h4 className="text-[13.5px] font-semibold text-[#14181F]">
            When to choose the alternative
          </h4>
          <p className="mt-2.5 text-[14px] leading-relaxed text-[#4C5868]">
            {verdict.whenToChooseAlternative}
          </p>
        </div>

        <div className="print-break-inside-avoid rounded-xl border border-[#E2E6EC] bg-white p-6">
          <h4 className="text-[13.5px] font-semibold text-[#8F5200]">
            Key blind spot to check
          </h4>
          <p className="mt-2.5 text-[14px] leading-relaxed text-[#4C5868]">
            {verdict.keyBlindSpot}
          </p>
        </div>

        <div className="print-break-inside-avoid rounded-xl border border-[#E2E6EC] bg-white p-6">
          <h4 className="text-[13.5px] font-semibold text-[#156241]">
            Next concrete step
          </h4>
          <p className="mt-2.5 text-[14px] leading-relaxed text-[#4C5868]">
            {verdict.nextStep}
          </p>
        </div>
      </div>

      <section className="print-break-inside-avoid rounded-xl border border-[#E2E6EC] bg-white p-6">
        <div className="flex items-baseline justify-between gap-4">
          <h4 className="text-[13.5px] font-semibold text-[#14181F]">
            Weighted comparison standing
          </h4>
          <button
            type="button"
            onClick={onJumpToComparison}
            className="no-print text-[12.5px] font-medium text-[#1E3A5F] hover:underline underline-offset-2 cursor-pointer"
          >
            Adjust weights
          </button>
        </div>

        <div className="mt-4 space-y-4">
          {scores.map((row, idx) => (
            <div key={row.optionId}>
              <div className="flex items-baseline justify-between gap-4 text-[14px]">
                <span className="font-medium text-[#14181F]">
                  {idx + 1}. {row.label}
                </span>
                <span className="font-mono text-[13px] text-[#4C5868] tabular-nums">
                  {row.weightedScore} / {row.maxPossible} ({row.percentage}%)
                </span>
              </div>
              <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-[#F1F3F6]">
                <div
                  className={`h-full transition-all duration-200 ${
                    idx === 0 ? 'bg-[#1E3A5F]' : 'bg-[#9AA5B4]'
                  }`}
                  style={{ width: `${row.percentage}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
