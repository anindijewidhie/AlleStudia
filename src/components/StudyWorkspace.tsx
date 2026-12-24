import { FormEvent, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Layers,
  LogIn,
  LogOut,
  Moon,
  Plus,
  Save,
  Sun,
  Trash2,
  XCircle,
} from 'lucide-react';
import {
  ACADEMIC_TERM_SYSTEMS,
  CURRICULUM_FRAMEWORKS,
  DEGREE_PROGRAMS,
  EDUCATION_TYPES,
  LEARNING_STYLES,
  STUDY_METHODS,
  TRANSITION_PROGRAMS,
} from '../data/programs';
import { SUBJECT_CATALOG } from '../data/subjects';
import { useStudy } from '../context/AuthAndStudyContext';
import { LearningStyleName, ProgramCategory, TermSystemId } from '../types/allestudia';
import { InteractiveLab } from './InteractiveLab';

interface StudyWorkspaceProps {
  initialSubjectId?: string;
  onOpenOverviewSection?: (sectionId: string) => void;
}

export function StudyWorkspace({
  initialSubjectId,
  onOpenOverviewSection,
}: StudyWorkspaceProps) {
  const {
    user,
    authError,
    signInWithGoogle,
    signOut,
    a11yPrefs,
    updateA11yPrefs,
    activeEnrollment,
    draftTrack,
    selectDraftTrack,
    saveEnrollment,
    completeActiveEnrollment,
    lessonProgress,
    recordLessonCompletion,
    studyNotes,
    addStudyNote,
    deleteStudyNote,
    preferredLearningStyle,
    setPreferredLearningStyle,
    learningMaterials,
    workspaceNotice,
    clearWorkspaceNotice,
  } = useStudy();

  const [selectedSubjectId, setSelectedSubjectId] = useState<string>(
    initialSubjectId || SUBJECT_CATALOG[0].id
  );
  const [selectedLessonId, setSelectedLessonId] = useState<string>(
    (SUBJECT_CATALOG.find((s) => s.id === (initialSubjectId || SUBJECT_CATALOG[0].id)) ||
      SUBJECT_CATALOG[0]
    ).lessons[0].id
  );

  // Quiz state
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [quizChecked, setQuizChecked] = useState<boolean>(false);

  // Study note form state
  const [noteTitle, setNoteTitle] = useState('');
  const [noteBlock, setNoteBlock] = useState('Self-Paced Study Block');
  const [noteContent, setNoteContent] = useState('');
  const [savingTrack, setSavingTrack] = useState(false);
  const [comboDrawerOpen, setComboDrawerOpen] = useState(false);

  const selectedCurriculumParts = useMemo(() => {
    return draftTrack.curriculumScope
      .split(' + ')
      .map((p) => p.trim())
      .filter(Boolean);
  }, [draftTrack.curriculumScope]);

  const toggleWorkspaceCurriculum = (shortLabel: string, fullName: string) => {
    const exists = selectedCurriculumParts.some(
      (p) => p === shortLabel || p === fullName
    );
    if (exists) {
      const next = selectedCurriculumParts.filter(
        (p) => p !== shortLabel && p !== fullName
      );
      if (next.length === 0) return;
      selectDraftTrack({ curriculumScope: next.join(' + ') });
      return;
    }
    const normalized = selectedCurriculumParts.map((p) => {
      const match = CURRICULUM_FRAMEWORKS.find(
        (f) => f.name === p || f.shortLabel === p
      );
      return match ? match.shortLabel : p;
    });
    const next = Array.from(new Set([...normalized, shortLabel])).slice(0, 6);
    const joined = next.join(' + ');
    if (joined.length <= 240) {
      selectDraftTrack({ curriculumScope: joined });
    }
  };

  const selectedSubject =
    SUBJECT_CATALOG.find((s) => s.id === selectedSubjectId) || SUBJECT_CATALOG[0];
  const selectedLesson =
    selectedSubject.lessons.find((l) => l.id === selectedLessonId) ||
    selectedSubject.lessons[0];

  const availableProgramsForCategory = useMemo(() => {
    if (draftTrack.programCategory === 'education_type') {
      return EDUCATION_TYPES.map((e) => ({
        id: e.id,
        label: e.name,
        grades: e.stages.flatMap((s) => s.grades),
      }));
    }
    if (draftTrack.programCategory === 'transition') {
      return TRANSITION_PROGRAMS.map((t) => ({
        id: t.id,
        label: t.title,
        grades: ['Transition Year 1', 'Transition Year 2'],
      }));
    }
    return DEGREE_PROGRAMS.map((d) => ({
      id: d.id,
      label: d.title,
      grades: Array.from({ length: d.durationYears }, (_, idx) => `Year ${idx + 1}`),
    }));
  }, [draftTrack.programCategory]);

  const currentProgramObj =
    availableProgramsForCategory.find((p) => p.id === draftTrack.programId) ||
    availableProgramsForCategory[0];

  const activeTermSystem =
    ACADEMIC_TERM_SYSTEMS.find((t) => t.id === draftTrack.termSystem) ||
    ACADEMIC_TERM_SYSTEMS[1];

  const totalLessonsCount = SUBJECT_CATALOG.reduce(
    (sum, subj) => sum + subj.lessons.length,
    0
  );
  const completedLessonsCount = Object.values(lessonProgress).filter(
    (p) => p.completed
  ).length;

  const handleQuizSubmit = async () => {
    setQuizChecked(true);
    const totalQ = selectedLesson.quiz.length;
    const correctCount = selectedLesson.quiz.reduce(
      (acc, q) => (quizAnswers[q.id] === q.correctIndex ? acc + 1 : acc),
      0
    );
    const score = Math.round((correctCount / totalQ) * 100);
    await recordLessonCompletion({
      programId: draftTrack.programId,
      subjectId: selectedSubject.id,
      lessonId: selectedLesson.id,
      completed: score >= 50,
      masteryScore: score,
    });
  };

  const handleNoteSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!noteTitle.trim() || !noteContent.trim()) return;
    await addStudyNote({
      subjectId: selectedSubject.id,
      title: noteTitle,
      content: noteContent,
      studyBlockLabel: noteBlock || 'Flexible Block',
    });
    setNoteTitle('');
    setNoteContent('');
  };

  const handleSaveTrack = async () => {
    setSavingTrack(true);
    try {
      await saveEnrollment();
    } finally {
      setSavingTrack(false);
    }
  };

  const currentLessonRecord = lessonProgress[selectedLesson.id];
  const isDark = a11yPrefs.themeMode === 'dark';

  return (
    <section className="py-10 bg-[#FAF9F7] dark:bg-zinc-950 min-h-[calc(100vh-64px)]">
      <div className="max-w-[1280px] mx-auto px-6 space-y-6">
        {/* Account, Dark Mode & Quick Accessibility Bar */}
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400 font-medium">
              <span>AlleStudia Distance Study Desk</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums font-semibold text-zinc-900 dark:text-zinc-100">
                {completedLessonsCount} / {totalLessonsCount} Modules Completed
              </span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums font-semibold text-zinc-700 dark:text-zinc-200">
                {activeTermSystem.title}
              </span>
              {activeEnrollment && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#1E8A36] dark:text-[#4ADE80] font-semibold">
                    Saved Enrollment: {activeEnrollment.programId} ({activeEnrollment.gradeOrYear})
                  </span>
                </>
              )}
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50">
              {user ? `Welcome, ${user.displayName || 'Student'}` : 'Interactive Study Workspace'}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() =>
                void updateA11yPrefs({ themeMode: isDark ? 'light' : 'dark' })
              }
              aria-pressed={isDark}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-zinc-800 dark:text-zinc-100 bg-[#FAF9F7] dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-700 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-700 transition-colors cursor-pointer"
            >
              {isDark ? (
                <>
                  <Sun className="w-3.5 h-3.5 text-[#F5C518]" aria-hidden="true" />
                  Light Mode
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5" aria-hidden="true" />
                  Dark Mode
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() =>
                void updateA11yPrefs({ dyslexiaFriendly: !a11yPrefs.dyslexiaFriendly })
              }
              aria-pressed={a11yPrefs.dyslexiaFriendly}
              className={`px-3 py-2 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
                a11yPrefs.dyslexiaFriendly
                  ? 'bg-[#2DB84B] text-white border-[#2DB84B]'
                  : 'bg-[#FAF9F7] dark:bg-zinc-800 text-zinc-800 dark:text-zinc-100 border-zinc-300 dark:border-zinc-700'
              }`}
            >
              {a11yPrefs.dyslexiaFriendly ? '✓ Dyslexia Spacing' : 'Dyslexia Spacing'}
            </button>

            <button
              type="button"
              onClick={() =>
                void updateA11yPrefs({
                  fontScale:
                    a11yPrefs.fontScale === 'standard'
                      ? 'large'
                      : a11yPrefs.fontScale === 'large'
                      ? 'xlarge'
                      : 'standard',
                })
              }
              className="px-3 py-2 text-xs font-semibold text-zinc-800 dark:text-zinc-100 bg-[#FAF9F7] dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-700 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-700 transition-colors tabular-nums cursor-pointer"
            >
              Text:{' '}
              {a11yPrefs.fontScale === 'standard'
                ? '100%'
                : a11yPrefs.fontScale === 'large'
                ? '112%'
                : '125%'}
            </button>

            {user ? (
              <button
                type="button"
                onClick={() => void signOut()}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-zinc-800 dark:text-zinc-100 bg-[#FAF9F7] dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-700 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-700 transition-colors cursor-pointer"
              >
                <LogOut className="w-4 h-4" aria-hidden="true" />
                Sign Out
              </button>
            ) : (
              <button
                type="button"
                onClick={() => void signInWithGoogle()}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-zinc-900 dark:bg-[#E8341A] hover:bg-[#E8341A] dark:hover:bg-[#C42812] rounded-lg transition-colors cursor-pointer"
              >
                <LogIn className="w-4 h-4" aria-hidden="true" />
                Sign In with Google to Save Progress
              </button>
            )}
          </div>
        </div>

        {(workspaceNotice || authError) && (
          <div className="bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 rounded-xl px-5 py-3.5 flex items-center justify-between gap-4 text-sm">
            <p
              className={
                authError
                  ? 'text-[#C42812] dark:text-[#F87171] font-medium'
                  : 'text-zinc-800 dark:text-zinc-100 font-medium'
              }
            >
              {authError || workspaceNotice}
            </p>
            <button
              type="button"
              onClick={clearWorkspaceNotice}
              className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Active Pathway & Term Configuration Bar */}
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-sm font-bold text-zinc-900 dark:text-zinc-50">
              Active Pathway, Grade, Term Rhythm, Curriculum & Study Method
            </h2>
            <div className="flex flex-wrap items-center gap-2">
              {activeEnrollment && (
                <button
                  type="button"
                  onClick={() => void completeActiveEnrollment()}
                  className="px-3 py-1.5 text-xs font-semibold text-zinc-700 dark:text-zinc-200 bg-[#FAF9F7] dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-700 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-700 transition-colors cursor-pointer"
                >
                  Mark Current Track Finished
                </button>
              )}
              <button
                type="button"
                disabled={savingTrack}
                onClick={() => void handleSaveTrack()}
                className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold text-white bg-[#2DB84B] hover:bg-[#1E8A36] disabled:opacity-60 rounded-lg transition-colors cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" aria-hidden="true" />
                {savingTrack ? 'Saving...' : user ? 'Save Track to Account' : 'Apply Track'}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
            <div>
              <label htmlFor="ws-category" className="block text-[11px] font-semibold text-zinc-500 dark:text-zinc-400 mb-1">
                Pathway Category
              </label>
              <select
                id="ws-category"
                value={draftTrack.programCategory}
                onChange={(e) => {
                  const cat = e.target.value as ProgramCategory;
                  const firstProgram =
                    cat === 'education_type'
                      ? EDUCATION_TYPES[0].id
                      : cat === 'transition'
                      ? TRANSITION_PROGRAMS[0].id
                      : DEGREE_PROGRAMS[0].id;
                  const firstGrade =
                    cat === 'education_type'
                      ? EDUCATION_TYPES[0].stages[0].grades[0]
                      : cat === 'transition'
                      ? 'Transition Year 1'
                      : 'Year 1';
                  selectDraftTrack({
                    programCategory: cat,
                    programId: firstProgram,
                    gradeOrYear: firstGrade,
                  });
                }}
                className="w-full px-3 py-2 text-xs font-semibold bg-[#FAF9F7] dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg text-zinc-900 dark:text-zinc-100"
              >
                <option value="education_type">Education Type (Ages 3–17)</option>
                <option value="transition">Transition Program (2-Year)</option>
                <option value="degree">Degree Program (Ages 18+)</option>
              </select>
            </div>

            <div>
              <label htmlFor="ws-program" className="block text-[11px] font-semibold text-zinc-500 dark:text-zinc-400 mb-1">
                Program Structure
              </label>
              <select
                id="ws-program"
                value={currentProgramObj.id}
                onChange={(e) => {
                  const found = availableProgramsForCategory.find(
                    (p) => p.id === e.target.value
                  );
                  if (found) {
                    selectDraftTrack({
                      programId: found.id,
                      gradeOrYear: found.grades[0],
                    });
                  }
                }}
                className="w-full px-3 py-2 text-xs font-semibold bg-[#FAF9F7] dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg text-zinc-900 dark:text-zinc-100"
              >
                {availableProgramsForCategory.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="ws-grade" className="block text-[11px] font-semibold text-zinc-500 dark:text-zinc-400 mb-1">
                Grade / Year
              </label>
              <select
                id="ws-grade"
                value={
                  currentProgramObj.grades.includes(draftTrack.gradeOrYear)
                    ? draftTrack.gradeOrYear
                    : currentProgramObj.grades[0]
                }
                onChange={(e) => selectDraftTrack({ gradeOrYear: e.target.value })}
                className="w-full px-3 py-2 text-xs font-semibold bg-[#FAF9F7] dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg text-zinc-900 dark:text-zinc-100"
              >
                {currentProgramObj.grades.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="ws-terms" className="block text-[11px] font-semibold text-zinc-500 dark:text-zinc-400 mb-1">
                Academic Year Terms
              </label>
              <select
                id="ws-terms"
                value={draftTrack.termSystem}
                onChange={(e) =>
                  selectDraftTrack({ termSystem: e.target.value as TermSystemId })
                }
                className="w-full px-3 py-2 text-xs font-semibold bg-[#FAF9F7] dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg text-zinc-900 dark:text-zinc-100"
              >
                {ACADEMIC_TERM_SYSTEMS.map((ts) => (
                  <option key={ts.id} value={ts.id}>
                    {ts.title}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="ws-curriculum" className="block text-[11px] font-semibold text-zinc-500 dark:text-zinc-400 mb-1">
                Curriculum
              </label>
              <select
                id="ws-curriculum"
                value={
                  selectedCurriculumParts.length > 1
                    ? '__combined__'
                    : draftTrack.curriculumScope
                }
                onChange={(e) => {
                  if (e.target.value === '__combined__') {
                    setComboDrawerOpen(true);
                  } else {
                    selectDraftTrack({ curriculumScope: e.target.value });
                  }
                }}
                className="w-full px-3 py-2 text-xs font-semibold bg-[#FAF9F7] dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg text-zinc-900 dark:text-zinc-100"
              >
                {selectedCurriculumParts.length > 1 && (
                  <option value="__combined__">
                    Combined ({selectedCurriculumParts.length} curricula)
                  </option>
                )}
                <optgroup label="Existing Curricula">
                  {CURRICULUM_FRAMEWORKS.filter((fw) => fw.era === 'existing').map((fw) => (
                    <option key={fw.id} value={fw.name}>
                      {fw.name}
                    </option>
                  ))}
                </optgroup>
                <optgroup label="Historical Curricula">
                  {CURRICULUM_FRAMEWORKS.filter((fw) => fw.era === 'historical').map((fw) => (
                    <option key={fw.id} value={fw.name}>
                      {fw.name}
                    </option>
                  ))}
                </optgroup>
              </select>
            </div>

            <div>
              <label htmlFor="ws-method" className="block text-[11px] font-semibold text-zinc-500 dark:text-zinc-400 mb-1">
                Study Method
              </label>
              <select
                id="ws-method"
                value={draftTrack.studyMethod}
                onChange={(e) => selectDraftTrack({ studyMethod: e.target.value })}
                className="w-full px-3 py-2 text-xs font-semibold bg-[#FAF9F7] dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg text-zinc-900 dark:text-zinc-100"
              >
                {STUDY_METHODS.map((m) => (
                  <option key={m.id} value={m.name}>
                    {m.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-zinc-100 dark:border-zinc-800">
            <div className="flex flex-wrap items-center gap-2">
              <label
                htmlFor="ws-learning-style"
                className="text-[11px] font-semibold text-zinc-500 dark:text-zinc-400"
              >
                Preferred Learning Style
              </label>
              <select
                id="ws-learning-style"
                value={preferredLearningStyle}
                onChange={(e) =>
                  setPreferredLearningStyle(e.target.value as LearningStyleName)
                }
                className="px-3 py-1.5 text-xs font-semibold bg-[#FAF9F7] dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg text-zinc-900 dark:text-zinc-100"
              >
                {LEARNING_STYLES.map((style) => (
                  <option key={style.id} value={style.id}>
                    {style.id}
                  </option>
                ))}
              </select>
              <span className="text-[11px] text-zinc-500 dark:text-zinc-400">
                Open 24/7 year-round
              </span>
              <button
                type="button"
                aria-expanded={comboDrawerOpen}
                onClick={() => setComboDrawerOpen((prev) => !prev)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border border-zinc-300 dark:border-zinc-700 bg-[#FAF9F7] dark:bg-zinc-800 text-zinc-800 dark:text-zinc-100 hover:border-[#2DB84B] transition-colors cursor-pointer"
              >
                <Layers className="w-3.5 h-3.5 text-[#2DB84B]" aria-hidden="true" />
                {comboDrawerOpen ? 'Hide Combination Mode' : `Combine Curricula (${selectedCurriculumParts.length})`}
              </button>
            </div>
            {onOpenOverviewSection && (
              <div className="flex flex-wrap items-center gap-3 text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => onOpenOverviewSection('learning-materials')}
                  className="text-[#E8341A] dark:text-[#F5C518] hover:underline cursor-pointer"
                >
                  Open Materials & AI Studio
                </button>
                <span className="text-zinc-300 dark:text-zinc-700" aria-hidden="true">
                  ·
                </span>
                <button
                  type="button"
                  onClick={() => onOpenOverviewSection('provider-program')}
                  className="text-[#1E8A36] dark:text-[#4ADE80] hover:underline cursor-pointer"
                >
                  Provider Hub (USD 2,000–2,500+/mo)
                </button>
              </div>
            )}
          </div>

          {comboDrawerOpen && (
            <div className="p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-[#FAF9F7] dark:bg-zinc-950 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-bold text-zinc-900 dark:text-zinc-50">
                  Curriculum Combination Mode (select 1–6 existing or historical curricula)
                </p>
                <span className="text-[11px] text-zinc-500 dark:text-zinc-400">
                  IB high school consists of DP & CP
                </span>
              </div>
              <p className="text-xs font-medium text-zinc-700 dark:text-zinc-300 break-words">
                Active combination: <strong className="text-zinc-900 dark:text-zinc-100">{draftTrack.curriculumScope}</strong>
              </p>
              <div className="space-y-2.5">
                <p className="text-[11px] font-semibold text-zinc-500 dark:text-zinc-400">
                  Existing Curricula
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {CURRICULUM_FRAMEWORKS.filter((f) => f.era === 'existing').map((fw) => {
                    const active = selectedCurriculumParts.some(
                      (p) => p === fw.shortLabel || p === fw.name
                    );
                    return (
                      <button
                        key={fw.id}
                        type="button"
                        onClick={() => toggleWorkspaceCurriculum(fw.shortLabel, fw.name)}
                        aria-pressed={active}
                        className={`px-2.5 py-1 text-[11px] font-semibold rounded-md border transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#2DB84B] text-white border-[#2DB84B]'
                            : 'bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 border-zinc-200 dark:border-zinc-700 hover:border-zinc-400'
                        }`}
                      >
                        {fw.shortLabel}
                      </button>
                    );
                  })}
                </div>
                <p className="text-[11px] font-semibold text-zinc-500 dark:text-zinc-400 pt-1">
                  Historical Curricula
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {CURRICULUM_FRAMEWORKS.filter((f) => f.era === 'historical').map((fw) => {
                    const active = selectedCurriculumParts.some(
                      (p) => p === fw.shortLabel || p === fw.name
                    );
                    return (
                      <button
                        key={fw.id}
                        type="button"
                        onClick={() => toggleWorkspaceCurriculum(fw.shortLabel, fw.name)}
                        aria-pressed={active}
                        className={`px-2.5 py-1 text-[11px] font-semibold rounded-md border transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#F5C518] text-zinc-950 border-[#F5C518]'
                            : 'bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 border-zinc-200 dark:border-zinc-700 hover:border-zinc-400'
                        }`}
                      >
                        {fw.shortLabel}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Two-Zone Study Stage */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Sidebar: Subjects & Modules */}
          <aside className="lg:col-span-4 space-y-4">
            <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-5 space-y-4">
              <h2 className="text-sm font-bold text-zinc-900 dark:text-zinc-50">
                Subjects & Study Modules
              </h2>
              <div className="space-y-4">
                {SUBJECT_CATALOG.map((subject) => (
                  <div key={subject.id} className="space-y-1.5">
                    <p className="text-xs font-bold text-zinc-500 dark:text-zinc-400">
                      {subject.name}
                    </p>
                    <div className="space-y-1">
                      {subject.lessons.map((lesson) => {
                        const isSelected = lesson.id === selectedLesson.id;
                        const prog = lessonProgress[lesson.id];
                        return (
                          <button
                            key={lesson.id}
                            type="button"
                            onClick={() => {
                              setSelectedSubjectId(subject.id);
                              setSelectedLessonId(lesson.id);
                              setQuizAnswers({});
                              setQuizChecked(false);
                            }}
                            className={`w-full text-left p-3 rounded-lg border transition-colors cursor-pointer ${
                              isSelected
                                ? 'bg-[#FAF9F7] dark:bg-zinc-950 border-zinc-900 dark:border-zinc-100'
                                : 'bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 hover:border-zinc-400 dark:hover:border-zinc-600'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-bold text-zinc-900 dark:text-zinc-100">
                                {lesson.title}
                              </span>
                              {prog?.completed && (
                                <CheckCircle2
                                  className="w-4 h-4 text-[#2DB84B] shrink-0"
                                  aria-label="Completed"
                                />
                              )}
                            </div>
                            <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-1 tabular-nums">
                              {lesson.durationMinutes} min ·{' '}
                              {prog ? `Mastery ${prog.masteryScore}%` : 'Ready to study'}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Study Notes & Schedule Blocks */}
            <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-5 space-y-4">
              <div>
                <h2 className="text-sm font-bold text-zinc-900 dark:text-zinc-50">
                  Personal Study Notebook
                </h2>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                  Log notes and flexible study blocks around work, travel, or medical rest.
                </p>
              </div>

              <form onSubmit={handleNoteSubmit} className="space-y-2.5">
                <input
                  type="text"
                  required
                  maxLength={140}
                  value={noteTitle}
                  onChange={(e) => setNoteTitle(e.target.value)}
                  placeholder="Note title (e.g., Ratio practice)"
                  className="w-full px-3 py-2 text-xs bg-[#FAF9F7] dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg text-zinc-900 dark:text-zinc-100 focus:border-[#E8341A] focus:outline-none"
                />
                <input
                  type="text"
                  maxLength={80}
                  value={noteBlock}
                  onChange={(e) => setNoteBlock(e.target.value)}
                  placeholder="Study block (e.g., Term 1 · Evening 30m)"
                  className="w-full px-3 py-2 text-xs bg-[#FAF9F7] dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg text-zinc-900 dark:text-zinc-100 focus:border-[#E8341A] focus:outline-none"
                />
                <textarea
                  required
                  maxLength={4000}
                  rows={3}
                  value={noteContent}
                  onChange={(e) => setNoteContent(e.target.value)}
                  placeholder="Write your summary, question, or reflection..."
                  className="w-full px-3 py-2 text-xs bg-[#FAF9F7] dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg text-zinc-900 dark:text-zinc-100 focus:border-[#E8341A] focus:outline-none"
                />
                <button
                  type="submit"
                  className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-zinc-900 dark:bg-[#E8341A] hover:bg-[#E8341A] dark:hover:bg-[#C42812] rounded-lg transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                  Save Note
                </button>
              </form>

              <div className="space-y-2 max-h-64 overflow-y-auto pt-2 border-t border-zinc-100 dark:border-zinc-800">
                {studyNotes.length === 0 ? (
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">
                    No saved notes yet. Record your first reflection above.
                  </p>
                ) : (
                  studyNotes.map((note) => (
                    <div
                      key={note.id}
                      className="p-3 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-[#FAF9F7] dark:bg-zinc-950 space-y-1"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-xs font-bold text-zinc-900 dark:text-zinc-100">
                          {note.title}
                        </p>
                        <button
                          type="button"
                          aria-label={`Delete note ${note.title}`}
                          onClick={() => void deleteStudyNote(note.id)}
                          className="text-zinc-400 hover:text-[#C42812] dark:hover:text-[#F87171] cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                        {note.studyBlockLabel}
                      </p>
                      <p className="text-xs text-zinc-700 dark:text-zinc-300 leading-relaxed">
                        {note.content}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>
          </aside>

          {/* Main Study Content & Interactive Lab */}
          <div className="lg:col-span-8 space-y-6">
            <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-6 lg:p-8 space-y-6">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-zinc-500 dark:text-zinc-400">
                  <span>{selectedSubject.name}</span>
                  <span aria-hidden="true">·</span>
                  <span>{selectedLesson.stageScope}</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{selectedLesson.durationMinutes} min</span>
                  {currentLessonRecord && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="text-[#1E8A36] dark:text-[#4ADE80] font-semibold tabular-nums">
                        Recorded Mastery: {currentLessonRecord.masteryScore}%
                      </span>
                    </>
                  )}
                </div>
                <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50">
                  {selectedLesson.title}
                </h2>
                <p className="text-sm sm:text-base text-zinc-700 dark:text-zinc-300 leading-relaxed">
                  {selectedLesson.conceptSummary}
                </p>
              </div>

              {/* Method Adaptation Guidance */}
              <div className="bg-[#FAF9F7] dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-lg p-4 space-y-1">
                <p className="text-xs font-bold text-zinc-900 dark:text-zinc-100">
                  Method Guide · {draftTrack.studyMethod} · {activeTermSystem.title} ·{' '}
                  {preferredLearningStyle} Learner
                </p>
                <p className="text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed">
                  {selectedLesson.methodAdaptations[draftTrack.studyMethod] ||
                    Object.values(selectedLesson.methodAdaptations)[0]}
                </p>
              </div>

              {/* Matching Community / Provider Materials */}
              {(() => {
                const matched = learningMaterials
                  .filter(
                    (m) =>
                      m.subjectId === selectedSubject.id ||
                      m.learningStyles.includes(preferredLearningStyle)
                  )
                  .slice(0, 3);
                if (matched.length === 0) return null;
                return (
                  <div className="bg-[#FAF9F7] dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-lg p-4 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-bold text-zinc-900 dark:text-zinc-100">
                        Provider-Created Materials Matching {preferredLearningStyle}
                      </p>
                      {onOpenOverviewSection && (
                        <button
                          type="button"
                          onClick={() => onOpenOverviewSection('learning-materials')}
                          className="text-[11px] font-semibold text-[#E8341A] dark:text-[#F5C518] hover:underline cursor-pointer"
                        >
                          Browse all
                        </button>
                      )}
                    </div>
                    <div className="space-y-1.5">
                      {matched.map((mat) => (
                        <div
                          key={mat.id}
                          className="text-xs text-zinc-700 dark:text-zinc-300 flex flex-wrap items-center justify-between gap-2"
                        >
                          <span className="font-semibold text-zinc-900 dark:text-zinc-100">
                            {mat.title}
                          </span>
                          <span className="text-[11px] text-zinc-500 dark:text-zinc-400">
                            {mat.authorName} · {mat.durationMinutes} min
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })()}

              {/* Learning Objectives */}
              <div className="space-y-2">
                <h3 className="text-xs font-bold text-zinc-500 dark:text-zinc-400">
                  Learning Objectives
                </h3>
                <ul className="space-y-1.5 text-sm text-zinc-700 dark:text-zinc-300">
                  {selectedLesson.objectives.map((obj) => (
                    <li key={obj} className="flex items-start gap-2">
                      <span className="text-[#2DB84B] font-bold" aria-hidden="true">
                        —
                      </span>
                      <span>{obj}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Interactive Simulation Stage */}
              <InteractiveLab
                labType={selectedLesson.interactiveLab}
                prompt={selectedLesson.labPrompt}
              />

              {/* Self-Check Mastery Assessment */}
              <div className="pt-4 border-t border-zinc-200 dark:border-zinc-800 space-y-5">
                <div>
                  <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-50">
                    Self-Check Mastery Verification
                  </h3>
                  <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-0.5">
                    Untimed check—answer at your own pace to record completion in your study record.
                  </p>
                </div>

                <div className="space-y-5">
                  {selectedLesson.quiz.map((q, qIdx) => {
                    const chosen = quizAnswers[q.id];
                    const isCorrect = chosen === q.correctIndex;
                    return (
                      <div
                        key={q.id}
                        className="p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-[#FAF9F7] dark:bg-zinc-950 space-y-3"
                      >
                        <p className="text-sm font-bold text-zinc-900 dark:text-zinc-50">
                          {qIdx + 1}. {q.prompt}
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {q.options.map((opt, oIdx) => {
                            const selected = chosen === oIdx;
                            return (
                              <button
                                key={opt}
                                type="button"
                                onClick={() => {
                                  setQuizAnswers((prev) => ({ ...prev, [q.id]: oIdx }));
                                  setQuizChecked(false);
                                }}
                                className={`text-left px-3.5 py-2.5 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
                                  selected
                                    ? 'bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 border-zinc-900 dark:border-zinc-100'
                                    : 'bg-white dark:bg-zinc-900 text-zinc-800 dark:text-zinc-200 border-zinc-200 dark:border-zinc-700 hover:border-zinc-400 dark:hover:border-zinc-500'
                                }`}
                              >
                                {opt}
                              </button>
                            );
                          })}
                        </div>
                        {quizChecked && (
                          <div
                            className={`flex items-start gap-2 text-xs font-medium pt-1 ${
                              isCorrect
                                ? 'text-[#1E8A36] dark:text-[#4ADE80]'
                                : 'text-[#C42812] dark:text-[#F87171]'
                            }`}
                          >
                            {isCorrect ? (
                              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                            ) : (
                              <XCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                            )}
                            <span>
                              <strong>{isCorrect ? 'Correct:' : 'Review:'}</strong> {q.explanation}
                            </span>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={() => void handleQuizSubmit()}
                  className="px-5 py-2.5 text-sm font-semibold text-white bg-[#E8341A] hover:bg-[#C42812] rounded-lg transition-colors cursor-pointer"
                >
                  Check Understanding & Save Progress
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
