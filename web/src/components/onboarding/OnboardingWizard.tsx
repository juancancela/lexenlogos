import { useState, useCallback } from 'react';
import {
  User,
  Briefcase,
  BookOpen,
  Users,
  Sliders,
  ArrowRight,
  ArrowLeft,
  Check,
  X,
  Loader2,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { api } from '@/services/api';
import { useAuthStore } from '@/stores/authStore';
import type { OnboardingData } from '@lexenlogos/shared';

const STEPS = [
  { icon: User, label: 'Welcome' },
  { icon: Briefcase, label: 'Identity' },
  { icon: BookOpen, label: 'Writing' },
  { icon: Users, label: 'Influences' },
  { icon: Sliders, label: 'AI Behavior' },
] as const;

const PROFESSIONS = [
  'Student',
  'Journalist',
  'Novelist',
  'Researcher',
  'Professional',
  'Blogger',
  'Essayist',
  'Other',
];

const GENRES = [
  'Essay',
  'Fiction',
  'Academic',
  'Technical',
  'Creative Non-fiction',
  'Poetry',
  'Mixed',
  'Other',
];

const INFLUENCE_SUGGESTIONS = [
  'Hemingway',
  'Borges',
  'Orwell',
  'García Márquez',
  'Virginia Woolf',
  'Joan Didion',
];

const AI_LEVELS = [
  {
    value: 'OBSERVER',
    label: 'Observer',
    description: 'AI watches, learns, stays quiet',
  },
  {
    value: 'ADVISOR',
    label: 'Advisor',
    description: 'AI offers margin notes only',
  },
  {
    value: 'COLLABORATOR',
    label: 'Collaborator',
    description: 'Ghost text + suggestions',
  },
  {
    value: 'COWRITER',
    label: 'Co-writer',
    description: 'AI actively drafts alongside',
  },
] as const;

function ProgressDots({ current, total }: { current: number; total: number }) {
  return (
    <div className="flex items-center gap-2">
      {Array.from({ length: total }, (_, i) => (
        <div
          key={i}
          className={cn(
            'h-2 rounded-full transition-all duration-300',
            i === current
              ? 'w-6 bg-[var(--accent)]'
              : i < current
                ? 'w-2 bg-[var(--accent)] opacity-60'
                : 'w-2 bg-[var(--border)]',
          )}
        />
      ))}
    </div>
  );
}

function ChipGrid({
  options,
  selected,
  onToggle,
  multi = false,
}: {
  options: string[];
  selected: string[];
  onToggle: (val: string) => void;
  multi?: boolean;
}) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
      {options.map((opt) => {
        const active = selected.includes(opt);
        return (
          <button
            key={opt}
            type="button"
            onClick={() => onToggle(opt)}
            className={cn(
              'px-3 py-2.5 rounded-lg text-sm font-medium transition-all border text-center',
              active
                ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                : 'border-[var(--border)] bg-[var(--bg-secondary)] text-[var(--text-secondary)] hover:border-[var(--text-secondary)]',
            )}
          >
            {opt}
            {multi && active && <Check size={12} className="inline ml-1" />}
          </button>
        );
      })}
    </div>
  );
}

function TagInput({
  tags,
  onAdd,
  onRemove,
  suggestions,
  placeholder,
}: {
  tags: string[];
  onAdd: (tag: string) => void;
  onRemove: (tag: string) => void;
  suggestions: string[];
  placeholder: string;
}) {
  const [input, setInput] = useState('');

  const addTag = (val: string) => {
    const trimmed = val.trim();
    if (trimmed && !tags.includes(trimmed)) {
      onAdd(trimmed);
    }
    setInput('');
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2 min-h-[36px]">
        {tags.map((tag) => (
          <span
            key={tag}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-[var(--accent-soft)] text-[var(--accent)] border border-[var(--accent)]"
          >
            {tag}
            <button type="button" onClick={() => onRemove(tag)} className="hover:opacity-70">
              <X size={12} />
            </button>
          </span>
        ))}
      </div>

      <input
        value={input}
        onChange={(e) => setInput(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ',') {
            e.preventDefault();
            addTag(input);
          }
        }}
        placeholder={placeholder}
        className="w-full px-3 py-2 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border)] text-sm text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] outline-none focus:border-[var(--accent)] transition-colors"
      />

      {suggestions.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          <span className="text-xs text-[var(--text-secondary)]">Suggestions:</span>
          {suggestions
            .filter((s) => !tags.includes(s))
            .map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => addTag(s)}
                className="text-xs text-[var(--accent)] hover:underline"
              >
                {s}
              </button>
            ))}
        </div>
      )}
    </div>
  );
}

function AILevelSlider({
  value,
  onChange,
}: {
  value: string;
  onChange: (val: string) => void;
}) {
  const currentIndex = AI_LEVELS.findIndex((l) => l.value === value);

  return (
    <div className="space-y-4">
      <div className="relative">
        <div className="flex justify-between mb-2">
          {AI_LEVELS.map((level) => (
            <button
              key={level.value}
              type="button"
              onClick={() => onChange(level.value)}
              className={cn(
                'flex flex-col items-center gap-1 flex-1 py-3 rounded-lg transition-all',
                level.value === value
                  ? 'bg-[var(--accent-soft)]'
                  : 'hover:bg-[var(--bg-secondary)]',
              )}
            >
              <span
                className={cn(
                  'w-3 h-3 rounded-full border-2 transition-all',
                  level.value === value
                    ? 'bg-[var(--accent)] border-[var(--accent)] scale-125'
                    : 'bg-transparent border-[var(--border)]',
                )}
              />
              <span
                className={cn(
                  'text-xs font-medium',
                  level.value === value
                    ? 'text-[var(--accent)]'
                    : 'text-[var(--text-secondary)]',
                )}
              >
                {level.label}
              </span>
            </button>
          ))}
        </div>

        <div className="h-1 bg-[var(--border)] rounded-full mx-4">
          <div
            className="h-full bg-[var(--accent)] rounded-full transition-all duration-300"
            style={{ width: `${(currentIndex / (AI_LEVELS.length - 1)) * 100}%` }}
          />
        </div>
      </div>

      <p className="text-center text-sm text-[var(--text-secondary)] italic min-h-[20px]">
        {AI_LEVELS.find((l) => l.value === value)?.description}
      </p>
    </div>
  );
}

export function OnboardingWizard() {
  const user = useAuthStore((s) => s.user);
  const completeOnboarding = useAuthStore((s) => s.completeOnboarding);

  const [step, setStep] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [displayName, setDisplayName] = useState(user?.displayName ?? '');
  const [professions, setProfessions] = useState<string[]>([]);
  const [genres, setGenres] = useState<string[]>([]);
  const [influences, setInfluences] = useState<string[]>([]);
  const [aiPersonality, setAiPersonality] = useState('ADVISOR');

  const toggleProfession = useCallback((val: string) => {
    setProfessions((prev) =>
      prev.includes(val) ? prev.filter((p) => p !== val) : [...prev, val],
    );
  }, []);

  const toggleGenre = useCallback((val: string) => {
    setGenres((prev) =>
      prev.includes(val) ? prev.filter((g) => g !== val) : [...prev, val],
    );
  }, []);

  const canAdvance = () => {
    if (step === 0) return displayName.trim().length > 0;
    return true;
  };

  const submit = async () => {
    setIsSubmitting(true);
    setError(null);
    try {
      const data: OnboardingData = {
        displayName: displayName.trim(),
        profession: professions.join(', '),
        genres,
        influences,
        aiPersonality,
      };
      await api.profile.onboarding(data);
      completeOnboarding();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
      setIsSubmitting(false);
    }
  };

  const skip = () => {
    completeOnboarding();
  };

  const next = () => {
    if (step === STEPS.length - 1) {
      submit();
    } else {
      setStep((s) => s + 1);
    }
  };

  const back = () => {
    if (step > 0) setStep((s) => s - 1);
  };

  const StepIcon = STEPS[step].icon;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--bg-primary)]">
      <div className="w-full max-w-[600px] mx-4 flex flex-col items-center">
        <div className="mb-8 flex flex-col items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-[var(--accent-soft)] flex items-center justify-center">
            <StepIcon size={24} className="text-[var(--accent)]" />
          </div>
          <ProgressDots current={step} total={STEPS.length} />
        </div>

        <div className="w-full bg-[var(--bg-secondary)] rounded-2xl border border-[var(--border)] p-6 sm:p-8">
          <div
            className="min-h-[280px] flex flex-col"
            style={{
              animation: 'fadeIn 0.25s ease-out',
            }}
            key={step}
          >
            {step === 0 && (
              <>
                <h2 className="text-xl font-semibold text-[var(--text-primary)] mb-1">
                  Welcome to lexenlogos!
                </h2>
                <p className="text-sm text-[var(--text-secondary)] mb-6">
                  Let's personalize your experience.
                </p>
                <div className="flex-1 space-y-4">
                  <div className="w-16 h-16 rounded-full bg-[var(--accent-soft)] flex items-center justify-center mx-auto mb-4">
                    <User size={28} className="text-[var(--accent)]" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-[var(--text-primary)] mb-1.5">
                      Display name
                    </label>
                    <input
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      placeholder="How should we call you?"
                      className="w-full px-3 py-2.5 rounded-lg bg-[var(--bg-primary)] border border-[var(--border)] text-sm text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] outline-none focus:border-[var(--accent)] transition-colors"
                      autoFocus
                    />
                  </div>
                </div>
              </>
            )}

            {step === 1 && (
              <>
                <h2 className="text-xl font-semibold text-[var(--text-primary)] mb-1">
                  What best describes you?
                </h2>
                <p className="text-sm text-[var(--text-secondary)] mb-6">
                  Select one or more that apply.
                </p>
                <div className="flex-1">
                  <ChipGrid
                    options={PROFESSIONS}
                    selected={professions}
                    onToggle={toggleProfession}
                    multi
                  />
                </div>
              </>
            )}

            {step === 2 && (
              <>
                <h2 className="text-xl font-semibold text-[var(--text-primary)] mb-1">
                  What kind of writing do you do most?
                </h2>
                <p className="text-sm text-[var(--text-secondary)] mb-6">
                  Multiple selection allowed.
                </p>
                <div className="flex-1">
                  <ChipGrid
                    options={GENRES}
                    selected={genres}
                    onToggle={toggleGenre}
                    multi
                  />
                </div>
              </>
            )}

            {step === 3 && (
              <>
                <h2 className="text-xl font-semibold text-[var(--text-primary)] mb-1">
                  Writers or publications you admire
                </h2>
                <p className="text-sm text-[var(--text-secondary)] mb-6">
                  Name 2–3 whose style inspires you.
                </p>
                <div className="flex-1">
                  <TagInput
                    tags={influences}
                    onAdd={(t) => setInfluences((prev) => [...prev, t])}
                    onRemove={(t) => setInfluences((prev) => prev.filter((i) => i !== t))}
                    suggestions={INFLUENCE_SUGGESTIONS}
                    placeholder="Type a name and press Enter"
                  />
                </div>
              </>
            )}

            {step === 4 && (
              <>
                <h2 className="text-xl font-semibold text-[var(--text-primary)] mb-1">
                  How active should your writing companion be?
                </h2>
                <p className="text-sm text-[var(--text-secondary)] mb-6">
                  You can change this anytime in settings.
                </p>
                <div className="flex-1 flex items-center">
                  <div className="w-full">
                    <AILevelSlider value={aiPersonality} onChange={setAiPersonality} />
                  </div>
                </div>
              </>
            )}
          </div>

          {error && (
            <p className="text-xs text-red-500 mt-2 text-center">{error}</p>
          )}

          <div className="flex items-center justify-between mt-6 pt-4 border-t border-[var(--border)]">
            <div>
              {step > 0 ? (
                <button
                  onClick={back}
                  className="inline-flex items-center gap-1.5 text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
                >
                  <ArrowLeft size={14} />
                  Back
                </button>
              ) : (
                <button
                  onClick={skip}
                  className="text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors underline"
                >
                  Skip for now
                </button>
              )}
            </div>

            <button
              onClick={next}
              disabled={!canAdvance() || isSubmitting}
              className={cn(
                'inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium transition-all',
                'bg-[var(--accent)] text-white hover:opacity-90',
                'disabled:opacity-50 disabled:cursor-not-allowed',
              )}
            >
              {isSubmitting ? (
                <>
                  <Loader2 size={14} className="animate-spin" />
                  Saving…
                </>
              ) : step === STEPS.length - 1 ? (
                <>
                  <Check size={14} />
                  Finish
                </>
              ) : (
                <>
                  Next
                  <ArrowRight size={14} />
                </>
              )}
            </button>
          </div>
        </div>

        {step > 0 && (
          <button
            onClick={skip}
            className="mt-4 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors underline"
          >
            Skip for now
          </button>
        )}
      </div>

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(8px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
}
