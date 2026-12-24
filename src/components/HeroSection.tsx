import { useMemo, useState } from 'react';
import { Accessibility, ArrowRight, Moon, Sun } from 'lucide-react';
import {
  ACADEMIC_TERM_SYSTEMS,
  DEGREE_PROGRAMS,
  EDUCATION_TYPES,
  PATHWAY_IMAGES,
  TRANSITION_PROGRAMS,
} from '../data/programs';
import { useStudy } from '../context/AuthAndStudyContext';
import { ProgramCategory } from '../types/allestudia';
import { ResilientImage } from './ResilientImage';

interface HeroSectionProps {
  onSelectTrackAndOpen: (params: {
    programCategory: ProgramCategory;
    programId: string;
    gradeOrYear: string;
  }) => void;
  onExploreEducationTypes: () => void;
  onOpenAccessibility: () => void;
}

export function HeroSection({
  onSelectTrackAndOpen,
  onExploreEducationTypes,
  onOpenAccessibility,
}: HeroSectionProps) {
  const { a11yPrefs, updateA11yPrefs, draftTrack, selectDraftTrack } = useStudy();
  const [studentAge, setStudentAge] = useState<number>(12);

  const recommendations = useMemo(() => {
    const safeAge = Math.min(99, Math.max(3, studentAge));

    if (safeAge >= 18) {
      return {
        summary: 'Adult & Post-18 Pathway · Eligible for all 1–4 Year Degree Programs',
        matches: DEGREE_PROGRAMS.map((deg) => ({
          programCategory: 'degree' as ProgramCategory,
          programId: deg.id,
          label: deg.title,
          detail: `${deg.creditLoad} · Ages 18+`,
          gradeOrYear: 'Year 1',
        })),
      };
    }

    const matchingEdu = EDUCATION_TYPES.map((type) => {
      const stage = type.stages.find(
        (s) => safeAge >= s.minAge && safeAge <= s.maxAge
      );
      if (!stage) return null;
      const offset = safeAge - stage.minAge;
      const suggestedGrade = stage.grades[offset] || stage.grades[0];
      return {
        programCategory: 'education_type' as ProgramCategory,
        programId: type.id,
        label: `${type.name} · ${stage.stageName}`,
        detail: `${suggestedGrade} (${stage.ageRange})`,
        gradeOrYear: suggestedGrade,
      };
    }).filter((x): x is NonNullable<typeof x> => x !== null);

    const matchingTransitions = TRANSITION_PROGRAMS.filter(
      (t) => t.entryAge === safeAge
    ).map((t) => ({
      programCategory: 'transition' as ProgramCategory,
      programId: t.id,
      label: t.title,
      detail: `2-Year Prep for ${t.targetEducationTypes.join(', ')}`,
      gradeOrYear: 'Transition Year 1',
    }));

    return {
      summary:
        matchingTransitions.length > 0
          ? `Age ${safeAge} matches foundation Education Types plus a dedicated 2-Year Transition Program`
          : `Age ${safeAge} placement across AlleStudia Education Types (finishes at age 18)`,
      matches: [...matchingTransitions, ...matchingEdu.slice(0, 4)],
    };
  }, [studentAge]);

  const primaryMatch = recommendations.matches[0];
  const isDark = a11yPrefs.themeMode === 'dark';

  return (
    <section id="top" className="border-b border-zinc-200 dark:border-zinc-800 bg-[#FAF9F7] dark:bg-zinc-950">
      <div className="max-w-[1280px] mx-auto px-6 py-10 lg:py-14 space-y-8">
        {/* Compact Display & Accessibility Toolbar below Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-zinc-200 dark:border-zinc-800">
          <p className="text-xs sm:text-sm font-medium text-zinc-600 dark:text-zinc-300">
            Open 24/7 Year-Round · Age 3 Upward · All Learning Styles · Part of AlleStar
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() =>
                void updateA11yPrefs({ themeMode: isDark ? 'light' : 'dark' })
              }
              aria-pressed={isDark}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-800 dark:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
            >
              {isDark ? (
                <>
                  <Sun className="w-3.5 h-3.5 text-[#F5C518]" aria-hidden="true" />
                  Light Mode
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5 text-zinc-700" aria-hidden="true" />
                  Dark Mode
                </>
              )}
            </button>
            <button
              type="button"
              onClick={onOpenAccessibility}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-800 dark:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
            >
              <Accessibility className="w-3.5 h-3.5 text-[#2DB84B]" aria-hidden="true" />
              Accessibility Controls
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          {/* Left Column: Proposition + Interactive Age Pathway Finder */}
          <div className="lg:col-span-7 flex flex-col justify-between gap-8">
            <div className="space-y-5">
              <h1 className="text-[clamp(2.25rem,4vw,3.5rem)] font-extrabold tracking-tight leading-[1.08] text-zinc-900 dark:text-zinc-50">
                Complete distance study built to replace standard schools and universities.
              </h1>
              <p className="text-base sm:text-lg text-zinc-600 dark:text-zinc-300 leading-relaxed max-w-[65ch]">
                AlleStudia serves every learner from age 3 through full 1–4 year degrees—supporting
                disabled students, special needs, medical conditions, LGBTQ+ youth, working learners,
                diplomat families, travellers, and anyone excluded from conventional classrooms.
              </p>
            </div>

            {/* Interactive Age, Term & Pathway Finder */}
            <div className="surface-card bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="text-base font-bold text-zinc-900 dark:text-zinc-50">
                    Find Your Exact Pathway & Term Structure
                  </h2>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                    {recommendations.summary}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <label
                    htmlFor="hero-age-input"
                    className="text-xs font-semibold text-zinc-700 dark:text-zinc-300"
                  >
                    Student Age
                  </label>
                  <input
                    id="hero-age-input"
                    type="number"
                    min={3}
                    max={99}
                    value={studentAge}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      if (!Number.isNaN(val)) setStudentAge(Math.max(3, Math.min(99, val)));
                    }}
                    className="w-20 px-3 py-1.5 text-sm font-semibold tabular-nums text-zinc-900 dark:text-zinc-100 bg-[#FAF9F7] dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-700 rounded-lg focus:border-[#E8341A] focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                {[3, 5, 6, 11, 12, 13, 15, 18, 22].map((agePreset) => (
                  <button
                    key={agePreset}
                    type="button"
                    onClick={() => setStudentAge(agePreset)}
                    className={`px-3 py-1.5 text-xs font-semibold tabular-nums rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      studentAge === agePreset
                        ? 'bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 border-zinc-900 dark:border-zinc-100'
                        : 'bg-[#FAF9F7] dark:bg-zinc-800 text-zinc-700 dark:text-zinc-200 border-zinc-200 dark:border-zinc-700 hover:border-zinc-400 dark:hover:border-zinc-500'
                    }`}
                  >
                    {agePreset >= 18 ? `${agePreset}+ yrs` : `Age ${agePreset}`}
                  </button>
                ))}
              </div>

              {/* Pickable Academic Year Term Rhythm */}
              <div className="pt-2 border-t border-zinc-200 dark:border-zinc-800 space-y-2">
                <p className="text-xs font-semibold text-zinc-600 dark:text-zinc-300">
                  Pick Academic Year Term Structure:
                </p>
                <div className="flex flex-wrap gap-2">
                  {ACADEMIC_TERM_SYSTEMS.map((termSys) => {
                    const active = draftTrack.termSystem === termSys.id;
                    return (
                      <button
                        key={termSys.id}
                        type="button"
                        onClick={() => selectDraftTrack({ termSystem: termSys.id })}
                        className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
                          active
                            ? 'bg-[#2DB84B] text-white border-[#2DB84B]'
                            : 'bg-[#FAF9F7] dark:bg-zinc-800 text-zinc-700 dark:text-zinc-200 border-zinc-200 dark:border-zinc-700 hover:border-zinc-400'
                        }`}
                      >
                        {termSys.title}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {recommendations.matches.slice(0, 4).map((match) => (
                  <button
                    key={`${match.programId}-${match.gradeOrYear}`}
                    type="button"
                    onClick={() =>
                      onSelectTrackAndOpen({
                        programCategory: match.programCategory,
                        programId: match.programId,
                        gradeOrYear: match.gradeOrYear,
                      })
                    }
                    className="text-left p-3.5 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-[#FAF9F7] dark:bg-zinc-800/70 hover:bg-white dark:hover:bg-zinc-800 hover:border-zinc-900 dark:hover:border-zinc-400 transition-colors cursor-pointer group"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold text-zinc-900 dark:text-zinc-100 truncate">
                        {match.label}
                      </span>
                      <ArrowRight
                        className="w-4 h-4 text-zinc-400 group-hover:text-[#E8341A] dark:group-hover:text-[#F5C518] shrink-0 transition-colors"
                        aria-hidden="true"
                      />
                    </div>
                    <p className="text-xs text-zinc-600 dark:text-zinc-300 mt-1 truncate">
                      {match.detail}
                    </p>
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-4 pt-1">
                {primaryMatch && (
                  <button
                    type="button"
                    onClick={() =>
                      onSelectTrackAndOpen({
                        programCategory: primaryMatch.programCategory,
                        programId: primaryMatch.programId,
                        gradeOrYear: primaryMatch.gradeOrYear,
                      })
                    }
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#E8341A] hover:bg-[#C42812] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Start Studying in {primaryMatch.label}
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={onExploreEducationTypes}
                  className="px-4 py-2.5 text-sm font-semibold text-zinc-800 dark:text-zinc-200 hover:text-zinc-900 dark:hover:text-white underline underline-offset-4 decoration-zinc-300 dark:decoration-zinc-600 hover:decoration-zinc-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Compare All 9 Education Types
                </button>
              </div>
            </div>
          </div>

          {/* Right Column: Editorial Hero Photograph */}
          <div className="lg:col-span-5 flex">
            <div className="relative w-full rounded-xl overflow-hidden border border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-900 min-h-[320px] lg:min-h-full">
              <ResilientImage
                src={PATHWAY_IMAGES.hero}
                alt="Student studying in a sunlit home workspace with books, laptop, and geometric study tools"
                className="w-full h-full lg:h-full object-cover"
                fallbackTitle="AlleStudia Sunlit Study Workspace"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/50 to-transparent p-6 text-white">
                <p className="text-xs font-medium text-zinc-200">
                  AlleStar Learning Ecosystem · Sister to AlleRead & AlleVision
                </p>
                <p className="text-sm font-semibold mt-1">
                  Zero campuses, zero admissions gatekeeping, complete continuity from age 3 to degree graduation.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* 4-Column Summary Strip Below Hero Split */}
        <div className="mt-10 pt-8 border-t border-zinc-200 dark:border-zinc-800 grid grid-cols-2 lg:grid-cols-4 gap-6">
          <div>
            <p className="text-2xl sm:text-3xl font-extrabold tabular-nums text-zinc-900 dark:text-zinc-50">
              24/7 · 365
            </p>
            <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-300 mt-1">
              Open year-round across 2×6m, 3×4m, or 4×3m academic term rhythms
            </p>
          </div>
          <div>
            <p className="text-2xl sm:text-3xl font-extrabold tabular-nums text-zinc-900 dark:text-zinc-50">
              9 Types
            </p>
            <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-300 mt-1">
              Education structures (ages 3–17), 5 Transition, and 1–4 Year Degrees
            </p>
          </div>
          <div>
            <p className="text-2xl sm:text-3xl font-extrabold tabular-nums text-zinc-900 dark:text-zinc-50">
              8 Styles
            </p>
            <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-300 mt-1">
              All learning styles supported via print scans, PDFs, videos & AI lessons
            </p>
          </div>
          <div>
            <p className="text-2xl sm:text-3xl font-extrabold tabular-nums text-zinc-900 dark:text-zinc-50">
              USD 2,000+
            </p>
            <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-300 mt-1">
              Monthly pay for providers (higher for university grads, raised with inflation)
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
