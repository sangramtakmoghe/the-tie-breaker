import { useState, type FormEvent } from 'react';
import { ArrowRight, Plus, Scale, X } from 'lucide-react';
import { DEFAULT_PRIORITIES, STARTER_PROMPTS } from '../data/starters';
import type { DecisionInput, FrameworkKey } from '../types/decision';

const HERO_IMAGE = '/src/assets/images/hero_balance_scale_1798557316331.jpg';

const FRAMEWORK_OPTIONS: { key: FrameworkKey; label: string }[] = [
  { key: 'all', label: 'All Three' },
  { key: 'pros-cons', label: 'Pros & Cons' },
  { key: 'comparison', label: 'Comparison Table' },
  { key: 'swot', label: 'SWOT Analysis' },
];

interface DecisionComposerProps {
  initialInput?: DecisionInput | null;
  isSubmitting: boolean;
  error: string | null;
  onSubmit: (input: DecisionInput) => void;
  onClearError: () => void;
}

export function DecisionComposer({
  initialInput,
  isSubmitting,
  error,
  onSubmit,
  onClearError,
}: DecisionComposerProps) {
  const [question, setQuestion] = useState(initialInput?.question ?? '');
  const [context, setContext] = useState(initialInput?.context ?? '');
  const [options, setOptions] = useState<string[]>(
    initialInput && initialInput.options.length > 0 ? initialInput.options : ['', ''],
  );
  const [priorities, setPriorities] = useState<string[]>(
    initialInput?.priorities ?? ['Cost', 'Long-term growth', 'Risk'],
  );
  const [customPriority, setCustomPriority] = useState('');
  const [preferredFramework, setPreferredFramework] = useState<FrameworkKey>(
    initialInput?.preferredFramework ?? 'all',
  );
  const [imageFailed, setImageFailed] = useState(false);

  const togglePriority = (factor: string) => {
    setPriorities((prev) =>
      prev.includes(factor) ? prev.filter((item) => item !== factor) : [...prev, factor],
    );
  };

  const addCustomPriority = () => {
    const trimmed = customPriority.trim();
    if (!trimmed) return;
    if (!priorities.some((p) => p.toLowerCase() === trimmed.toLowerCase())) {
      setPriorities((prev) => [...prev, trimmed]);
    }
    setCustomPriority('');
  };

  const updateOption = (index: number, value: string) => {
    setOptions((prev) => prev.map((opt, idx) => (idx === index ? value : opt)));
  };

  const addOption = () => {
    if (options.length < 5) {
      setOptions((prev) => [...prev, '']);
    }
  };

  const removeOption = (index: number) => {
    if (options.length > 2) {
      setOptions((prev) => prev.filter((_, idx) => idx !== index));
    }
  };

  const handleApplyStarter = (idx: number) => {
    const starter = STARTER_PROMPTS[idx];
    setQuestion(starter.question);
    setContext(starter.context);
    setOptions([...starter.options]);
    setPriorities([...starter.priorities]);
    setPreferredFramework(starter.preferredFramework);
    onClearError();
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!question.trim() || isSubmitting) return;
    onSubmit({
      question: question.trim(),
      context: context.trim(),
      options: options.map((o) => o.trim()).filter(Boolean),
      priorities,
      preferredFramework,
    });
  };

  const allPriorityChoices = [
    ...DEFAULT_PRIORITIES,
    ...priorities.filter((p) => !DEFAULT_PRIORITIES.includes(p)),
  ];

  return (
    <div className="mx-auto max-w-5xl px-5 py-8 md:px-10 md:py-12">
      <div className="grid gap-8 lg:grid-cols-12 lg:items-stretch">
        <div className="flex flex-col justify-center lg:col-span-7">
          <h1 className="font-display text-[clamp(2rem,3.6vw,3.1rem)] font-medium leading-[1.1] tracking-[-0.02em] text-[#14181F] [text-wrap:balance]">
            Weigh every angle before you decide.
          </h1>
          <p className="mt-4 max-w-xl text-[15.5px] leading-relaxed text-[#4C5868]">
            Describe the choice in front of you. Get a structured breakdown across pros and cons,
            a weighted comparison table, and a SWOT analysis — plus a candid verdict to break the tie.
          </p>
        </div>

        <div className="hidden lg:block lg:col-span-5">
          <div className="h-full min-h-[210px] overflow-hidden rounded-xl border border-[#E2E6EC] bg-[#EEF0F3]">
            {imageFailed ? (
              <div className="flex h-full flex-col items-center justify-center gap-3 p-6 text-[#525E70]">
                <Scale className="h-8 w-8 stroke-[1.5]" />
                <span className="text-sm">Balanced perspective</span>
              </div>
            ) : (
              <img
                src={HERO_IMAGE}
                alt="Two architectural stones balanced on a steel fulcrum beam"
                referrerPolicy="no-referrer"
                onError={() => setImageFailed(true)}
                className="h-full w-full object-cover object-center"
              />
            )}
          </div>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="mt-8 rounded-xl border border-[#E2E6EC] bg-white p-6 md:p-8 space-y-7"
      >
        {error && (
          <div
            role="alert"
            className="flex items-start justify-between gap-4 rounded-lg border border-[#9B2C2C]/25 bg-[#FDF2F2] px-4 py-3 text-sm text-[#7A2020]"
          >
            <span>{error}</span>
            <button
              type="button"
              onClick={onClearError}
              aria-label="Dismiss error"
              className="shrink-0 text-[#9B2C2C] hover:text-[#7A2020] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        <div className="space-y-2">
          <label
            htmlFor="decision-question"
            className="block text-[13.5px] font-semibold text-[#14181F]"
          >
            What decision are you trying to make?
          </label>
          <textarea
            id="decision-question"
            rows={2}
            required
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="e.g., Should I take the management offer in Chicago or stay in my individual contributor role here?"
            className="w-full resize-none rounded-lg border border-[#CBD2DC] bg-[#FFFFFF] px-4 py-3 text-[15px] leading-relaxed text-[#14181F] placeholder:text-[#6A7585] transition-colors focus:border-[#1E3A5F]"
          />
        </div>

        <div className="space-y-2">
          <div className="flex items-baseline justify-between gap-2">
            <label
              htmlFor="decision-context"
              className="block text-[13.5px] font-semibold text-[#14181F]"
            >
              Context & constraints
            </label>
            <span className="text-[12px] text-[#6A7585]">Optional</span>
          </div>
          <textarea
            id="decision-context"
            rows={2}
            value={context}
            onChange={(e) => setContext(e.target.value)}
            placeholder="Budget, timeline, non-negotiables, or personal factors that shape the trade-offs."
            className="w-full resize-none rounded-lg border border-[#E2E6EC] bg-[#F7F8FA] px-4 py-2.5 text-[14px] leading-relaxed text-[#14181F] placeholder:text-[#6A7585] transition-colors focus:bg-white focus:border-[#1E3A5F]"
          />
        </div>

        <div className="space-y-3 border-t border-[#E2E6EC] pt-6">
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-[13.5px] font-semibold text-[#14181F]">
              Options to compare
            </span>
            <span className="text-[12px] text-[#6A7585]">
              Leave blank to compare yes vs. no automatically
            </span>
          </div>

          <div className="grid gap-3 md:grid-cols-2">
            {options.map((opt, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <span className="w-6 shrink-0 font-mono text-[12px] text-[#6A7585] tabular-nums">
                  {String.fromCharCode(65 + idx)}
                </span>
                <input
                  type="text"
                  value={opt}
                  onChange={(e) => updateOption(idx, e.target.value)}
                  placeholder={`Option ${String.fromCharCode(65 + idx)}`}
                  aria-label={`Option ${String.fromCharCode(65 + idx)}`}
                  className="w-full rounded-lg border border-[#E2E6EC] bg-[#FFFFFF] px-3.5 py-2.5 text-[14px] text-[#14181F] placeholder:text-[#6A7585] transition-colors focus:border-[#1E3A5F]"
                />
                {options.length > 2 && (
                  <button
                    type="button"
                    onClick={() => removeOption(idx)}
                    aria-label={`Remove option ${String.fromCharCode(65 + idx)}`}
                    className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-[#6A7585] hover:bg-[#F1F3F6] hover:text-[#9B2C2C] cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>
            ))}
          </div>

          {options.length < 5 && (
            <button
              type="button"
              onClick={addOption}
              className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#1E3A5F] hover:text-[#172D4B] cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add another option</span>
            </button>
          )}
        </div>

        <div className="space-y-3 border-t border-[#E2E6EC] pt-6">
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-[13.5px] font-semibold text-[#14181F]">
              What matters most?
            </span>
            <span className="text-[12px] text-[#6A7585]">
              Guides comparison weights
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {allPriorityChoices.map((factor) => {
              const selected = priorities.includes(factor);
              return (
                <button
                  key={factor}
                  type="button"
                  onClick={() => togglePriority(factor)}
                  aria-pressed={selected}
                  className={`rounded-md px-3 py-1.5 text-[13px] font-medium transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer border ${
                    selected
                      ? 'border-[#1E3A5F] bg-[#1E3A5F] text-white'
                      : 'border-[#E2E6EC] bg-[#FFFFFF] text-[#4C5868] hover:border-[#CBD2DC] hover:text-[#14181F]'
                  }`}
                >
                  {factor}
                </button>
              );
            })}

            <div className="flex items-center gap-1.5">
              <input
                type="text"
                value={customPriority}
                onChange={(e) => setCustomPriority(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addCustomPriority();
                  }
                }}
                placeholder="Custom priority"
                aria-label="Add custom priority"
                className="w-36 rounded-md border border-[#E2E6EC] bg-[#F7F8FA] px-2.5 py-1.5 text-[13px] text-[#14181F] placeholder:text-[#6A7585] focus:bg-white focus:border-[#1E3A5F]"
              />
              <button
                type="button"
                onClick={addCustomPriority}
                className="rounded-md border border-[#E2E6EC] bg-white px-2.5 py-1.5 text-[13px] font-medium text-[#4C5868] hover:border-[#CBD2DC] hover:text-[#14181F] cursor-pointer whitespace-nowrap"
              >
                Add
              </button>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-5 border-t border-[#E2E6EC] pt-6 md:flex-row md:items-center md:justify-between">
          <div className="space-y-1.5">
            <div className="text-[12px] font-medium text-[#6A7585]">Open first to</div>
            <div
              className="inline-flex flex-wrap items-center gap-1 rounded-lg bg-[#F1F3F6] p-1"
              role="group"
              aria-label="Starting analysis view"
            >
              {FRAMEWORK_OPTIONS.map((item) => {
                const active = preferredFramework === item.key;
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => setPreferredFramework(item.key)}
                    aria-pressed={active}
                    className={`rounded-md px-3 py-1.5 text-[12.5px] font-medium transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-white text-[#14181F] shadow-sm'
                        : 'text-[#4C5868] hover:text-[#14181F]'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting || question.trim().length < 5}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#1E3A5F] px-6 py-3 text-[14px] font-medium text-white transition-colors duration-150 hover:bg-[#172D4B] disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer whitespace-nowrap shrink-0"
          >
            <span>{isSubmitting ? 'Analyzing…' : 'Analyze Decision'}</span>
            <ArrowRight className="h-4 w-4 shrink-0" />
          </button>
        </div>
      </form>

      <section className="mt-10">
        <h2 className="text-[13px] font-semibold text-[#6A7585]">
          Try an example dilemma
        </h2>
        <div className="mt-3 divide-y divide-[#E2E6EC] border-y border-[#E2E6EC]">
          {STARTER_PROMPTS.map((starter, idx) => (
            <button
              key={starter.label}
              type="button"
              onClick={() => handleApplyStarter(idx)}
              className="group flex w-full flex-col gap-1 py-4 text-left transition-colors hover:bg-white/70 sm:flex-row sm:items-center sm:justify-between sm:gap-6 px-2 cursor-pointer"
            >
              <div className="min-w-0">
                <div className="text-[14.5px] font-medium text-[#14181F] group-hover:text-[#1E3A5F]">
                  {starter.question}
                </div>
                <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[12.5px] text-[#6A7585]">
                  <span>{starter.label}</span>
                  <span aria-hidden="true">·</span>
                  <span>{starter.options.length} options</span>
                  <span aria-hidden="true">·</span>
                  <span>{starter.priorities.join(', ')}</span>
                </div>
              </div>
              <span className="shrink-0 text-[13px] font-medium text-[#1E3A5F] opacity-80 group-hover:opacity-100 whitespace-nowrap">
                Use prompt
              </span>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
