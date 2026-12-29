import { useState, type FormEvent } from 'react';
import { Eye, EyeOff, Plus } from 'lucide-react';
import { impactToPoints } from '../lib/storage';
import type {
  DecisionAnalysisResult,
  ImpactLevel,
  ProConItem,
} from '../types/decision';

interface ProsConsViewProps {
  analysis: DecisionAnalysisResult;
  onToggleDismiss: (optionId: string, side: 'pros' | 'cons', itemId: string) => void;
  onCycleImpact: (optionId: string, side: 'pros' | 'cons', itemId: string) => void;
  onAddCustomItem: (
    optionId: string,
    side: 'pros' | 'cons',
    point: string,
    impact: ImpactLevel,
  ) => void;
}

const IMPACT_LABEL: Record<ImpactLevel, string> = {
  high: 'High impact',
  medium: 'Medium impact',
  low: 'Low impact',
};

const IMPACT_TONE: Record<ImpactLevel, string> = {
  high: 'text-[#14181F] font-medium',
  medium: 'text-[#4C5868]',
  low: 'text-[#6A7585]',
};

function computeSideTotal(items: ProConItem[]): number {
  return items
    .filter((i) => !i.dismissed)
    .reduce((sum, i) => sum + impactToPoints(i.impact), 0);
}

export function ProsConsView({
  analysis,
  onToggleDismiss,
  onCycleImpact,
  onAddCustomItem,
}: ProsConsViewProps) {
  const [addingFor, setAddingFor] = useState<{
    optionId: string;
    side: 'pros' | 'cons';
  } | null>(null);
  const [draftPoint, setDraftPoint] = useState('');
  const [draftImpact, setDraftImpact] = useState<ImpactLevel>('medium');

  const handleAddSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!addingFor || !draftPoint.trim()) return;
    onAddCustomItem(addingFor.optionId, addingFor.side, draftPoint.trim(), draftImpact);
    setDraftPoint('');
    setDraftImpact('medium');
    setAddingFor(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
        <p className="text-[13.5px] text-[#4C5868]">
          Click any item&rsquo;s impact label to adjust how strongly it weighs, or mute points that don&rsquo;t apply to you.
        </p>
        <span className="text-[12px] text-[#6A7585] tabular-nums whitespace-nowrap">
          High = 3 pts · Med = 2 · Low = 1
        </span>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {analysis.options.map((option) => {
          const entry = analysis.prosCons.find((p) => p.optionId === option.id);
          const pros = entry?.pros ?? [];
          const cons = entry?.cons ?? [];
          const proTotal = computeSideTotal(pros);
          const conTotal = computeSideTotal(cons);
          const netScore = proTotal - conTotal;
          const combined = proTotal + conTotal;
          const proPercent = combined > 0 ? Math.round((proTotal / combined) * 100) : 50;

          return (
            <section
              key={option.id}
              className="print-break-inside-avoid flex flex-col rounded-xl border border-[#E2E6EC] bg-white overflow-hidden"
            >
              <div className="border-b border-[#E2E6EC] px-6 py-5">
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <h3 className="font-display text-[20px] font-medium leading-snug text-[#14181F]">
                      {option.label}
                    </h3>
                    <p className="mt-1 text-[13.5px] leading-relaxed text-[#4C5868]">
                      {option.summary}
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <div className="text-[11.5px] text-[#6A7585]">Net balance</div>
                    <div
                      className={`font-mono text-[18px] font-medium tabular-nums ${
                        netScore > 0
                          ? 'text-[#156241]'
                          : netScore < 0
                            ? 'text-[#9B2C2C]'
                            : 'text-[#4C5868]'
                      }`}
                    >
                      {netScore > 0 ? `+${netScore}` : netScore}
                    </div>
                  </div>
                </div>

                <div className="mt-4">
                  <div
                    className="flex h-1.5 w-full overflow-hidden rounded-full bg-[#FDF2F2]"
                    aria-hidden="true"
                  >
                    <div
                      className="h-full bg-[#156241] transition-all duration-200"
                      style={{ width: `${proPercent}%` }}
                    />
                  </div>
                  <div className="mt-1.5 flex items-center justify-between text-[12px] tabular-nums">
                    <span className="text-[#156241]">
                      Pros: {pros.filter((p) => !p.dismissed).length} active ({proTotal} pts)
                    </span>
                    <span className="text-[#9B2C2C]">
                      Cons: {cons.filter((c) => !c.dismissed).length} active ({conTotal} pts)
                    </span>
                  </div>
                </div>
              </div>

              <div className="divide-y divide-[#E2E6EC] flex-1">
                {(['pros', 'cons'] as const).map((side) => {
                  const items = side === 'pros' ? pros : cons;
                  const isPro = side === 'pros';
                  const isAddingHere =
                    addingFor?.optionId === option.id && addingFor.side === side;

                  return (
                    <div key={side} className="px-6 py-5">
                      <div className="flex items-center justify-between gap-2">
                        <h4
                          className={`text-[13px] font-semibold ${
                            isPro ? 'text-[#156241]' : 'text-[#9B2C2C]'
                          }`}
                        >
                          {isPro ? 'Pros' : 'Cons'}
                        </h4>
                        <button
                          type="button"
                          onClick={() => {
                            setAddingFor(isAddingHere ? null : { optionId: option.id, side });
                            setDraftPoint('');
                          }}
                          className="no-print inline-flex items-center gap-1 text-[12px] font-medium text-[#4C5868] hover:text-[#1E3A5F] cursor-pointer whitespace-nowrap"
                        >
                          <Plus className="h-3.5 w-3.5" />
                          <span>Add {isPro ? 'pro' : 'con'}</span>
                        </button>
                      </div>

                      <ul className="mt-3 divide-y divide-[#F1F3F6]">
                        {items.map((item) => (
                          <li
                            key={item.id}
                            className={`py-3 first:pt-1 last:pb-1 transition-opacity duration-150 ${
                              item.dismissed ? 'opacity-45' : 'opacity-100'
                            }`}
                          >
                            <div className="flex items-start justify-between gap-3">
                              <div className="min-w-0">
                                <div
                                  className={`text-[14px] font-medium leading-snug text-[#14181F] ${
                                    item.dismissed ? 'line-through' : ''
                                  }`}
                                >
                                  {item.point}
                                </div>
                                {item.detail && (
                                  <p className="mt-1 text-[13px] leading-relaxed text-[#4C5868]">
                                    {item.detail}
                                  </p>
                                )}
                                <div className="mt-1.5 flex items-center gap-2 text-[12px] text-[#6A7585]">
                                  <button
                                    type="button"
                                    onClick={() => onCycleImpact(option.id, side, item.id)}
                                    title="Click to cycle impact level"
                                    className={`hover:underline underline-offset-2 cursor-pointer ${
                                      IMPACT_TONE[item.impact]
                                    }`}
                                  >
                                    {IMPACT_LABEL[item.impact]}
                                  </button>
                                  {item.isCustom && (
                                    <>
                                      <span aria-hidden="true">·</span>
                                      <span>Added by you</span>
                                    </>
                                  )}
                                  {item.dismissed && (
                                    <>
                                      <span aria-hidden="true">·</span>
                                      <span>Excluded</span>
                                    </>
                                  )}
                                </div>
                              </div>

                              <button
                                type="button"
                                onClick={() => onToggleDismiss(option.id, side, item.id)}
                                aria-label={item.dismissed ? 'Restore point' : 'Exclude point'}
                                title={item.dismissed ? 'Include this point again' : 'Exclude from balance'}
                                className="no-print inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-[#6A7585] hover:bg-[#F1F3F6] hover:text-[#14181F] cursor-pointer"
                              >
                                {item.dismissed ? (
                                  <Eye className="h-3.5 w-3.5" />
                                ) : (
                                  <EyeOff className="h-3.5 w-3.5" />
                                )}
                              </button>
                            </div>
                          </li>
                        ))}
                      </ul>

                      {isAddingHere && (
                        <form onSubmit={handleAddSubmit} className="no-print mt-3 space-y-2.5 border-t border-[#E2E6EC] pt-3">
                          <input
                            type="text"
                            autoFocus
                            value={draftPoint}
                            onChange={(e) => setDraftPoint(e.target.value)}
                            placeholder={`Add your own ${isPro ? 'advantage' : 'drawback'}…`}
                            className="w-full rounded-lg border border-[#CBD2DC] bg-white px-3 py-2 text-[13.5px] text-[#14181F] placeholder:text-[#6A7585] focus:border-[#1E3A5F]"
                          />
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-1 rounded-md bg-[#F1F3F6] p-0.5">
                              {(['low', 'medium', 'high'] as const).map((lvl) => (
                                <button
                                  key={lvl}
                                  type="button"
                                  onClick={() => setDraftImpact(lvl)}
                                  className={`rounded px-2.5 py-1 text-[12px] font-medium capitalize cursor-pointer ${
                                    draftImpact === lvl
                                      ? 'bg-white text-[#14181F] shadow-sm'
                                      : 'text-[#525E70] hover:text-[#14181F]'
                                  }`}
                                >
                                  {lvl}
                                </button>
                              ))}
                            </div>
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => setAddingFor(null)}
                                className="rounded-md px-3 py-1.5 text-[12.5px] font-medium text-[#4C5868] hover:text-[#14181F] cursor-pointer"
                              >
                                Cancel
                              </button>
                              <button
                                type="submit"
                                disabled={!draftPoint.trim()}
                                className="rounded-md bg-[#1E3A5F] px-3 py-1.5 text-[12.5px] font-medium text-white hover:bg-[#172D4B] disabled:opacity-50 cursor-pointer"
                              >
                                Save
                              </button>
                            </div>
                          </div>
                        </form>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
