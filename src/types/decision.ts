export type FrameworkKey = 'pros-cons' | 'comparison' | 'swot' | 'all';

export type LensTab = 'pros-cons' | 'comparison' | 'swot' | 'verdict';

export type ImpactLevel = 'low' | 'medium' | 'high';

export interface DecisionOption {
  id: string;
  label: string;
  summary: string;
}

export interface ProConItem {
  id: string;
  point: string;
  detail: string;
  impact: ImpactLevel;
  dismissed?: boolean;
  isCustom?: boolean;
}

export interface OptionProsCons {
  optionId: string;
  pros: ProConItem[];
  cons: ProConItem[];
}

export interface ComparisonCell {
  optionId: string;
  score: number; // 1 to 5
  assessment: string;
}

export interface ComparisonCriterion {
  id: string;
  name: string;
  weight: number; // 1 to 5
  cells: ComparisonCell[];
}

export interface SwotPoint {
  point: string;
  detail: string;
}

export interface OptionSwot {
  optionId: string;
  strengths: SwotPoint[];
  weaknesses: SwotPoint[];
  opportunities: SwotPoint[];
  threats: SwotPoint[];
}

export interface DecisionVerdict {
  leadingOptionId: string;
  leadingOptionLabel: string;
  headline: string;
  rationale: string;
  whenToChooseAlternative: string;
  keyBlindSpot: string;
  nextStep: string;
}

export interface DecisionAnalysisResult {
  title: string;
  summary: string;
  options: DecisionOption[];
  prosCons: OptionProsCons[];
  comparison: {
    criteria: ComparisonCriterion[];
  };
  swot: OptionSwot[];
  verdict: DecisionVerdict;
}

export interface FollowUpEntry {
  id: string;
  question: string;
  answer: string;
  keyTakeaway: string;
  shiftsBalanceToward: string | null;
  suggestedQuestions: string[];
  createdAt: string;
}

export interface DecisionInput {
  question: string;
  context: string;
  options: string[];
  priorities: string[];
  preferredFramework: FrameworkKey;
}

export interface SavedDecision {
  id: string;
  createdAt: string;
  updatedAt: string;
  input: DecisionInput;
  analysis: DecisionAnalysisResult;
  followUps: FollowUpEntry[];
}
