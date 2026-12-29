import type {
  DecisionAnalysisResult,
  ImpactLevel,
  SavedDecision,
} from '../types/decision';

const STORAGE_KEY = 'the-tie-breaker:decisions:v1';

export function loadSavedDecisions(): SavedDecision[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as SavedDecision[]) : [];
  } catch {
    return [];
  }
}

export function persistDecisions(decisions: SavedDecision[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(decisions));
  } catch {
    // Ignore storage quota issues quietly
  }
}

export function formatShortDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function impactToPoints(impact: ImpactLevel): number {
  if (impact === 'high') return 3;
  if (impact === 'medium') return 2;
  return 1;
}

export interface OptionWeightedScore {
  optionId: string;
  label: string;
  weightedScore: number;
  maxPossible: number;
  percentage: number;
}

export function computeWeightedScores(analysis: DecisionAnalysisResult): OptionWeightedScore[] {
  const criteria = analysis.comparison.criteria;
  const maxPossible = criteria.reduce((sum, c) => sum + c.weight * 5, 0);

  return analysis.options
    .map((option) => {
      const weightedScore = criteria.reduce((sum, criterion) => {
        const cell = criterion.cells.find((c) => c.optionId === option.id);
        return sum + criterion.weight * (cell ? cell.score : 0);
      }, 0);
      const percentage = maxPossible > 0 ? Math.round((weightedScore / maxPossible) * 100) : 0;
      return {
        optionId: option.id,
        label: option.label,
        weightedScore,
        maxPossible,
        percentage,
      };
    })
    .sort((a, b) => b.weightedScore - a.weightedScore);
}

export function buildMarkdownSummary(decision: SavedDecision): string {
  const { analysis, input } = decision;
  const scores = computeWeightedScores(analysis);
  const lines: string[] = [];

  lines.push(`# ${analysis.title}`);
  lines.push('');
  lines.push(`**Decision:** ${input.question}`);
  if (input.context) {
    lines.push(`**Context:** ${input.context}`);
  }
  lines.push('');
  lines.push(analysis.summary);
  lines.push('');

  lines.push('## Tie-Breaker Verdict');
  lines.push(`**Leading option:** ${analysis.verdict.leadingOptionLabel}`);
  lines.push(analysis.verdict.headline);
  lines.push('');
  lines.push(analysis.verdict.rationale);
  lines.push(`- **When to choose the alternative:** ${analysis.verdict.whenToChooseAlternative}`);
  lines.push(`- **Key blind spot:** ${analysis.verdict.keyBlindSpot}`);
  lines.push(`- **Next step:** ${analysis.verdict.nextStep}`);
  lines.push('');

  lines.push('## Pros & Cons');
  for (const option of analysis.options) {
    const entry = analysis.prosCons.find((p) => p.optionId === option.id);
    if (!entry) continue;
    lines.push(`### ${option.label}`);
    lines.push('**Pros**');
    for (const pro of entry.pros.filter((p) => !p.dismissed)) {
      lines.push(`- [${pro.impact}] ${pro.point}: ${pro.detail}`);
    }
    lines.push('**Cons**');
    for (const con of entry.cons.filter((c) => !c.dismissed)) {
      lines.push(`- [${con.impact}] ${con.point}: ${con.detail}`);
    }
    lines.push('');
  }

  lines.push('## Weighted Comparison Table');
  const header = `| Criterion | Weight | ${analysis.options.map((o) => o.label).join(' | ')} |`;
  const sep = `| --- | ---: | ${analysis.options.map(() => '---:').join(' | ')} |`;
  lines.push(header);
  lines.push(sep);
  for (const criterion of analysis.comparison.criteria) {
    const rowCells = analysis.options.map((o) => {
      const cell = criterion.cells.find((c) => c.optionId === o.id);
      return cell ? `${cell.score}/5` : '—';
    });
    lines.push(`| ${criterion.name} | ${criterion.weight}/5 | ${rowCells.join(' | ')} |`);
  }
  const totals = analysis.options.map((o) => {
    const score = scores.find((s) => s.optionId === o.id);
    return score ? `${score.weightedScore}/${score.maxPossible} (${score.percentage}%)` : '—';
  });
  lines.push(`| **Total** | — | ${totals.join(' | ')} |`);
  lines.push('');

  lines.push('## SWOT Analysis');
  for (const option of analysis.options) {
    const swot = analysis.swot.find((s) => s.optionId === option.id);
    if (!swot) continue;
    lines.push(`### ${option.label}`);
    lines.push(`- **Strengths:** ${swot.strengths.map((s) => s.point).join('; ')}`);
    lines.push(`- **Weaknesses:** ${swot.weaknesses.map((s) => s.point).join('; ')}`);
    lines.push(`- **Opportunities:** ${swot.opportunities.map((s) => s.point).join('; ')}`);
    lines.push(`- **Threats:** ${swot.threats.map((s) => s.point).join('; ')}`);
    lines.push('');
  }

  return lines.join('\n');
}
