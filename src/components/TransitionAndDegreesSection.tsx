import { useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import {
  ACADEMIC_TERM_SYSTEMS,
  DEGREE_PROGRAMS,
  PATHWAY_IMAGES,
  TRANSITION_PROGRAMS,
} from '../data/programs';
import { useStudy } from '../context/AuthAndStudyContext';
import { ProgramCategory } from '../types/allestudia';
import { ResilientImage } from './ResilientImage';

interface TransitionAndDegreesSectionProps {
  onSelectTrackAndOpen: (params: {
    programCategory: ProgramCategory;
    programId: string;
    gradeOrYear: string;
  }) => void;
}

export function TransitionAndDegreesSection({
  onSelectTrackAndOpen,
}: TransitionAndDegreesSectionProps) {
  const { draftTrack } = useStudy();
  const [selectedTransitionId, setSelectedTransitionId] = useState<string>(
    TRANSITION_PROGRAMS[0].id
  );
  const [selectedDegreeId, setSelectedDegreeId] = useState<string>(
    DEGREE_PROGRAMS[2].id
  );

  const selectedTransition =
    TRANSITION_PROGRAMS.find((t) => t.id === selectedTransitionId) ||
    TRANSITION_PROGRAMS[0];
  const selectedDegree =
    DEGREE_PROGRAMS.find((d) => d.id === selectedDegreeId) || DEGREE_PROGRAMS[0];
  const activeTermSystem =
    ACADEMIC_TERM_SYSTEMS.find((t) => t.id === draftTrack.termSystem) ||
    ACADEMIC_TERM_SYSTEMS[1];

  return (
    <>
      {/* Section 2: Transition Programs */}
      <section
        id="transition-programs"
        className="py-16 lg:py-20 border-b border-zinc-200 dark:border-zinc-800 bg-[#FAF9F7] dark:bg-zinc-950"
      >
        <div className="max-w-[1280px] mx-auto px-6 space-y-10">
          <div className="space-y-3 max-w-2xl">
            <p className="text-xs font-semibold tracking-wide text-[#B47E00] dark:text-[#F5C518]">
              02. Five 2-Year Bridge Tracks
            </p>
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50">
              AlleStudia Transition Programs
            </h2>
            <p className="text-base text-zinc-600 dark:text-zinc-300 leading-relaxed">
              Moving between regional systems or entering a later-entry Primary, Secondary, or High
              School structure? Every Transition Program provides a calm 2-year bridge into your
              target Education Type.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Selector List */}
            <div className="lg:col-span-5 space-y-2.5">
              {TRANSITION_PROGRAMS.map((program) => {
                const active = program.id === selectedTransition.id;
                return (
                  <button
                    key={program.id}
                    type="button"
                    onClick={() => setSelectedTransitionId(program.id)}
                    className={`w-full text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                      active
                        ? 'bg-white dark:bg-zinc-900 border-zinc-900 dark:border-zinc-100'
                        : 'bg-white/70 dark:bg-zinc-900/50 border-zinc-200 dark:border-zinc-800 hover:bg-white dark:hover:bg-zinc-900 hover:border-zinc-400 dark:hover:border-zinc-600'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                        {program.title}
                      </span>
                      <span className="text-xs font-semibold tabular-nums text-zinc-500 dark:text-zinc-400 whitespace-nowrap shrink-0">
                        {program.durationYears} Years
                      </span>
                    </div>
                    <p className="text-xs text-zinc-600 dark:text-zinc-300 mt-1">
                      Target: {program.targetEducationTypes.join(', ')} · {program.destinationStage}
                    </p>
                  </button>
                );
              })}
            </div>

            {/* Right Detail Panel */}
            <div className="lg:col-span-7 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-6 lg:p-8 space-y-6">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-zinc-500 dark:text-zinc-400 tabular-nums">
                  <span>Entry Age {selectedTransition.entryAge}</span>
                  <span aria-hidden="true">·</span>
                  <span>{selectedTransition.durationYears}-Year Transition Program</span>
                  <span aria-hidden="true">·</span>
                  <span>{activeTermSystem.title}</span>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#1E8A36] dark:text-[#4ADE80]">
                    {selectedTransition.destinationStage}
                  </span>
                </div>
                <h3 className="text-2xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50">
                  {selectedTransition.title}
                </h3>
                <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-300 leading-relaxed">
                  {selectedTransition.description}
                </p>
              </div>

              <div className="pt-4 border-t border-zinc-200 dark:border-zinc-800 grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="space-y-2.5">
                  <h4 className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
                    Prepares for Target Education Types
                  </h4>
                  <ul className="space-y-1.5 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                    {selectedTransition.targetEducationTypes.map((t) => (
                      <li key={t} className="flex items-center gap-2">
                        <Check className="w-4 h-4 text-[#2DB84B] shrink-0" aria-hidden="true" />
                        <span>{t}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-2.5">
                  <h4 className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
                    Core 2-Year Bridge Focus
                  </h4>
                  <ul className="space-y-1.5 text-sm text-zinc-700 dark:text-zinc-300">
                    {selectedTransition.focusAreas.map((focus) => (
                      <li key={focus} className="flex items-start gap-2">
                        <span className="text-[#E8341A] font-bold" aria-hidden="true">
                          —
                        </span>
                        <span>{focus}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="pt-2 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() =>
                    onSelectTrackAndOpen({
                      programCategory: 'transition',
                      programId: selectedTransition.id,
                      gradeOrYear: 'Transition Year 1',
                    })
                  }
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#E8341A] hover:bg-[#C42812] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Enter {selectedTransition.title}
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 3: Degree Programs (18+) */}
      <section
        id="degree-programs"
        className="py-16 lg:py-20 border-b border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900"
      >
        <div className="max-w-[1280px] mx-auto px-6 space-y-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            <div className="lg:col-span-7 space-y-6 flex flex-col justify-between">
              <div className="space-y-3">
                <p className="text-xs font-semibold tracking-wide text-[#1E8A36] dark:text-[#4ADE80]">
                  03. University & Higher Study (Ages 18+)
                </p>
                <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50">
                  AlleStudia Degree Programs (1 to 4 Years)
                </h2>
                <p className="text-base text-zinc-600 dark:text-zinc-300 leading-relaxed max-w-[65ch]">
                  Available for students aged above 18 years who have finished any AlleStudia
                  education type. Earn an accelerated 1-year, 2-year, 3-year, or comprehensive
                  4-year degree under your preferred {activeTermSystem.title.toLowerCase()} pace.
                </p>
              </div>

              {/* 4 Degree Program Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {DEGREE_PROGRAMS.map((deg) => {
                  const active = deg.id === selectedDegree.id;
                  return (
                    <button
                      key={deg.id}
                      type="button"
                      onClick={() => setSelectedDegreeId(deg.id)}
                      className={`text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#FAF9F7] dark:bg-zinc-950 border-zinc-900 dark:border-zinc-100'
                          : 'bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 hover:border-zinc-400 dark:hover:border-zinc-600'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-base font-bold text-zinc-900 dark:text-zinc-50">
                          {deg.title}
                        </span>
                        <span className="text-xs font-semibold tabular-nums text-[#1E8A36] dark:text-[#4ADE80]">
                          18+ yrs
                        </span>
                      </div>
                      <p className="text-xs text-zinc-600 dark:text-zinc-300 mt-1 tabular-nums">
                        {deg.durationYears * activeTermSystem.termsPerYear} Terms ({activeTermSystem.title})
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="h-full min-h-[280px] rounded-xl overflow-hidden border border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-800">
                <ResilientImage
                  src={PATHWAY_IMAGES.degreeStudio}
                  alt="Adult distance university student working with textbooks and laptop in a bright sunlit study alcove"
                  fallbackTitle="AlleStudia Degree Studio"
                />
              </div>
            </div>
          </div>

          {/* Selected Degree Detail Strip */}
          <div className="bg-[#FAF9F7] dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl p-6 lg:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-5 space-y-2">
              <p className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 tabular-nums">
                {selectedDegree.durationYears * 60} Credits · {selectedDegree.durationYears * activeTermSystem.termsPerYear} Terms ({activeTermSystem.title}) · Ages 18+
              </p>
              <h3 className="text-2xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50">
                {selectedDegree.title}
              </h3>
              <p className="text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
                {selectedDegree.description}
              </p>
            </div>

            <div className="lg:col-span-4 space-y-2">
              <h4 className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
                Representative Major Studios
              </h4>
              <ul className="space-y-1.5 text-sm text-zinc-800 dark:text-zinc-200">
                {selectedDegree.sampleTracks.map((track) => (
                  <li key={track} className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-[#2DB84B] shrink-0" aria-hidden="true" />
                    <span>{track}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-3 flex flex-col items-start lg:items-end justify-center gap-3">
              <button
                type="button"
                onClick={() =>
                  onSelectTrackAndOpen({
                    programCategory: 'degree',
                    programId: selectedDegree.id,
                    gradeOrYear: 'Year 1',
                  })
                }
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#E8341A] hover:bg-[#C42812] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Start {selectedDegree.title}
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                All degree programs open after completing any education type.
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
