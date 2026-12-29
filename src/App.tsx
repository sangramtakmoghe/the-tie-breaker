import { useEffect, useState } from 'react';
import { Check, Copy, Menu, Printer } from 'lucide-react';
import { AnalysisSkeleton } from './components/AnalysisSkeleton';
import { AnalysisView } from './components/AnalysisView';
import { DecisionComposer } from './components/DecisionComposer';
import { Sidebar } from './components/Sidebar';
import {
  buildMarkdownSummary,
  loadSavedDecisions,
  persistDecisions,
} from './lib/storage';
import type {
  DecisionAnalysisResult,
  DecisionInput,
  FollowUpEntry,
  ImpactLevel,
  LensTab,
  SavedDecision,
} from './types/decision';

const NEXT_IMPACT: Record<ImpactLevel, ImpactLevel> = {
  low: 'medium',
  medium: 'high',
  high: 'low',
};

function makeId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID()}`;
  }
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

function frameworkToInitialTab(framework: DecisionInput['preferredFramework']): LensTab {
  if (framework === 'comparison') return 'comparison';
  if (framework === 'swot') return 'swot';
  return 'pros-cons';
}

export default function App() {
  const [decisions, setDecisions] = useState<SavedDecision[]>(() => loadSavedDecisions());
  const [activeId, setActiveId] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [composerSeed, setComposerSeed] = useState<DecisionInput | null>(null);
  const [composerKey, setComposerKey] = useState(0);
  const [activeTab, setActiveTab] = useState<LensTab>('pros-cons');
  const [searchQuery, setSearchQuery] = useState('');
  const [isSidebarOpenMobile, setIsSidebarOpenMobile] = useState(false);

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analyzeError, setAnalyzeError] = useState<string | null>(null);

  const [isAskingFollowUp, setIsAskingFollowUp] = useState(false);
  const [followUpError, setFollowUpError] = useState<string | null>(null);

  const [copiedSummary, setCopiedSummary] = useState(false);

  useEffect(() => {
    persistDecisions(decisions);
  }, [decisions]);

  const activeDecision = decisions.find((d) => d.id === activeId) ?? null;

  const updateActiveDecision = (updater: (current: SavedDecision) => SavedDecision) => {
    if (!activeId) return;
    setDecisions((prev) =>
      prev.map((item) => (item.id === activeId ? updater(item) : item)),
    );
  };

  const handleAnalyze = async (input: DecisionInput) => {
    setIsAnalyzing(true);
    setAnalyzeError(null);
    setFollowUpError(null);

    try {
      const response = await fetch('/api/decisions/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
      });
      const payload = (await response.json()) as DecisionAnalysisResult & { error?: string };

      if (!response.ok) {
        throw new Error(payload.error || 'Could not analyze this decision right now.');
      }

      const now = new Date().toISOString();
      const newEntry: SavedDecision = {
        id: makeId('dec'),
        createdAt: now,
        updatedAt: now,
        input,
        analysis: payload,
        followUps: [],
      };

      setDecisions((prev) => [newEntry, ...prev]);
      setActiveId(newEntry.id);
      setIsEditing(false);
      setActiveTab(frameworkToInitialTab(input.preferredFramework));
    } catch (error) {
      setAnalyzeError(
        error instanceof Error ? error.message : 'Something went wrong. Please try again.',
      );
      setIsEditing(true);
      setComposerSeed(input);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleNewDecision = () => {
    setActiveId(null);
    setComposerSeed(null);
    setIsEditing(false);
    setAnalyzeError(null);
    setFollowUpError(null);
    setComposerKey((k) => k + 1);
  };

  const handleSelectDecision = (id: string) => {
    const target = decisions.find((d) => d.id === id);
    if (!target) return;
    setActiveId(id);
    setIsEditing(false);
    setAnalyzeError(null);
    setFollowUpError(null);
    setActiveTab(frameworkToInitialTab(target.input.preferredFramework));
  };

  const handleDeleteDecision = (id: string) => {
    setDecisions((prev) => prev.filter((d) => d.id !== id));
    if (activeId === id) {
      setActiveId(null);
      setComposerSeed(null);
      setIsEditing(false);
      setComposerKey((k) => k + 1);
    }
  };

  const handleEditInputs = () => {
    if (!activeDecision) return;
    setComposerSeed(activeDecision.input);
    setIsEditing(true);
    setAnalyzeError(null);
    setComposerKey((k) => k + 1);
  };

  const handleRerun = () => {
    if (!activeDecision) return;
    void handleAnalyze(activeDecision.input);
  };

  const handleToggleDismissProCon = (
    optionId: string,
    side: 'pros' | 'cons',
    itemId: string,
  ) => {
    updateActiveDecision((current) => ({
      ...current,
      updatedAt: new Date().toISOString(),
      analysis: {
        ...current.analysis,
        prosCons: current.analysis.prosCons.map((group) => {
          if (group.optionId !== optionId) return group;
          return {
            ...group,
            [side]: group[side].map((item) =>
              item.id === itemId ? { ...item, dismissed: !item.dismissed } : item,
            ),
          };
        }),
      },
    }));
  };

  const handleCycleImpactProCon = (
    optionId: string,
    side: 'pros' | 'cons',
    itemId: string,
  ) => {
    updateActiveDecision((current) => ({
      ...current,
      updatedAt: new Date().toISOString(),
      analysis: {
        ...current.analysis,
        prosCons: current.analysis.prosCons.map((group) => {
          if (group.optionId !== optionId) return group;
          return {
            ...group,
            [side]: group[side].map((item) =>
              item.id === itemId ? { ...item, impact: NEXT_IMPACT[item.impact] } : item,
            ),
          };
        }),
      },
    }));
  };

  const handleAddCustomProCon = (
    optionId: string,
    side: 'pros' | 'cons',
    point: string,
    impact: ImpactLevel,
  ) => {
    updateActiveDecision((current) => ({
      ...current,
      updatedAt: new Date().toISOString(),
      analysis: {
        ...current.analysis,
        prosCons: current.analysis.prosCons.map((group) => {
          if (group.optionId !== optionId) return group;
          return {
            ...group,
            [side]: [
              ...group[side],
              {
                id: makeId('custom'),
                point,
                detail: '',
                impact,
                isCustom: true,
              },
            ],
          };
        }),
      },
    }));
  };

  const handleWeightChange = (criterionId: string, weight: number) => {
    updateActiveDecision((current) => ({
      ...current,
      updatedAt: new Date().toISOString(),
      analysis: {
        ...current.analysis,
        comparison: {
          criteria: current.analysis.comparison.criteria.map((c) =>
            c.id === criterionId ? { ...c, weight } : c,
          ),
        },
      },
    }));
  };

  const handleScoreChange = (criterionId: string, optionId: string, score: number) => {
    updateActiveDecision((current) => ({
      ...current,
      updatedAt: new Date().toISOString(),
      analysis: {
        ...current.analysis,
        comparison: {
          criteria: current.analysis.comparison.criteria.map((c) => {
            if (c.id !== criterionId) return c;
            return {
              ...c,
              cells: c.cells.map((cell) =>
                cell.optionId === optionId ? { ...cell, score } : cell,
              ),
            };
          }),
        },
      },
    }));
  };

  const handleAskFollowUp = async (question: string) => {
    if (!activeDecision) return;
    setIsAskingFollowUp(true);
    setFollowUpError(null);

    try {
      const response = await fetch('/api/decisions/followup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          input: activeDecision.input,
          analysis: activeDecision.analysis,
          history: activeDecision.followUps,
          question,
        }),
      });
      const payload = (await response.json()) as {
        answer?: string;
        keyTakeaway?: string;
        shiftsBalanceToward?: string | null;
        suggestedQuestions?: string[];
        error?: string;
      };

      if (!response.ok) {
        throw new Error(payload.error || 'Could not process your follow-up question.');
      }

      const entry: FollowUpEntry = {
        id: makeId('fu'),
        question,
        answer: payload.answer || '',
        keyTakeaway: payload.keyTakeaway || '',
        shiftsBalanceToward: payload.shiftsBalanceToward ?? null,
        suggestedQuestions: Array.isArray(payload.suggestedQuestions)
          ? payload.suggestedQuestions
          : [],
        createdAt: new Date().toISOString(),
      };

      updateActiveDecision((current) => ({
        ...current,
        updatedAt: new Date().toISOString(),
        followUps: [...current.followUps, entry],
      }));
    } catch (error) {
      setFollowUpError(
        error instanceof Error ? error.message : 'Unable to answer right now. Please try again.',
      );
    } finally {
      setIsAskingFollowUp(false);
    }
  };

  const handleCopySummary = async () => {
    if (!activeDecision) return;
    try {
      await navigator.clipboard.writeText(buildMarkdownSummary(activeDecision));
      setCopiedSummary(true);
      setTimeout(() => setCopiedSummary(false), 2000);
    } catch {
      // Clipboard API unavailable in restricted contexts
    }
  };

  const showingAnalysis = Boolean(activeDecision && !isEditing && !isAnalyzing);

  return (
    <div className="flex min-h-screen bg-[#F7F8FA] text-[#14181F]">
      <Sidebar
        decisions={decisions}
        activeId={activeId}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onSelect={handleSelectDecision}
        onNew={handleNewDecision}
        onDelete={handleDeleteDecision}
        isOpenMobile={isSidebarOpenMobile}
        onCloseMobile={() => setIsSidebarOpenMobile(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="no-print sticky top-0 z-30 flex h-14 items-center justify-between gap-4 border-b border-[#E2E6EC] bg-[#FFFFFF]/95 px-4 backdrop-blur-sm md:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setIsSidebarOpenMobile(true)}
              aria-label="Open saved decisions"
              className="lg:hidden inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md text-[#4C5868] hover:bg-[#F1F3F6] hover:text-[#14181F]"
            >
              <Menu className="h-4.5 w-4.5" />
            </button>

            <div className="flex min-w-0 items-center gap-2 text-[13.5px]">
              <button
                type="button"
                onClick={handleNewDecision}
                className="text-[#6A7585] hover:text-[#14181F] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Decisions
              </button>
              <span className="text-[#CBD2DC]" aria-hidden="true">
                /
              </span>
              <span className="truncate font-medium text-[#14181F]">
                {isAnalyzing
                  ? 'Analyzing…'
                  : showingAnalysis && activeDecision
                    ? activeDecision.analysis.title
                    : isEditing
                      ? 'Edit decision'
                      : 'New decision'}
              </span>
            </div>
          </div>

          {showingAnalysis && (
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleCopySummary}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E6EC] bg-white px-3 py-1.5 text-[13px] font-medium text-[#14181F] transition-colors hover:bg-[#F7F8FA] cursor-pointer whitespace-nowrap"
              >
                {copiedSummary ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#156241]" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">Copy summary</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E6EC] bg-white px-3 py-1.5 text-[13px] font-medium text-[#14181F] transition-colors hover:bg-[#F7F8FA] cursor-pointer whitespace-nowrap"
              >
                <Printer className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Print</span>
              </button>
            </div>
          )}
        </header>

        <main className="flex-1">
          {isAnalyzing ? (
            <AnalysisSkeleton />
          ) : showingAnalysis && activeDecision ? (
            <AnalysisView
              decision={activeDecision}
              activeTab={activeTab}
              onTabChange={setActiveTab}
              onEditInputs={handleEditInputs}
              onRerun={handleRerun}
              isRerunning={isAnalyzing}
              onToggleDismissProCon={handleToggleDismissProCon}
              onCycleImpactProCon={handleCycleImpactProCon}
              onAddCustomProCon={handleAddCustomProCon}
              onWeightChange={handleWeightChange}
              onScoreChange={handleScoreChange}
              onAskFollowUp={handleAskFollowUp}
              isAskingFollowUp={isAskingFollowUp}
              followUpError={followUpError}
            />
          ) : (
            <DecisionComposer
              key={composerKey}
              initialInput={composerSeed}
              isSubmitting={isAnalyzing}
              error={analyzeError}
              onSubmit={handleAnalyze}
              onClearError={() => setAnalyzeError(null)}
            />
          )}
        </main>
      </div>
    </div>
  );
}
