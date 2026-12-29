import { useState } from 'react';
import type { DecisionAnalysisResult, SwotPoint } from '../types/decision';

interface SwotAnalysisViewProps {
  analysis: DecisionAnalysisResult;
}

interface QuadrantConfig {
  key: 'strengths' | 'weaknesses' | 'opportunities' | 'threats';
  label: string;
  axis: string;
  titleColor: string;
  tint: string;
}

const QUADRANTS: QuadrantConfig[] = [
  {
    key: 'strengths',
    label: 'Strengths',
    axis: 'Internal · Helpful',
    titleColor: 'text-[#156241]',
    tint: 'bg-[#EEF6F2]/55',
  },
  {
    key: 'weaknesses',
    label: 'Weaknesses',
    axis: 'Internal · Limiting',
    titleColor: 'text-[#9B2C2C]',
    tint: 'bg-[#FDF2F2]/55',
  },
  {
    key: 'opportunities',
    label: 'Opportunities',
    axis: 'External · Helpful',
    titleColor: 'text-[#1D4E89]',
    tint: 'bg-[#EFF5FC]/55',
  },
  {
    key: 'threats',
    label: 'Threats',
    axis: 'External · Risk',
    titleColor: 'text-[#8F5200]',
    tint: 'bg-[#FCF6EC]/55',
  },
];

function SwotGrid({
  title,
  summary,
  swot,
}: {
  title: string;
  summary: string;
  swot: Record<QuadrantConfig['key'], SwotPoint[]>;
}) {
  return (
    <div className="print-break-inside-avoid rounded-xl border border-[#E2E6EC] bg-white overflow-hidden">
      <div className="border-b border-[#E2E6EC] px-6 py-4">
        <h3 className="font-display text-[20px] font-medium text-[#14181F]">{title}</h3>
        <p className="mt-1 text-[13.5px] text-[#4C5868]">{summary}</p>
      </div>

      <div className="grid md:grid-cols-2 md:divide-x divide-[#E2E6EC]">
        {QUADRANTS.map((quad, index) => {
          const items = swot[quad.key] ?? [];
          const hasTopBorder = index >= 2 ? 'border-t border-[#E2E6EC]' : index === 1 ? 'border-t md:border-t-0 border-[#E2E6EC]' : '';
          return (
            <div key={quad.key} className={`p-6 ${quad.tint} ${hasTopBorder}`}>
              <div className="flex items-baseline justify-between gap-2">
                <h4 className={`text-[14px] font-semibold ${quad.titleColor}`}>
                  {quad.label}
                </h4>
                <span className="text-[12px] text-[#6A7585]">{quad.axis}</span>
              </div>

              <ul className="mt-4 space-y-3">
                {items.map((item, idx) => (
                  <li key={`${quad.key}-${idx}`}>
                    <div className="text-[14px] font-medium leading-snug text-[#14181F]">
                      {item.point}
                    </div>
                    <p className="mt-0.5 text-[13px] leading-relaxed text-[#4C5868]">
                      {item.detail}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function SwotAnalysisView({ analysis }: SwotAnalysisViewProps) {
  const [selectedOptionId, setSelectedOptionId] = useState<string>(
    analysis.options[0]?.id ?? 'all',
  );

  const showingAll = selectedOptionId === 'all';
  const visibleOptions = showingAll
    ? analysis.options
    : analysis.options.filter((o) => o.id === selectedOptionId);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div
          className="no-print inline-flex flex-wrap items-center gap-1 rounded-lg bg-[#F1F3F6] p-1"
          role="tablist"
          aria-label="Select option for SWOT analysis"
        >
          {analysis.options.map((opt) => {
            const active = selectedOptionId === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedOptionId(opt.id)}
                className={`rounded-md px-3 py-1.5 text-[13px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-white text-[#14181F] shadow-sm'
                    : 'text-[#4C5868] hover:text-[#14181F]'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
          {analysis.options.length > 1 && (
            <button
              type="button"
              role="tab"
              aria-selected={showingAll}
              onClick={() => setSelectedOptionId('all')}
              className={`rounded-md px-3 py-1.5 text-[13px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                showingAll
                  ? 'bg-white text-[#14181F] shadow-sm'
                  : 'text-[#4C5868] hover:text-[#14181F]'
              }`}
            >
              Show all
            </button>
          )}
        </div>

        <span className="text-[12.5px] text-[#6A7585]">
          Internal capabilities vs. external realities
        </span>
      </div>

      <div className="space-y-6">
        {visibleOptions.map((option) => {
          const swot = analysis.swot.find((s) => s.optionId === option.id);
          if (!swot) return null;
          return (
            <SwotGrid
              key={option.id}
              title={option.label}
              summary={option.summary}
              swot={swot}
            />
          );
        })}
      </div>
    </div>
  );
}
