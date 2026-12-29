import { computeWeightedScores } from '../lib/storage';
import type { DecisionAnalysisResult } from '../types/decision';

interface ComparisonTableViewProps {
  analysis: DecisionAnalysisResult;
  onWeightChange: (criterionId: string, weight: number) => void;
  onScoreChange: (criterionId: string, optionId: string, score: number) => void;
}

export function ComparisonTableView({
  analysis,
  onWeightChange,
  onScoreChange,
}: ComparisonTableViewProps) {
  const weightedScores = computeWeightedScores(analysis);
  const leader = weightedScores[0];
  const runnerUp = weightedScores[1];
  const isTied = leader && runnerUp && leader.weightedScore === runnerUp.weightedScore;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 rounded-xl border border-[#E2E6EC] bg-white px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="text-[12px] text-[#6A7585]">Current weighted leader</div>
          <div className="mt-0.5 text-[16px] font-semibold text-[#14181F]">
            {isTied
              ? `Tied between ${leader.label} and ${runnerUp.label}`
              : leader?.label ?? '—'}
          </div>
        </div>
        <p className="text-[13px] text-[#4C5868] max-w-md sm:text-right">
          Adjust criterion weights (1–5) or click any score to override it. Totals recalculate immediately.
        </p>
      </div>

      <div className="rounded-xl border border-[#E2E6EC] bg-white overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px] border-collapse text-left">
            <thead>
              <tr className="border-b border-[#E2E6EC] bg-[#F7F8FA]">
                <th className="w-[210px] px-5 py-3.5 text-[12.5px] font-semibold text-[#4C5868]">
                  Criterion
                </th>
                <th className="w-[150px] px-4 py-3.5 text-[12.5px] font-semibold text-[#4C5868]">
                  Importance
                </th>
                {analysis.options.map((option) => {
                  const isLeader = !isTied && leader?.optionId === option.id;
                  return (
                    <th
                      key={option.id}
                      className={`px-5 py-3.5 text-[13px] font-semibold align-bottom ${
                        isLeader ? 'text-[#1E3A5F]' : 'text-[#14181F]'
                      }`}
                    >
                      <div>{option.label}</div>
                      {isLeader && (
                        <div className="mt-0.5 text-[11.5px] font-medium text-[#1E3A5F]">
                          Leading
                        </div>
                      )}
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E6EC]">
              {analysis.comparison.criteria.map((criterion) => (
                <tr
                  key={criterion.id}
                  className="align-top transition-colors hover:bg-[#F7F8FA]/60"
                >
                  <td className="px-5 py-4">
                    <div className="text-[14px] font-medium text-[#14181F]">
                      {criterion.name}
                    </div>
                  </td>

                  <td className="px-4 py-4">
                    <div className="flex items-center gap-1" role="group" aria-label={`Weight for ${criterion.name}`}>
                      {[1, 2, 3, 4, 5].map((value) => {
                        const active = value <= criterion.weight;
                        return (
                          <button
                            key={value}
                            type="button"
                            onClick={() => onWeightChange(criterion.id, value)}
                            aria-label={`Set ${criterion.name} importance to ${value} of 5`}
                            className={`h-6 w-6 rounded text-[11.5px] font-mono tabular-nums transition-colors cursor-pointer ${
                              active
                                ? 'bg-[#1E3A5F] text-white'
                                : 'bg-[#F1F3F6] text-[#6A7585] hover:bg-[#E2E6EC] hover:text-[#14181F]'
                            }`}
                          >
                            {value}
                          </button>
                        );
                      })}
                    </div>
                    <div className="mt-1 font-mono text-[11.5px] text-[#6A7585] tabular-nums">
                      Weight {criterion.weight}/5
                    </div>
                  </td>

                  {analysis.options.map((option) => {
                    const cell = criterion.cells.find((c) => c.optionId === option.id);
                    const score = cell?.score ?? 3;
                    const weightedPoints = score * criterion.weight;

                    return (
                      <td key={option.id} className="px-5 py-4">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-1" role="group" aria-label={`${option.label} score for ${criterion.name}`}>
                            {[1, 2, 3, 4, 5].map((n) => (
                              <button
                                key={n}
                                type="button"
                                onClick={() => onScoreChange(criterion.id, option.id, n)}
                                aria-label={`Rate ${option.label} on ${criterion.name} as ${n} of 5`}
                                className={`h-6 w-6 rounded text-[11.5px] font-mono tabular-nums transition-colors cursor-pointer ${
                                  n === score
                                    ? 'bg-[#14181F] text-white font-medium'
                                    : n < score
                                      ? 'bg-[#E2E6EC] text-[#14181F] hover:bg-[#CBD2DC]'
                                      : 'bg-[#F7F8FA] text-[#6A7585] hover:bg-[#E2E6EC]'
                                }`}
                              >
                                {n}
                              </button>
                            ))}
                          </div>
                          <span className="font-mono text-[12px] text-[#6A7585] tabular-nums whitespace-nowrap">
                            {weightedPoints} pts
                          </span>
                        </div>
                        {cell?.assessment && (
                          <p className="mt-2 text-[13px] leading-relaxed text-[#4C5868]">
                            {cell.assessment}
                          </p>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t border-[#CBD2DC] bg-[#F7F8FA]">
                <td className="px-5 py-4 text-[13.5px] font-semibold text-[#14181F]">
                  Weighted total
                </td>
                <td className="px-4 py-4 font-mono text-[12.5px] text-[#6A7585] tabular-nums">
                  {leader ? `Out of ${leader.maxPossible}` : '—'}
                </td>
                {analysis.options.map((option) => {
                  const stat = weightedScores.find((s) => s.optionId === option.id);
                  const isLeader = !isTied && leader?.optionId === option.id;
                  return (
                    <td key={option.id} className="px-5 py-4">
                      <div className="flex items-baseline gap-2 tabular-nums">
                        <span
                          className={`font-mono text-[20px] font-medium ${
                            isLeader ? 'text-[#1E3A5F]' : 'text-[#14181F]'
                          }`}
                        >
                          {stat?.weightedScore ?? 0}
                        </span>
                        <span className="font-mono text-[13px] text-[#6A7585]">
                          / {stat?.maxPossible ?? 0} ({stat?.percentage ?? 0}%)
                        </span>
                      </div>
                      <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#E2E6EC]">
                        <div
                          className={`h-full transition-all duration-200 ${
                            isLeader ? 'bg-[#1E3A5F]' : 'bg-[#7A8798]'
                          }`}
                          style={{ width: `${stat?.percentage ?? 0}%` }}
                        />
                      </div>
                    </td>
                  );
                })}
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </div>
  );
}
