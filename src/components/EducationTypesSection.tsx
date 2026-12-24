import { useState } from 'react';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { ACADEMIC_TERM_SYSTEMS, EDUCATION_TYPES, PATHWAY_IMAGES } from '../data/programs';
import { useStudy } from '../context/AuthAndStudyContext';
import { ProgramCategory, StageKind } from '../types/allestudia';
import { ResilientImage } from './ResilientImage';

interface EducationTypesSectionProps {
  onSelectTrackAndOpen: (params: {
    programCategory: ProgramCategory;
    programId: string;
    gradeOrYear: string;
  }) => void;
}

const STAGE_STYLES: Record<
  StageKind,
  { barBg: string; barText: string; swatch: string }
> = {
  early: {
    barBg: 'bg-[#F5C518]',
    barText: 'text-zinc-950',
    swatch: 'bg-[#F5C518]',
  },
  primary: {
    barBg: 'bg-[#2DB84B]',
    barText: 'text-white',
    swatch: 'bg-[#2DB84B]',
  },
  middle: {
    barBg: 'bg-[#E8341A]',
    barText: 'text-white',
    swatch: 'bg-[#E8341A]',
  },
  secondary: {
    barBg: 'bg-zinc-900 dark:bg-zinc-700',
    barText: 'text-white',
    swatch: 'bg-zinc-900 dark:bg-zinc-300',
  },
  high: {
    barBg: 'bg-zinc-900 dark:bg-zinc-700',
    barText: 'text-white',
    swatch: 'bg-zinc-900 dark:bg-zinc-300',
  },
};

export function EducationTypesSection({ onSelectTrackAndOpen }: EducationTypesSectionProps) {
  const { draftTrack, selectDraftTrack } = useStudy();
  const [selectedTypeId, setSelectedTypeId] = useState<string>(EDUCATION_TYPES[0].id);
  const [showMatrix, setShowMatrix] = useState<boolean>(false);

  const selectedType =
    EDUCATION_TYPES.find((t) => t.id === selectedTypeId) || EDUCATION_TYPES[0];
  const selectedTermSystem =
    ACADEMIC_TERM_SYSTEMS.find((t) => t.id === draftTrack.termSystem) ||
    ACADEMIC_TERM_SYSTEMS[1];

  const totalYears = selectedType.stages.reduce((acc, s) => acc + s.yearsCount, 0);

  return (
    <section
      id="education-types"
      className="py-16 lg:py-20 border-b border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900"
    >
      <div className="max-w-[1280px] mx-auto px-6 space-y-12">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <p className="text-xs font-semibold tracking-wide text-[#C42812] dark:text-[#F5C518]">
              01. Nine Structural Pathways (Ages 3–17)
            </p>
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50">
              AlleStudia Education Types & Grade Progressions
            </h2>
            <p className="text-base text-zinc-600 dark:text-zinc-300 leading-relaxed">
              Every family, country, and learner moves at a different rhythm. Choose any of nine
              structural systems—all finishing cleanly at age 18 before entering university degrees.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowMatrix((prev) => !prev)}
            className="px-4 py-2 text-sm font-semibold text-zinc-800 dark:text-zinc-100 bg-[#FAF9F7] dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-700 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start md:self-auto"
          >
            {showMatrix ? 'Interactive Type Inspector' : 'Compare All 9 Types Table'}
          </button>
        </div>

        {/* Interactive Type Tabs */}
        <div
          role="tablist"
          aria-label="AlleStudia Education Types"
          className="flex flex-wrap items-center gap-2 p-1.5 bg-[#FAF9F7] dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl"
        >
          {EDUCATION_TYPES.map((eduType) => {
            const isSelected = eduType.id === selectedType.id && !showMatrix;
            return (
              <button
                key={eduType.id}
                role="tab"
                aria-selected={isSelected}
                type="button"
                onClick={() => {
                  setShowMatrix(false);
                  setSelectedTypeId(eduType.id);
                }}
                className={`px-3.5 py-2 text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isSelected
                    ? 'bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900'
                    : 'text-zinc-700 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-white hover:bg-white dark:hover:bg-zinc-800'
                }`}
              >
                {eduType.name}
              </button>
            );
          })}
        </div>

        {showMatrix ? (
          /* Full 9-Type Comparison Matrix */
          <div className="overflow-x-auto border border-zinc-200 dark:border-zinc-800 rounded-xl bg-[#FAF9F7] dark:bg-zinc-950">
            <table className="w-full text-left border-collapse min-w-[760px]">
              <thead>
                <tr className="border-b border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs font-semibold text-zinc-600 dark:text-zinc-300">
                  <th className="py-3.5 px-4">Education Type</th>
                  <th className="py-3.5 px-4">Early Childhood</th>
                  <th className="py-3.5 px-4">Primary School</th>
                  <th className="py-3.5 px-4">Middle School</th>
                  <th className="py-3.5 px-4">Secondary / High School</th>
                  <th className="py-3.5 px-4">Completion</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800 text-sm">
                {EDUCATION_TYPES.map((type) => {
                  const early = type.stages.find((s) => s.kind === 'early');
                  const primary = type.stages.find((s) => s.kind === 'primary');
                  const middle = type.stages.find((s) => s.kind === 'middle');
                  const upper = type.stages.find(
                    (s) => s.kind === 'high' || s.kind === 'secondary'
                  );

                  return (
                    <tr
                      key={type.id}
                      className="bg-white dark:bg-zinc-900 hover:bg-[#FAF9F7] dark:hover:bg-zinc-800/70 transition-colors"
                    >
                      <td className="py-3.5 px-4 font-bold text-zinc-900 dark:text-zinc-100 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedTypeId(type.id);
                            setShowMatrix(false);
                          }}
                          className="hover:text-[#E8341A] dark:hover:text-[#F5C518] underline underline-offset-4 decoration-zinc-300 dark:decoration-zinc-600 cursor-pointer"
                        >
                          {type.name}
                        </button>
                      </td>
                      <td className="py-3.5 px-4 tabular-nums text-zinc-700 dark:text-zinc-300">
                        {early ? (
                          <div>
                            <div className="font-semibold text-zinc-900 dark:text-zinc-100">
                              {early.gradeRange}
                            </div>
                            <div className="text-xs text-zinc-500 dark:text-zinc-400">
                              {early.ageRange}
                            </div>
                          </div>
                        ) : (
                          '—'
                        )}
                      </td>
                      <td className="py-3.5 px-4 tabular-nums text-zinc-700 dark:text-zinc-300">
                        {primary ? (
                          <div>
                            <div className="font-semibold text-zinc-900 dark:text-zinc-100">
                              {primary.gradeRange}
                            </div>
                            <div className="text-xs text-zinc-500 dark:text-zinc-400">
                              {primary.ageRange}
                            </div>
                          </div>
                        ) : (
                          '—'
                        )}
                      </td>
                      <td className="py-3.5 px-4 tabular-nums text-zinc-700 dark:text-zinc-300">
                        {middle ? (
                          <div>
                            <div className="font-semibold text-zinc-900 dark:text-zinc-100">
                              {middle.gradeRange}
                            </div>
                            <div className="text-xs text-zinc-500 dark:text-zinc-400">
                              {middle.ageRange}
                            </div>
                          </div>
                        ) : (
                          <span className="text-xs text-zinc-400 dark:text-zinc-500">
                            Integrated in Primary/Secondary
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 tabular-nums text-zinc-700 dark:text-zinc-300">
                        {upper ? (
                          <div>
                            <div className="font-semibold text-zinc-900 dark:text-zinc-100">
                              {upper.gradeRange}
                            </div>
                            <div className="text-xs text-zinc-500 dark:text-zinc-400">
                              {upper.ageRange}
                            </div>
                          </div>
                        ) : (
                          '—'
                        )}
                      </td>
                      <td className="py-3.5 px-4 tabular-nums text-xs font-semibold text-[#1E8A36] dark:text-[#4ADE80]">
                        Age 18
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          /* Single Education Type Proportional Timeline + Clickable Grades */
          <div className="space-y-8">
            <div className="surface-card bg-[#FAF9F7] dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl p-6 lg:p-8 space-y-6">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-3 text-sm text-zinc-600 dark:text-zinc-300">
                    <span className="font-bold text-zinc-900 dark:text-zinc-50 text-xl">
                      {selectedType.name}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{totalYears} Total Study Years</span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1.5 font-semibold text-[#1E8A36] dark:text-[#4ADE80]">
                      <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                      Finished at age {selectedType.completionAge}
                    </span>
                  </div>
                  <p className="text-sm text-zinc-600 dark:text-zinc-300 mt-1">
                    {selectedType.summary}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    onSelectTrackAndOpen({
                      programCategory: 'education_type',
                      programId: selectedType.id,
                      gradeOrYear: selectedType.stages[0].grades[0],
                    })
                  }
                  className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-[#E8341A] hover:bg-[#C42812] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start"
                >
                  Select {selectedType.name}
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              {/* Proportional Visual Age Timeline Bar */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-semibold text-zinc-600 dark:text-zinc-300 tabular-nums">
                  <span>Start: Age 3</span>
                  <span>Progression across {selectedType.stages.length} stages</span>
                  <span>Graduation: Age 18</span>
                </div>
                <div className="flex w-full rounded-lg overflow-hidden border border-zinc-200 dark:border-zinc-700 min-h-[52px]">
                  {selectedType.stages.map((stage) => {
                    const style = STAGE_STYLES[stage.kind];
                    const widthPct = (stage.yearsCount / totalYears) * 100;
                    return (
                      <div
                        key={`${selectedType.id}-${stage.kind}`}
                        style={{ width: `${widthPct}%` }}
                        className={`${style.barBg} ${style.barText} px-3 py-2 flex flex-col justify-center border-r last:border-r-0 border-white/25 overflow-hidden`}
                      >
                        <span className="text-xs font-bold truncate">{stage.stageName}</span>
                        <span className="text-[11px] opacity-90 tabular-nums truncate">
                          {stage.ageRange} · {stage.gradeRange}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Stage Cards with Clickable Grade Selectors */}
              <div
                className={`grid grid-cols-1 gap-4 ${
                  selectedType.stages.length === 4 ? 'md:grid-cols-2 lg:grid-cols-4' : 'md:grid-cols-3'
                }`}
              >
                {selectedType.stages.map((stage) => {
                  const style = STAGE_STYLES[stage.kind];
                  return (
                    <div
                      key={stage.stageName}
                      className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-5 flex flex-col justify-between gap-4"
                    >
                      <div className="space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-2 text-xs font-semibold text-zinc-600 dark:text-zinc-300">
                            <span
                              className={`w-2.5 h-2.5 rounded-xs ${style.swatch}`}
                              aria-hidden="true"
                            />
                            {stage.ageRange}
                          </span>
                          <span className="text-xs font-semibold tabular-nums text-zinc-500 dark:text-zinc-400">
                            {stage.yearsCount} yrs
                          </span>
                        </div>
                        <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-50">
                          {stage.stageName}
                        </h3>
                        <p className="text-xs font-medium text-zinc-600 dark:text-zinc-300 tabular-nums">
                          Grades: {stage.gradeRange}
                        </p>
                      </div>

                      <div className="space-y-2">
                        <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                          Click a grade to open its study desk:
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {stage.grades.map((gradeLabel) => (
                            <button
                              key={gradeLabel}
                              type="button"
                              onClick={() =>
                                onSelectTrackAndOpen({
                                  programCategory: 'education_type',
                                  programId: selectedType.id,
                                  gradeOrYear: gradeLabel,
                                })
                              }
                              className="px-2.5 py-1.5 text-xs font-semibold tabular-nums text-zinc-800 dark:text-zinc-100 bg-[#FAF9F7] dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-md hover:border-[#E8341A] dark:hover:border-[#F5C518] hover:text-[#E8341A] dark:hover:text-[#F5C518] transition-colors cursor-pointer"
                            >
                              {gradeLabel}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Academic Year Term Calendar Selector (2x6m, 3x4m, 4x3m) */}
            <div
              id="academic-terms"
              className="surface-card bg-[#FAF9F7] dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl p-6 lg:p-8 space-y-6"
            >
              <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
                <div className="space-y-1.5 max-w-2xl">
                  <p className="text-xs font-semibold text-[#1E8A36] dark:text-[#4ADE80]">
                    Flexible Academic Calendar
                  </p>
                  <h3 className="text-2xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50">
                    Choose How One Academic Year Is Divided
                  </h3>
                  <p className="text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
                    One academic year on AlleStudia can be structured as 2 six-month terms, 3
                    four-month terms, or 4 three-month terms. Pick the term cadence that fits your
                    family, work, medical, or travel rhythm.
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  {ACADEMIC_TERM_SYSTEMS.map((sys) => {
                    const active = sys.id === selectedTermSystem.id;
                    return (
                      <button
                        key={sys.id}
                        type="button"
                        onClick={() => selectDraftTrack({ termSystem: sys.id })}
                        className={`px-3.5 py-2 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
                          active
                            ? 'bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 border-zinc-900 dark:border-zinc-100'
                            : 'bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 border-zinc-200 dark:border-zinc-700 hover:border-zinc-400'
                        }`}
                      >
                        {sys.title}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-600 dark:text-zinc-300">
                  <span className="font-semibold text-zinc-900 dark:text-zinc-100">
                    Selected Rhythm: {selectedTermSystem.title}
                  </span>
                  <span className="tabular-nums">
                    {selectedTermSystem.termsPerYear} terms × {selectedTermSystem.monthsPerTerm} months = 12 months
                  </span>
                </div>

                <div
                  className={`grid grid-cols-1 gap-3 ${
                    selectedTermSystem.termsPerYear === 2
                      ? 'md:grid-cols-2'
                      : selectedTermSystem.termsPerYear === 3
                      ? 'md:grid-cols-3'
                      : 'md:grid-cols-2 lg:grid-cols-4'
                  }`}
                >
                  {selectedTermSystem.termBreakdown.map((term, idx) => {
                    const accentBar =
                      idx === 0
                        ? 'bg-[#E8341A]'
                        : idx === 1
                        ? 'bg-[#F5C518]'
                        : idx === 2
                        ? 'bg-[#2DB84B]'
                        : 'bg-zinc-900 dark:bg-zinc-200';
                    return (
                      <div
                        key={term.termLabel}
                        className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-4 space-y-2"
                      >
                        <div className={`h-1.5 w-full rounded-full ${accentBar}`} aria-hidden="true" />
                        <div className="flex items-center justify-between gap-2 pt-1">
                          <span className="text-sm font-bold text-zinc-900 dark:text-zinc-50">
                            {term.termLabel}
                          </span>
                          <span className="text-xs font-semibold tabular-nums text-zinc-500 dark:text-zinc-400">
                            {term.monthsRange}
                          </span>
                        </div>
                        <p className="text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed">
                          {term.focusNote}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Editorial Visual Context Strip (Early vs Secondary) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
              <div className="border border-zinc-200 dark:border-zinc-800 rounded-xl overflow-hidden bg-[#FAF9F7] dark:bg-zinc-950 flex flex-col sm:flex-row">
                <div className="sm:w-48 h-48 sm:h-auto shrink-0">
                  <ResilientImage
                    src={PATHWAY_IMAGES.earlyPrimary}
                    alt="Wooden geometric shapes in red, yellow, and green with illustrated nature journal"
                    fallbackTitle="Early Childhood & Primary Craft"
                  />
                </div>
                <div className="p-6 flex flex-col justify-center space-y-2">
                  <p className="text-xs font-semibold text-[#B47E00] dark:text-[#F5C518]">
                    Ages 3–13 Foundation
                  </p>
                  <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-50">
                    Early Childhood & Primary School
                  </h3>
                  <p className="text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
                    Tactile Montessori manipulatives, bilingual phonics linked with AlleRead, nature
                    observation, and calm unhurried numeracy.
                  </p>
                </div>
              </div>

              <div className="border border-zinc-200 dark:border-zinc-800 rounded-xl overflow-hidden bg-[#FAF9F7] dark:bg-zinc-950 flex flex-col sm:flex-row">
                <div className="sm:w-48 h-48 sm:h-auto shrink-0">
                  <ResilientImage
                    src={PATHWAY_IMAGES.secondaryStem}
                    alt="Secondary study desk with physics notebook, botanical cards, and coordinate graph tablet"
                    fallbackTitle="Middle & High School Study"
                  />
                </div>
                <div className="p-6 flex flex-col justify-center space-y-2">
                  <p className="text-xs font-semibold text-[#1E8A36] dark:text-[#4ADE80]">
                    Ages 10–17 Mastery
                  </p>
                  <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-50">
                    Middle, Secondary & High School
                  </h3>
                  <p className="text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
                    Interactive scientific labs, Socratic literature seminars, mathematics proof
                    workspaces, and visual media integration with AlleVision.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
