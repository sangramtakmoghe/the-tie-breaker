import { Pencil, RotateCw } from 'lucide-react';
import { ComparisonTableView } from './ComparisonTableView';
import { FollowUpBar } from './FollowUpBar';
import { ProsConsView } from './ProsConsView';
import { SwotAnalysisView } from './SwotAnalysisView';
import { VerdictPanel } from './VerdictPanel';
import { formatShortDate } from '../lib/storage';
import type {
  ImpactLevel,
  LensTab,
  SavedDecision,
} from '../types/decision';

interface AnalysisViewProps {
  decision: SavedDecision;
  activeTab: LensTab;
  onTabChange: (tab: LensTab) => void;
  onEditInputs: () => void;
  onRerun: () => void;
  isRerunning: boolean;
  onToggleDismissProCon: (optionId: string, side: 'pros' | 'cons', itemId: string) => void;
  onCycleImpactProCon: (optionId: string, side: 'pros' | 'cons', itemId: string) => void;
  onAddCustomProCon: (
    optionId: string,
    side: 'pros' | 'cons',
    point: string,
    impact: ImpactLevel,
  ) => void;
  onWeightChange: (criterionId: string, weight: number) => void;
  onScoreChange: (criterionId: string, optionId: string, score: number) => void;
  onAskFollowUp: (question: string) => void;
  isAskingFollowUp: boolean;
  followUpError: string | null;
}

const TABS: { key: LensTab; label: string }[] = [
  { key: 'pros-cons', label: 'Pros & Cons' },
  { key: 'comparison', label: 'Comparison Table' },
  { key: 'swot', label: 'SWOT Analysis' },
  { key: 'verdict', label: 'Verdict' },
];

export function AnalysisView({
  decision,
  activeTab,
  onTabChange,
  onEditInputs,
  onRerun,
  isRerunning,
  onToggleDismissProCon,
  onCycleImpactProCon,
  onAddCustomProCon,
  onWeightChange,
  onScoreChange,
  onAskFollowUp,
  isAskingFollowUp,
  followUpError,
}: AnalysisViewProps) {
  const { analysis, input } = decision;

  return (
    <div className="print-full-width mx-auto max-w-5xl px-5 py-8 md:px-10 md:py-10">
      <header className="space-y-3">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[12.5px] text-[#6A7585] tabular-nums">
          <span>{analysis.options.length} options</span>
          <span aria-hidden="true">·</span>
          <span>
            {input.priorities.length > 0
              ? `Priorities: ${input.priorities.join(', ')}`
              : 'Balanced criteria'}
          </span>
          <span aria-hidden="true">·</span>
          <span>Updated {formatShortDate(decision.updatedAt)}</span>
        </div>

        <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <div className="min-w-0 max-w-3xl">
            <h1 className="font-display text-[clamp(1.75rem,3vw,2.35rem)] font-medium leading-[1.15] tracking-[-0.02em] text-[#14181F] [text-wrap:balance]">
              {analysis.title}
            </h1>
            <p className="mt-2.5 text-[15px] leading-relaxed text-[#4C5868]">
              {analysis.summary}
            </p>
          </div>

          <div className="no-print flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onEditInputs}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E6EC] bg-white px-3.5 py-2 text-[13px] font-medium text-[#14181F] transition-colors hover:bg-[#F7F8FA] cursor-pointer whitespace-nowrap"
            >
              <Pencil className="h-3.5 w-3.5" />
              <span>Edit</span>
            </button>
            <button
              type="button"
              onClick={onRerun}
              disabled={isRerunning}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E6EC] bg-white px-3.5 py-2 text-[13px] font-medium text-[#14181F] transition-colors hover:bg-[#F7F8FA] disabled:opacity-50 cursor-pointer whitespace-nowrap"
            >
              <RotateCw className={`h-3.5 w-3.5 ${isRerunning ? 'animate-spin' : ''}`} />
              <span>Re-run</span>
            </button>
          </div>
        </div>
      </header>

      <nav
        className="no-print mt-8 flex items-center gap-6 overflow-x-auto border-b border-[#E2E6EC]"
        role="tablist"
        aria-label="Decision analysis frameworks"
      >
        {TABS.map((tab) => {
          const active = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onTabChange(tab.key)}
              className={`relative -mb-px pb-3 text-[14px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer border-b-2 ${
                active
                  ? 'border-[#1E3A5F] text-[#14181F]'
                  : 'border-transparent text-[#6A7585] hover:text-[#14181F]'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </nav>

      <div className="mt-7">
        {activeTab === 'pros-cons' && (
          <ProsConsView
            analysis={analysis}
            onToggleDismiss={onToggleDismissProCon}
            onCycleImpact={onCycleImpactProCon}
            onAddCustomItem={onAddCustomProCon}
          />
        )}

        {activeTab === 'comparison' && (
          <ComparisonTableView
            analysis={analysis}
            onWeightChange={onWeightChange}
            onScoreChange={onScoreChange}
          />
        )}

        {activeTab === 'swot' && <SwotAnalysisView analysis={analysis} />}

        {activeTab === 'verdict' && (
          <VerdictPanel
            analysis={analysis}
            onJumpToComparison={() => onTabChange('comparison')}
          />
        )}
      </div>

      <FollowUpBar
        leadingOptionLabel={analysis.verdict.leadingOptionLabel}
        followUps={decision.followUps}
        isAsking={isAskingFollowUp}
        error={followUpError}
        onAsk={onAskFollowUp}
      />
    </div>
  );
}
