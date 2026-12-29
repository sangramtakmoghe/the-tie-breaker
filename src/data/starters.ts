import type { FrameworkKey } from '../types/decision';

export interface StarterPrompt {
  label: string;
  question: string;
  context: string;
  options: string[];
  priorities: string[];
  preferredFramework: FrameworkKey;
}

export const DEFAULT_PRIORITIES = [
  'Cost',
  'Long-term growth',
  'Risk',
  'Time & effort',
  'Flexibility',
  'Quality of life',
];

export const STARTER_PROMPTS: StarterPrompt[] = [
  {
    label: 'Career move',
    question: 'Should I accept a higher-paying hybrid role or stay in my remote job?',
    context: 'The new role pays 22% more and offers a team lead title, but requires 3 days per week of a 45-minute commute.',
    options: ['Accept hybrid team lead role', 'Stay in current remote role'],
    priorities: ['Long-term growth', 'Quality of life', 'Cost'],
    preferredFramework: 'all',
  },
  {
    label: 'Home & living',
    question: 'Should I renew my city apartment lease, buy a starter home, or relocate to the suburbs?',
    context: 'Planning to stay in the region for at least 4 years. Moderate down payment saved, working remotely most days.',
    options: ['Renew city lease', 'Buy a starter condo in the city', 'Rent a house in the suburbs'],
    priorities: ['Cost', 'Flexibility', 'Quality of life'],
    preferredFramework: 'comparison',
  },
  {
    label: 'Small business',
    question: 'Should we bootstrap our product launch or raise a pre-seed round?',
    context: 'Two founders with early pilot customers and 10 months of personal runway.',
    options: ['Bootstrap with pilot revenue', 'Raise a pre-seed round'],
    priorities: ['Risk', 'Long-term growth', 'Flexibility'],
    preferredFramework: 'swot',
  },
];
