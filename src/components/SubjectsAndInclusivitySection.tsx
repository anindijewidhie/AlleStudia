import { useMemo, useState } from 'react';
import { ArrowRight, Check, Layers, Moon, Sun } from 'lucide-react';
import {
  CURRICULUM_FRAMEWORKS,
  INCLUSIVE_AUDIENCES,
  STUDY_METHODS,
} from '../data/programs';
import { SUBJECT_CATALOG } from '../data/subjects';
import { useStudy } from '../context/AuthAndStudyContext';

interface SubjectsAndInclusivitySectionProps {
  onOpenSubjectInWorkspace: (subjectId: string) => void;
}

const STAGE_FILTERS = [
  'All Stages',
  'Early Childhood',
  'Primary',
  'Middle',
  'Secondary / High',
  'Transition',
  'Degree 18+',
];

export function SubjectsAndInclusivitySection({
  onOpenSubjectInWorkspace,
}: SubjectsAndInclusivitySectionProps) {
  const { a11yPrefs, updateA11yPrefs, draftTrack, selectDraftTrack } = useStudy();
  const [stageFilter, setStageFilter] = useState<string>('All Stages');
  const [eraFilter, setEraFilter] = useState<'all' | 'existing' | 'historical'>('all');
  const [combinationMode, setCombinationMode] = useState<boolean>(
    () => draftTrack.curriculumScope.includes(' + ')
  );
  const [curriculumSearch, setCurriculumSearch] = useState<string>('');

  const filteredSubjects =
    stageFilter === 'All Stages'
      ? SUBJECT_CATALOG
      : SUBJECT_CATALOG.filter((s) => s.stages.includes(stageFilter));

  const existingCount = useMemo(
    () => CURRICULUM_FRAMEWORKS.filter((fw) => fw.era === 'existing').length,
    []
  );
  const historicalCount = useMemo(
    () => CURRICULUM_FRAMEWORKS.filter((fw) => fw.era === 'historical').length,
    []
  );

  const selectedCurriculumLabels = useMemo(() => {
    const parts = draftTrack.curriculumScope
      .split(' + ')
      .map((part) => part.trim())
      .filter(Boolean);
    return parts.length > 0 ? parts : [CURRICULUM_FRAMEWORKS[0].name];
  }, [draftTrack.curriculumScope]);

  const isFrameworkSelected = (fwName: string, fwShort: string) =>
    selectedCurriculumLabels.includes(fwName) ||
    selectedCurriculumLabels.includes(fwShort);

  const handleSelectCurriculum = (fwName: string, fwShort: string) => {
    if (!combinationMode) {
      selectDraftTrack({ curriculumScope: fwName });
      return;
    }

    const active = isFrameworkSelected(fwName, fwShort);
    let nextParts: string[];
    if (active) {
      nextParts = selectedCurriculumLabels.filter(
        (label) => label !== fwName && label !== fwShort
      );
      if (nextParts.length === 0) return; // keep at least 1 active
    } else {
      const candidate = [...selectedCurriculumLabels.map((label) => {
        const match = CURRICULUM_FRAMEWORKS.find(
          (f) => f.name === label || f.shortLabel === label
        );
        return match ? match.shortLabel : label;
      }), fwShort];
      const unique = Array.from(new Set(candidate)).slice(0, 6);
      const joined = unique.join(' + ');
      if (joined.length > 240) return;
      nextParts = unique;
    }
    selectDraftTrack({ curriculumScope: nextParts.join(' + ') });
  };

  const visibleCurricula = useMemo(() => {
    const q = curriculumSearch.trim().toLowerCase();
    return CURRICULUM_FRAMEWORKS.filter((fw) => {
      const eraOk = eraFilter === 'all' || fw.era === eraFilter;
      if (!eraOk) return false;
      if (!q) return true;
      return (
        fw.name.toLowerCase().includes(q) ||
        fw.shortLabel.toLowerCase().includes(q) ||
        fw.scope.toLowerCase().includes(q) ||
        fw.regionOrOrigin.toLowerCase().includes(q) ||
        fw.description.toLowerCase().includes(q)
      );
    });
  }, [eraFilter, curriculumSearch]);

  return (
    <>
      {/* Section 4: Subjects, Curricula & Pedagogical Methods */}
      <section
        id="subjects-inclusivity"
        className="py-16 lg:py-20 border-b border-zinc-200 dark:border-zinc-800 bg-[#FAF9F7] dark:bg-zinc-950"
      >
        <div className="max-w-[1280px] mx-auto px-6 space-y-12">
          <div className="space-y-3 max-w-2xl">
            <p className="text-xs font-semibold tracking-wide text-[#C42812] dark:text-[#F5C518]">
              04. Universal Subject & Method Library
            </p>
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50">
              All Subjects, Curricula & Study Methods
            </h2>
            <p className="text-base text-zinc-600 dark:text-zinc-300 leading-relaxed">
              Every core and elective discipline is written in clear sans-serif typography and
              adaptable across international curricula and teaching philosophies—so no learner is
              forced into a single rigid mold.
            </p>
          </div>

          {/* Curriculum & Method Selectors */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-7 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-6 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-50">
                    All Existing & Historical Curricula
                  </h3>
                  <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-0.5 tabular-nums">
                    {existingCount} existing + {historicalCount} historical frameworks · IB high
                    school includes both DP & CP.
                  </p>
                </div>

                {/* Single vs Combination Mode Toggle */}
                <button
                  type="button"
                  aria-pressed={combinationMode}
                  onClick={() => {
                    const next = !combinationMode;
                    setCombinationMode(next);
                    if (!next && selectedCurriculumLabels.length > 1) {
                      const first = selectedCurriculumLabels[0];
                      const matched = CURRICULUM_FRAMEWORKS.find(
                        (f) => f.shortLabel === first || f.name === first
                      );
                      selectDraftTrack({
                        curriculumScope: matched ? matched.name : first,
                      });
                    }
                  }}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    combinationMode
                      ? 'bg-[#2DB84B] text-white border-[#2DB84B]'
                      : 'bg-[#FAF9F7] dark:bg-zinc-800 text-zinc-800 dark:text-zinc-100 border-zinc-300 dark:border-zinc-700 hover:border-zinc-500'
                  }`}
                >
                  <Layers className="w-3.5 h-3.5" aria-hidden="true" />
                  {combinationMode ? 'Combination Mode: ON' : 'Enable Combination Mode'}
                </button>
              </div>

              {/* Active Combined Selection Summary */}
              <div className="p-3.5 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-[#FAF9F7] dark:bg-zinc-950 space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-[11px] font-bold text-zinc-600 dark:text-zinc-400">
                    {combinationMode
                      ? `Combined Pathway (${selectedCurriculumLabels.length} / 6 curricula selected)`
                      : 'Active Single Curriculum'}
                  </p>
                  {selectedCurriculumLabels.length > 1 && (
                    <button
                      type="button"
                      onClick={() => {
                        setCombinationMode(false);
                        selectDraftTrack({
                          curriculumScope: CURRICULUM_FRAMEWORKS[0].name,
                        });
                      }}
                      className="text-[11px] font-semibold text-[#C42812] dark:text-[#F87171] hover:underline cursor-pointer"
                    >
                      Reset to single
                    </button>
                  )}
                </div>
                <p className="text-xs font-bold text-zinc-900 dark:text-zinc-50 break-words">
                  {draftTrack.curriculumScope}
                </p>
              </div>

              {/* Era Filter & Search */}
              <div className="flex flex-col sm:flex-row gap-2.5">
                <div className="flex items-center gap-1 p-1 bg-[#FAF9F7] dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-lg shrink-0">
                  {(
                    [
                      { id: 'all', label: 'All' },
                      { id: 'existing', label: 'Existing' },
                      { id: 'historical', label: 'Historical' },
                    ] as const
                  ).map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setEraFilter(tab.id)}
                      className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                        eraFilter === tab.id
                          ? 'bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900'
                          : 'text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-white'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                <input
                  type="search"
                  value={curriculumSearch}
                  onChange={(e) => setCurriculumSearch(e.target.value)}
                  placeholder="Search IB DP, CP, Cambridge, Trivium, House of Wisdom..."
                  aria-label="Search existing and historical curricula"
                  className="flex-1 px-3 py-1.5 text-xs bg-[#FAF9F7] dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg text-zinc-900 dark:text-zinc-100 focus:border-[#E8341A] focus:outline-none"
                />
              </div>

              <div className="space-y-2 max-h-[430px] overflow-y-auto pr-1">
                {visibleCurricula.map((fw) => {
                  const selected = isFrameworkSelected(fw.name, fw.shortLabel);
                  return (
                    <button
                      key={fw.id}
                      type="button"
                      onClick={() => handleSelectCurriculum(fw.name, fw.shortLabel)}
                      aria-pressed={selected}
                      className={`w-full text-left p-3.5 rounded-lg border transition-colors cursor-pointer ${
                        selected
                          ? 'bg-[#FAF9F7] dark:bg-zinc-950 border-zinc-900 dark:border-zinc-100'
                          : 'bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 hover:border-zinc-400 dark:hover:border-zinc-600'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                            {fw.name}
                          </span>
                          {selected && (
                            <Check
                              className="w-4 h-4 text-[#2DB84B] shrink-0"
                              aria-hidden="true"
                            />
                          )}
                        </div>
                        <span className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                          {fw.era === 'historical' ? 'Historical' : 'Existing'} · {fw.regionOrOrigin}
                        </span>
                      </div>
                      <p className="text-[11px] font-semibold text-[#C42812] dark:text-[#F5C518] mt-1">
                        {fw.scope}
                      </p>
                      <p className="text-xs text-zinc-600 dark:text-zinc-300 mt-1">
                        {fw.description}
                      </p>
                      {fw.highSchoolPrograms && (
                        <p className="text-[11px] font-semibold text-[#1E8A36] dark:text-[#4ADE80] mt-1.5">
                          High School Programs: {fw.highSchoolPrograms.join(' & ')}
                        </p>
                      )}
                    </button>
                  );
                })}
                {visibleCurricula.length === 0 && (
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 py-4 text-center">
                    No curricula match your search filter.
                  </p>
                )}
              </div>
            </div>

            <div className="lg:col-span-5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-6 space-y-4">
              <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-50">
                Select Pedagogical Study Method
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {STUDY_METHODS.map((method) => {
                  const selected = draftTrack.studyMethod === method.name;
                  return (
                    <button
                      key={method.id}
                      type="button"
                      onClick={() => selectDraftTrack({ studyMethod: method.name })}
                      className={`text-left p-3.5 rounded-lg border transition-colors cursor-pointer flex flex-col justify-between gap-2 ${
                        selected
                          ? 'bg-[#FAF9F7] dark:bg-zinc-950 border-zinc-900 dark:border-zinc-100'
                          : 'bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 hover:border-zinc-400 dark:hover:border-zinc-600'
                      }`}
                    >
                      <div>
                        <p className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                          {method.name}
                        </p>
                        <p className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400 mt-0.5">
                          {method.origin}
                        </p>
                      </div>
                      <p className="text-xs text-zinc-600 dark:text-zinc-300 leading-snug">
                        {method.description}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Interactive Subject Catalog */}
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <h3 className="text-xl font-bold text-zinc-900 dark:text-zinc-50">
                Interactive Subject Studios
              </h3>
              <div className="flex flex-wrap items-center gap-1.5 p-1 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg">
                {STAGE_FILTERS.map((stage) => (
                  <button
                    key={stage}
                    type="button"
                    onClick={() => setStageFilter(stage)}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      stageFilter === stage
                        ? 'bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900'
                        : 'text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-white'
                    }`}
                  >
                    {stage}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {filteredSubjects.map((subject) => (
                <div
                  key={subject.id}
                  className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-6 flex flex-col justify-between gap-5"
                >
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400 font-medium">
                      <span>{subject.domain}</span>
                      <span aria-hidden="true">·</span>
                      <span>{subject.ageFloor}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{subject.lessons.length} Interactive Labs</span>
                    </div>
                    <h4 className="text-lg font-bold text-zinc-900 dark:text-zinc-50">
                      {subject.name}
                    </h4>
                    <p className="text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
                      {subject.overview}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between gap-4">
                    <span className="text-xs text-zinc-500 dark:text-zinc-400 truncate">
                      Active Method: {draftTrack.studyMethod}
                    </span>
                    <button
                      type="button"
                      onClick={() => onOpenSubjectInWorkspace(subject.id)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-zinc-900 dark:bg-[#E8341A] hover:bg-[#E8341A] dark:hover:bg-[#C42812] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Study Module
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Section 5: Inclusive Design, Dark Mode & Live Accessibility Controls */}
      <section
        id="inclusive-support"
        className="py-16 lg:py-20 border-b border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900"
      >
        <div className="max-w-[1280px] mx-auto px-6 space-y-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-6 space-y-3">
              <p className="text-xs font-semibold tracking-wide text-[#1E8A36] dark:text-[#4ADE80]">
                05. Designed for Every Student Left Out of Standard Systems
              </p>
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50">
                Built for Dignity, Access, and Unconditional Continuity
              </h2>
              <p className="text-base text-zinc-600 dark:text-zinc-300 leading-relaxed max-w-[65ch]">
                Standard schools, tuition centers, and universities exclude millions of capable
                learners through rigid attendance, physical barriers, discrimination, or sudden
                relocation. AlleStudia puts full educational access directly in the student’s hands.
              </p>
            </div>

            {/* Live Dark Mode & Accessibility Controls */}
            <div className="lg:col-span-6 bg-[#FAF9F7] dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl p-6 space-y-4">
              <div>
                <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-50">
                  Dark Mode & Live Accessibility Controls
                </h3>
                <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-0.5">
                  Applies across every screen immediately and syncs with your student account.
                </p>
              </div>

              <div className="space-y-3.5">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-xs font-semibold text-zinc-700 dark:text-zinc-200">
                    Appearance Theme
                  </span>
                  <div className="flex items-center gap-1 p-1 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-lg">
                    <button
                      type="button"
                      onClick={() => void updateA11yPrefs({ themeMode: 'light' })}
                      className={`inline-flex items-center gap-1.5 px-3 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                        a11yPrefs.themeMode === 'light'
                          ? 'bg-zinc-900 text-white'
                          : 'text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-white'
                      }`}
                    >
                      <Sun className="w-3.5 h-3.5" aria-hidden="true" />
                      Light
                    </button>
                    <button
                      type="button"
                      onClick={() => void updateA11yPrefs({ themeMode: 'dark' })}
                      className={`inline-flex items-center gap-1.5 px-3 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                        a11yPrefs.themeMode === 'dark'
                          ? 'bg-[#F5C518] text-zinc-950'
                          : 'text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-white'
                      }`}
                    >
                      <Moon className="w-3.5 h-3.5" aria-hidden="true" />
                      Dark
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3">
                  <span className="text-xs font-semibold text-zinc-700 dark:text-zinc-200">
                    Sans-Serif Scale
                  </span>
                  <div className="flex items-center gap-1 p-1 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-lg">
                    {(['standard', 'large', 'xlarge'] as const).map((scale) => (
                      <button
                        key={scale}
                        type="button"
                        onClick={() => void updateA11yPrefs({ fontScale: scale })}
                        className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                          a11yPrefs.fontScale === scale
                            ? 'bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900'
                            : 'text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-white'
                        }`}
                      >
                        {scale === 'standard' ? '100%' : scale === 'large' ? '112%' : '125%'}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3">
                  <span className="text-xs font-semibold text-zinc-700 dark:text-zinc-200">
                    Line Spacing
                  </span>
                  <div className="flex items-center gap-1 p-1 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-lg">
                    {(['normal', 'relaxed'] as const).map((spacing) => (
                      <button
                        key={spacing}
                        type="button"
                        onClick={() => void updateA11yPrefs({ lineSpacing: spacing })}
                        className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                          a11yPrefs.lineSpacing === spacing
                            ? 'bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900'
                            : 'text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-white'
                        }`}
                      >
                        {spacing === 'normal' ? 'Standard' : 'Relaxed'}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3">
                  <span className="text-xs font-semibold text-zinc-700 dark:text-zinc-200">
                    Pacing Mode
                  </span>
                  <select
                    aria-label="Pacing Mode"
                    value={a11yPrefs.pacingMode}
                    onChange={(e) =>
                      void updateA11yPrefs({
                        pacingMode: e.target.value as 'self-paced' | 'structured' | 'flexible-medical',
                      })
                    }
                    className="px-2.5 py-1.5 text-xs font-semibold bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-lg text-zinc-800 dark:text-zinc-100 cursor-pointer"
                  >
                    <option value="self-paced">Self-Paced Asynchronous</option>
                    <option value="flexible-medical">Flexible Medical / Recovery</option>
                    <option value="structured">Structured Weekly Target</option>
                  </select>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <label className="inline-flex items-center gap-2 text-xs font-semibold text-zinc-800 dark:text-zinc-200 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={a11yPrefs.dyslexiaFriendly}
                      onChange={(e) =>
                        void updateA11yPrefs({ dyslexiaFriendly: e.target.checked })
                      }
                      className="w-4 h-4 accent-[#E8341A] rounded cursor-pointer"
                    />
                    Dyslexia-Friendly Spacing
                  </label>
                  <label className="inline-flex items-center gap-2 text-xs font-semibold text-zinc-800 dark:text-zinc-200 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={a11yPrefs.focusHighlights}
                      onChange={(e) =>
                        void updateA11yPrefs({ focusHighlights: e.target.checked })
                      }
                      className="w-4 h-4 accent-[#E8341A] rounded cursor-pointer"
                    />
                    Strong Keyboard Focus Rings
                  </label>
                  <label className="inline-flex items-center gap-2 text-xs font-semibold text-zinc-800 dark:text-zinc-200 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={a11yPrefs.highContrast}
                      onChange={(e) => void updateA11yPrefs({ highContrast: e.target.checked })}
                      className="w-4 h-4 accent-[#E8341A] rounded cursor-pointer"
                    />
                    High Contrast Borders
                  </label>
                  <label className="inline-flex items-center gap-2 text-xs font-semibold text-zinc-800 dark:text-zinc-200 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={a11yPrefs.reducedMotion}
                      onChange={(e) => void updateA11yPrefs({ reducedMotion: e.target.checked })}
                      className="w-4 h-4 accent-[#E8341A] rounded cursor-pointer"
                    />
                    Reduced Motion
                  </label>
                </div>
              </div>
            </div>
          </div>

          {/* 6 Inclusive Student Profiles */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {INCLUSIVE_AUDIENCES.map((aud) => (
              <div
                key={aud.id}
                className="bg-[#FAF9F7] dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl p-6 space-y-3"
              >
                <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-50">
                  {aud.title}
                </h3>
                <p className="text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
                  {aud.supportSummary}
                </p>
                <ul className="pt-2 border-t border-zinc-200 dark:border-zinc-800 space-y-1.5 text-xs text-zinc-700 dark:text-zinc-300">
                  {aud.accommodations.map((acc) => (
                    <li key={acc} className="flex items-start gap-2">
                      <Check className="w-3.5 h-3.5 text-[#2DB84B] shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{acc}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
