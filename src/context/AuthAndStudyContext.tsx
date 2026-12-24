import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  User,
  onAuthStateChanged,
  signInWithPopup,
  signOut as firebaseSignOut,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  auth,
  clampString,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
  sanitizeId,
} from '../lib/firebase';
import {
  AccessibilityPrefs,
  EnrollmentRecord,
  LearningMaterialRecord,
  LearningStyleName,
  LessonProgressRecord,
  MaterialSourceType,
  ProgramCategory,
  ProviderApplicationRecord,
  ProviderPayTier,
  StudyNoteRecord,
  TermSystemId,
} from '../types/allestudia';

const ALLOWED_LEARNING_STYLES: LearningStyleName[] = [
  'Visual',
  'Auditory',
  'Reading/Writing',
  'Kinesthetic',
  'Social',
  'Solitary',
  'Logical',
  'Multimodal',
];

const LOCAL_LEARNING_STYLE_KEY = 'allestudia_learning_style_v1';

function loadInitialLearningStyle(): LearningStyleName {
  try {
    const raw = localStorage.getItem(LOCAL_LEARNING_STYLE_KEY) as LearningStyleName | null;
    if (raw && ALLOWED_LEARNING_STYLES.includes(raw)) {
      return raw;
    }
  } catch {
    // ignore storage read errors
  }
  return 'Multimodal';
}

function isSafeHttpsUrl(value: string): boolean {
  if (!value) return true;
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

const LOCAL_PREFS_STORAGE_KEY = 'allestudia_a11y_prefs_v1';

const DEFAULT_A11Y_PREFS: AccessibilityPrefs = {
  fontScale: 'standard',
  lineSpacing: 'normal',
  highContrast: false,
  reducedMotion: false,
  pacingMode: 'self-paced',
  themeMode: 'light',
  dyslexiaFriendly: false,
  focusHighlights: false,
};

function loadInitialPrefs(): AccessibilityPrefs {
  try {
    const raw = localStorage.getItem(LOCAL_PREFS_STORAGE_KEY);
    if (raw) {
      return { ...DEFAULT_A11Y_PREFS, ...(JSON.parse(raw) as Partial<AccessibilityPrefs>) };
    }
  } catch {
    // ignore storage read errors
  }
  return DEFAULT_A11Y_PREFS;
}

interface ActiveDraftTrack {
  programCategory: ProgramCategory;
  programId: string;
  gradeOrYear: string;
  studyMethod: string;
  curriculumScope: string;
  termSystem: TermSystemId;
  weeklyHoursGoal: number;
}

const DEFAULT_DRAFT_TRACK: ActiveDraftTrack = {
  programCategory: 'education_type',
  programId: 'type-6-3-3',
  gradeOrYear: 'Primary 3',
  studyMethod: 'Inquiry & Problem-Based',
  curriculumScope: 'AlleStar Universal Synthesis',
  termSystem: '3_four_month',
  weeklyHoursGoal: 12,
};

interface StudyContextValue {
  user: User | null;
  authReady: boolean;
  authError: string | null;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
  a11yPrefs: AccessibilityPrefs;
  updateA11yPrefs: (patch: Partial<AccessibilityPrefs>) => Promise<void>;
  activeEnrollment: EnrollmentRecord | null;
  enrollments: EnrollmentRecord[];
  draftTrack: ActiveDraftTrack;
  selectDraftTrack: (patch: Partial<ActiveDraftTrack>) => void;
  saveEnrollment: (track?: Partial<ActiveDraftTrack>) => Promise<void>;
  completeActiveEnrollment: () => Promise<void>;
  lessonProgress: Record<string, LessonProgressRecord>;
  recordLessonCompletion: (params: {
    programId: string;
    subjectId: string;
    lessonId: string;
    completed: boolean;
    masteryScore: number;
  }) => Promise<void>;
  studyNotes: StudyNoteRecord[];
  addStudyNote: (note: {
    subjectId: string;
    title: string;
    content: string;
    studyBlockLabel: string;
  }) => Promise<void>;
  deleteStudyNote: (noteId: string) => Promise<void>;
  preferredLearningStyle: LearningStyleName;
  setPreferredLearningStyle: (style: LearningStyleName) => void;
  providerApplication: ProviderApplicationRecord | null;
  submitProviderApplication: (payload: {
    fullName: string;
    inflationCycleYears: 2 | 3 | 4;
    ageConfirmed18Plus: boolean;
    highSchoolCompleted: boolean;
    certificateTitle: string;
    certificateIssuer: string;
    certificateYear: string;
    certificateFileName: string;
    certificateSummary: string;
    hasUniversityDegree: boolean;
    universityCertificateTitle: string;
    universityCertificateIssuer: string;
    universityCertificateYear: string;
    universityCertificateFileName: string;
    universityCertificateSummary: string;
    specialties: string[];
  }) => Promise<void>;
  learningMaterials: LearningMaterialRecord[];
  createLearningMaterial: (payload: {
    materialType: MaterialSourceType;
    subjectId: string;
    stageScope: string;
    learningStyles: LearningStyleName[];
    title: string;
    summary: string;
    content: string;
    sourceLabel: string;
    mediaUrl: string;
    durationMinutes: number;
    isPublished?: boolean;
  }) => Promise<void>;
  deleteLearningMaterial: (materialId: string) => Promise<void>;
  workspaceNotice: string | null;
  clearWorkspaceNotice: () => void;
  liveAnnouncement: string;
}

const StudyContext = createContext<StudyContextValue | null>(null);

export function AuthAndStudyProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [a11yPrefs, setA11yPrefs] = useState<AccessibilityPrefs>(loadInitialPrefs);
  const [enrollments, setEnrollments] = useState<EnrollmentRecord[]>([]);
  const [draftTrack, setDraftTrack] = useState<ActiveDraftTrack>(DEFAULT_DRAFT_TRACK);
  const [lessonProgress, setLessonProgress] = useState<Record<string, LessonProgressRecord>>({});
  const [studyNotes, setStudyNotes] = useState<StudyNoteRecord[]>([]);
  const [preferredLearningStyle, setPreferredLearningStyleState] = useState<LearningStyleName>(
    loadInitialLearningStyle
  );
  const [providerApplication, setProviderApplication] = useState<ProviderApplicationRecord | null>(
    null
  );
  const [publishedMaterials, setPublishedMaterials] = useState<LearningMaterialRecord[]>([]);
  const [ownMaterials, setOwnMaterials] = useState<LearningMaterialRecord[]>([]);
  const [workspaceNotice, setWorkspaceNotice] = useState<string | null>(null);
  const [liveAnnouncement, setLiveAnnouncement] = useState<string>('');

  const setPreferredLearningStyle = (style: LearningStyleName) => {
    setPreferredLearningStyleState(style);
    try {
      localStorage.setItem(LOCAL_LEARNING_STYLE_KEY, style);
    } catch {
      // ignore storage errors
    }
    setLiveAnnouncement(`Preferred learning style set to ${style}.`);
  };

  // Merge published + own learning materials without duplicates
  const learningMaterials = React.useMemo(() => {
    const map = new Map<string, LearningMaterialRecord>();
    ownMaterials.forEach((m) => map.set(m.id, m));
    publishedMaterials.forEach((m) => {
      if (!map.has(m.id)) map.set(m.id, m);
    });
    return Array.from(map.values());
  }, [ownMaterials, publishedMaterials]);

  // Apply live dark mode + accessibility classes to <html>
  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove(
      'dark',
      'a11y-scale-large',
      'a11y-scale-xlarge',
      'a11y-spacing-relaxed',
      'a11y-dyslexia-friendly',
      'a11y-focus-highlights',
      'a11y-high-contrast',
      'a11y-reduced-motion'
    );
    if (a11yPrefs.themeMode === 'dark') root.classList.add('dark');
    if (a11yPrefs.fontScale === 'large') root.classList.add('a11y-scale-large');
    if (a11yPrefs.fontScale === 'xlarge') root.classList.add('a11y-scale-xlarge');
    if (a11yPrefs.lineSpacing === 'relaxed') root.classList.add('a11y-spacing-relaxed');
    if (a11yPrefs.dyslexiaFriendly) root.classList.add('a11y-dyslexia-friendly');
    if (a11yPrefs.focusHighlights) root.classList.add('a11y-focus-highlights');
    if (a11yPrefs.highContrast) root.classList.add('a11y-high-contrast');
    if (a11yPrefs.reducedMotion) root.classList.add('a11y-reduced-motion');

    try {
      localStorage.setItem(LOCAL_PREFS_STORAGE_KEY, JSON.stringify(a11yPrefs));
    } catch {
      // ignore storage errors
    }
  }, [a11yPrefs]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setAuthReady(true);
    });
    return () => unsubscribe();
  }, []);

  // Publicly readable published learning materials (bounded query)
  useEffect(() => {
    if (!authReady) return;
    const publishedQuery = query(
      collection(db, 'learningMaterials'),
      where('isPublished', '==', true),
      limit(30)
    );
    const unsubPublished = onSnapshot(
      publishedQuery,
      (snapshot) => {
        const items: LearningMaterialRecord[] = snapshot.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<LearningMaterialRecord, 'id'>),
        }));
        setPublishedMaterials(items);
      },
      (error) => {
        console.warn('Unable to load published learning materials:', error.message);
      }
    );
    return () => unsubPublished();
  }, [authReady]);

  useEffect(() => {
    if (!authReady || !user) {
      setEnrollments([]);
      setLessonProgress({});
      setStudyNotes([]);
      setProviderApplication(null);
      setOwnMaterials([]);
      return;
    }

    const userDocRef = doc(db, 'users', user.uid);
    const unsubProfile = onSnapshot(
      userDocRef,
      (snapshot) => {
        if (snapshot.exists()) {
          const data = snapshot.data();
          if (data.accessibilityPrefs) {
            setA11yPrefs({
              ...DEFAULT_A11Y_PREFS,
              ...(data.accessibilityPrefs as Partial<AccessibilityPrefs>),
            });
          }
        } else {
          const initialProfile = {
            uid: user.uid,
            displayName: clampString(user.displayName || 'AlleStudia Learner', 100, 'AlleStudia Learner'),
            email: clampString(user.email || 'student@allestudia.org', 254, 'student@allestudia.org'),
            accessibilityPrefs: a11yPrefs,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          };
          setDoc(userDocRef, initialProfile).catch((err) =>
            handleFirestoreError(err, OperationType.CREATE, `users/${user.uid}`)
          );
        }
      },
      (error) => handleFirestoreError(error, OperationType.GET, `users/${user.uid}`)
    );

    const enrollmentsQuery = query(collection(db, 'enrollments'), where('userId', '==', user.uid));
    const unsubEnrollments = onSnapshot(
      enrollmentsQuery,
      (snapshot) => {
        const items: EnrollmentRecord[] = snapshot.docs.map((d) => {
          const raw = d.data() as Omit<EnrollmentRecord, 'id'>;
          return {
            id: d.id,
            ...raw,
            termSystem: raw.termSystem || '3_four_month',
          };
        });
        setEnrollments(items);
        const active = items.find((item) => item.status === 'active');
        if (active) {
          setDraftTrack({
            programCategory: active.programCategory,
            programId: active.programId,
            gradeOrYear: active.gradeOrYear,
            studyMethod: active.studyMethod,
            curriculumScope: active.curriculumScope,
            termSystem: active.termSystem || '3_four_month',
            weeklyHoursGoal: active.weeklyHoursGoal,
          });
        }
      },
      (error) => handleFirestoreError(error, OperationType.LIST, 'enrollments')
    );

    const progressQuery = query(collection(db, 'lessonProgress'), where('userId', '==', user.uid));
    const unsubProgress = onSnapshot(
      progressQuery,
      (snapshot) => {
        const map: Record<string, LessonProgressRecord> = {};
        snapshot.docs.forEach((d) => {
          const item = { id: d.id, ...(d.data() as Omit<LessonProgressRecord, 'id'>) };
          map[item.lessonId] = item;
        });
        setLessonProgress(map);
      },
      (error) => handleFirestoreError(error, OperationType.LIST, 'lessonProgress')
    );

    const notesQuery = query(collection(db, 'studyNotes'), where('userId', '==', user.uid));
    const unsubNotes = onSnapshot(
      notesQuery,
      (snapshot) => {
        const items: StudyNoteRecord[] = snapshot.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<StudyNoteRecord, 'id'>),
        }));
        setStudyNotes(items);
      },
      (error) => handleFirestoreError(error, OperationType.LIST, 'studyNotes')
    );

    const providerDocRef = doc(db, 'providerApplications', user.uid);
    const unsubProvider = onSnapshot(
      providerDocRef,
      (snapshot) => {
        if (snapshot.exists()) {
          const raw = snapshot.data() as Partial<ProviderApplicationRecord>;
          const hasUni = Boolean(raw.hasUniversityDegree);
          const cycle =
            raw.inflationCycleYears === 2 ||
            raw.inflationCycleYears === 3 ||
            raw.inflationCycleYears === 4
              ? raw.inflationCycleYears
              : 3;
          setProviderApplication({
            userId: raw.userId || user.uid,
            fullName: raw.fullName || user.displayName || 'AlleStudia Provider',
            roleEquivalent: 'teacher_tutor',
            payTier: hasUni ? 'university_graduate' : 'high_school',
            monthlyPayUsd: hasUni ? 2500 : 2000,
            inflationCycleYears: cycle,
            ageConfirmed18Plus: Boolean(raw.ageConfirmed18Plus),
            highSchoolCompleted: Boolean(raw.highSchoolCompleted),
            certificateTitle: raw.certificateTitle || '',
            certificateIssuer: raw.certificateIssuer || '',
            certificateYear: raw.certificateYear || '',
            certificateFileName: raw.certificateFileName || '',
            certificateSummary: raw.certificateSummary || '',
            hasUniversityDegree: hasUni,
            universityCertificateTitle: raw.universityCertificateTitle || '',
            universityCertificateIssuer: raw.universityCertificateIssuer || '',
            universityCertificateYear: raw.universityCertificateYear || '',
            universityCertificateFileName: raw.universityCertificateFileName || '',
            universityCertificateSummary: raw.universityCertificateSummary || '',
            specialties: Array.isArray(raw.specialties) ? raw.specialties : [],
            status: raw.status === 'verified' ? 'verified' : 'submitted',
            createdAt: raw.createdAt,
            updatedAt: raw.updatedAt,
          });
        } else {
          setProviderApplication(null);
        }
      },
      (error) => handleFirestoreError(error, OperationType.GET, `providerApplications/${user.uid}`)
    );

    const ownMaterialsQuery = query(
      collection(db, 'learningMaterials'),
      where('authorId', '==', user.uid),
      limit(30)
    );
    const unsubOwnMaterials = onSnapshot(
      ownMaterialsQuery,
      (snapshot) => {
        const items: LearningMaterialRecord[] = snapshot.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<LearningMaterialRecord, 'id'>),
        }));
        setOwnMaterials(items);
      },
      (error) => handleFirestoreError(error, OperationType.LIST, 'learningMaterials')
    );

    return () => {
      unsubProfile();
      unsubEnrollments();
      unsubProgress();
      unsubNotes();
      unsubProvider();
      unsubOwnMaterials();
    };
  }, [authReady, user]);

  const activeEnrollment = enrollments.find((e) => e.status === 'active') || null;

  const signInWithGoogle = async () => {
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
      setWorkspaceNotice('Signed in. Your enrollment, term schedule, and study notes now sync to your account.');
    } catch (error) {
      setAuthError(
        error instanceof Error ? error.message : 'Unable to complete Google sign-in right now.'
      );
    }
  };

  const signOut = async () => {
    setAuthError(null);
    await firebaseSignOut(auth);
    setWorkspaceNotice('Signed out. You can continue exploring tracks in local preview mode.');
  };

  const updateA11yPrefs = async (patch: Partial<AccessibilityPrefs>) => {
    const next: AccessibilityPrefs = { ...DEFAULT_A11Y_PREFS, ...a11yPrefs, ...patch };
    setA11yPrefs(next);
    if (patch.themeMode) {
      setLiveAnnouncement(`Switched appearance to ${patch.themeMode} mode.`);
    } else {
      setLiveAnnouncement('Updated accessibility and study comfort preferences.');
    }

    if (user) {
      const userDocRef = doc(db, 'users', user.uid);
      try {
        await updateDoc(userDocRef, {
          accessibilityPrefs: next,
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `users/${user.uid}`);
      }
    }
  };

  const selectDraftTrack = (patch: Partial<ActiveDraftTrack>) => {
    setDraftTrack((prev) => ({ ...prev, ...patch }));
  };

  const saveEnrollment = async (trackPatch?: Partial<ActiveDraftTrack>) => {
    const nextTrack: ActiveDraftTrack = { ...draftTrack, ...trackPatch };
    setDraftTrack(nextTrack);

    if (!user) {
      setWorkspaceNotice('Track & term schedule selected in preview mode. Sign in with Google to save permanently.');
      return;
    }

    const safeProgramId = sanitizeId(nextTrack.programId, 64);
    const safeGrade = clampString(nextTrack.gradeOrYear, 64, 'Year 1');
    const safeMethod = clampString(nextTrack.studyMethod, 80, 'Inquiry & Problem-Based');
    const safeCurriculum = clampString(nextTrack.curriculumScope, 240, 'AlleStar Universal Synthesis');
    const safeTermSystem: TermSystemId = nextTrack.termSystem || '3_four_month';
    const safeHours = Math.min(80, Math.max(1, Math.round(nextTrack.weeklyHoursGoal || 12)));

    if (activeEnrollment && activeEnrollment.programId === safeProgramId && activeEnrollment.status === 'active') {
      const enrRef = doc(db, 'enrollments', activeEnrollment.id);
      try {
        await updateDoc(enrRef, {
          gradeOrYear: safeGrade,
          studyMethod: safeMethod,
          curriculumScope: safeCurriculum,
          termSystem: safeTermSystem,
          weeklyHoursGoal: safeHours,
          updatedAt: serverTimestamp(),
        });
        setWorkspaceNotice('Active study track and academic term preferences updated and saved.');
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `enrollments/${activeEnrollment.id}`);
      }
      return;
    }

    const enrollmentId = sanitizeId(`enr-${user.uid.slice(0, 12)}-${safeProgramId}-${Date.now()}`, 128);
    const enrRef = doc(db, 'enrollments', enrollmentId);
    try {
      if (activeEnrollment && activeEnrollment.status === 'active') {
        await updateDoc(doc(db, 'enrollments', activeEnrollment.id), {
          status: 'completed',
          updatedAt: serverTimestamp(),
        });
      }
      await setDoc(enrRef, {
        userId: user.uid,
        programCategory: nextTrack.programCategory,
        programId: safeProgramId,
        gradeOrYear: safeGrade,
        studyMethod: safeMethod,
        curriculumScope: safeCurriculum,
        termSystem: safeTermSystem,
        weeklyHoursGoal: safeHours,
        status: 'active',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setWorkspaceNotice(`Enrolled in ${safeProgramId.toUpperCase()} (${safeGrade}).`);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `enrollments/${enrollmentId}`);
    }
  };

  const completeActiveEnrollment = async () => {
    if (!user || !activeEnrollment) return;
    const enrRef = doc(db, 'enrollments', activeEnrollment.id);
    try {
      await updateDoc(enrRef, {
        status: 'completed',
        updatedAt: serverTimestamp(),
      });
      setWorkspaceNotice('Track marked as completed. You may enroll in a Transition or Degree Program next.');
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `enrollments/${activeEnrollment.id}`);
    }
  };

  const recordLessonCompletion = async ({
    programId,
    subjectId,
    lessonId,
    completed,
    masteryScore,
  }: {
    programId: string;
    subjectId: string;
    lessonId: string;
    completed: boolean;
    masteryScore: number;
  }) => {
    const safeScore = Math.min(100, Math.max(0, Math.round(masteryScore)));
    const safeProgramId = sanitizeId(programId, 64);
    const safeSubjectId = sanitizeId(subjectId, 64);
    const safeLessonId = sanitizeId(lessonId, 64);

    if (!user) {
      setLessonProgress((prev) => ({
        ...prev,
        [safeLessonId]: {
          id: safeLessonId,
          userId: 'preview',
          programId: safeProgramId,
          subjectId: safeSubjectId,
          lessonId: safeLessonId,
          completed,
          masteryScore: safeScore,
        },
      }));
      setWorkspaceNotice('Mastery recorded for this session. Sign in with Google to save progress across devices.');
      return;
    }

    const existingRecord = lessonProgress[safeLessonId];
    const progressId = existingRecord?.id || sanitizeId(`prog-${user.uid.slice(0, 12)}-${safeLessonId}`, 128);
    const progRef = doc(db, 'lessonProgress', progressId);

    try {
      if (existingRecord) {
        await updateDoc(progRef, {
          completed,
          masteryScore: safeScore,
          updatedAt: serverTimestamp(),
        });
      } else {
        await setDoc(progRef, {
          userId: user.uid,
          programId: safeProgramId,
          subjectId: safeSubjectId,
          lessonId: safeLessonId,
          completed,
          masteryScore: safeScore,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      setWorkspaceNotice(`Saved ${safeScore}% mastery for this study module.`);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `lessonProgress/${progressId}`);
    }
  };

  const addStudyNote = async ({
    subjectId,
    title,
    content,
    studyBlockLabel,
  }: {
    subjectId: string;
    title: string;
    content: string;
    studyBlockLabel: string;
  }) => {
    const safeSubjectId = sanitizeId(subjectId, 64);
    const safeTitle = clampString(title, 140, 'Study Reflection');
    const safeContent = clampString(content, 4000, 'Notes recorded.');
    const safeBlock = clampString(studyBlockLabel, 80, 'Flexible Self-Paced Block');

    if (!user) {
      const localNote: StudyNoteRecord = {
        id: `local-${Date.now()}`,
        userId: 'preview',
        subjectId: safeSubjectId,
        title: safeTitle,
        content: safeContent,
        studyBlockLabel: safeBlock,
      };
      setStudyNotes((prev) => [localNote, ...prev]);
      setWorkspaceNotice('Note added in local preview. Sign in with Google to save notes permanently.');
      return;
    }

    const noteId = sanitizeId(`note-${user.uid.slice(0, 12)}-${Date.now()}`, 128);
    const noteRef = doc(db, 'studyNotes', noteId);
    try {
      await setDoc(noteRef, {
        userId: user.uid,
        subjectId: safeSubjectId,
        title: safeTitle,
        content: safeContent,
        studyBlockLabel: safeBlock,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setWorkspaceNotice('Study note saved to your account.');
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `studyNotes/${noteId}`);
    }
  };

  const deleteStudyNote = async (noteId: string) => {
    if (!user) {
      setStudyNotes((prev) => prev.filter((n) => n.id !== noteId));
      return;
    }
    const safeId = sanitizeId(noteId, 128);
    try {
      await deleteDoc(doc(db, 'studyNotes', safeId));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `studyNotes/${safeId}`);
    }
  };

  const submitProviderApplication = async (payload: {
    fullName: string;
    inflationCycleYears: 2 | 3 | 4;
    ageConfirmed18Plus: boolean;
    highSchoolCompleted: boolean;
    certificateTitle: string;
    certificateIssuer: string;
    certificateYear: string;
    certificateFileName: string;
    certificateSummary: string;
    hasUniversityDegree: boolean;
    universityCertificateTitle: string;
    universityCertificateIssuer: string;
    universityCertificateYear: string;
    universityCertificateFileName: string;
    universityCertificateSummary: string;
    specialties: string[];
  }) => {
    if (!payload.highSchoolCompleted) {
      throw new Error(
        'To become a provider, please scan and confirm your high school graduation certificate (required).'
      );
    }

    const safeFullName = clampString(payload.fullName, 100, 'AlleStudia Provider');
    const safeTitle = clampString(payload.certificateTitle, 140, 'High School Diploma');
    const safeIssuer = clampString(payload.certificateIssuer, 140, 'Issuing Institution');
    const safeYear = clampString(payload.certificateYear, 32, 'Submitted');
    const safeFileName = clampString(payload.certificateFileName, 160, 'high-school-certificate');
    const safeSummary = clampString(
      payload.certificateSummary,
      1200,
      'High school graduation certificate scanned and submitted for provider eligibility.'
    );
    const safeInflationCycle: 2 | 3 | 4 =
      payload.inflationCycleYears === 2 ||
      payload.inflationCycleYears === 3 ||
      payload.inflationCycleYears === 4
        ? payload.inflationCycleYears
        : 3;

    const hasUniversityDegree = Boolean(payload.hasUniversityDegree);
    let safeUniTitle = '';
    let safeUniIssuer = '';
    let safeUniYear = '';
    let safeUniFileName = '';
    let safeUniSummary = '';

    if (hasUniversityDegree) {
      safeUniTitle = payload.universityCertificateTitle.trim().slice(0, 140);
      safeUniIssuer = payload.universityCertificateIssuer.trim().slice(0, 140);
      safeUniYear = payload.universityCertificateYear.trim().slice(0, 32);
      safeUniFileName = payload.universityCertificateFileName.trim().slice(0, 160);
      safeUniSummary = payload.universityCertificateSummary.trim().slice(0, 1200);

      if (safeUniTitle.length < 2 || safeUniIssuer.length < 2 || safeUniFileName.length < 1) {
        throw new Error(
          'To qualify for the University Graduate pay tier, scan your university certificate and provide its title, issuer, and file name.'
        );
      }
    }

    const payTier: ProviderPayTier = hasUniversityDegree ? 'university_graduate' : 'high_school';
    const monthlyPayUsd = hasUniversityDegree ? 2500 : 2000;
    const tierNoticeLabel = hasUniversityDegree
      ? 'USD 2,500+/month (University Graduate tier)'
      : 'USD 2,000/month (High School Graduate tier)';

    const cleanedSpecialties = payload.specialties
      .map((s) => clampString(s, 80, ''))
      .filter((s) => s.length >= 2)
      .slice(0, 8);
    const safeSpecialties =
      cleanedSpecialties.length > 0 ? cleanedSpecialties : ['General Studies'];

    if (!user) {
      const localRecord: ProviderApplicationRecord = {
        userId: 'preview',
        fullName: safeFullName,
        roleEquivalent: 'teacher_tutor',
        payTier,
        monthlyPayUsd,
        inflationCycleYears: safeInflationCycle,
        ageConfirmed18Plus: payload.ageConfirmed18Plus,
        highSchoolCompleted: true,
        certificateTitle: safeTitle,
        certificateIssuer: safeIssuer,
        certificateYear: safeYear,
        certificateFileName: safeFileName,
        certificateSummary: safeSummary,
        hasUniversityDegree,
        universityCertificateTitle: safeUniTitle,
        universityCertificateIssuer: safeUniIssuer,
        universityCertificateYear: safeUniYear,
        universityCertificateFileName: safeUniFileName,
        universityCertificateSummary: safeUniSummary,
        specialties: safeSpecialties,
        status: 'submitted',
      };
      setProviderApplication(localRecord);
      setWorkspaceNotice(
        `Provider profile saved in local preview (${tierNoticeLabel}, inflation review every ${safeInflationCycle} years). Sign in with Google to submit permanently.`
      );
      return;
    }

    const providerRef = doc(db, 'providerApplications', user.uid);
    try {
      if (providerApplication && providerApplication.userId === user.uid) {
        await updateDoc(providerRef, {
          fullName: safeFullName,
          payTier,
          monthlyPayUsd,
          inflationCycleYears: safeInflationCycle,
          ageConfirmed18Plus: payload.ageConfirmed18Plus,
          highSchoolCompleted: true,
          certificateTitle: safeTitle,
          certificateIssuer: safeIssuer,
          certificateYear: safeYear,
          certificateFileName: safeFileName,
          certificateSummary: safeSummary,
          hasUniversityDegree,
          universityCertificateTitle: safeUniTitle,
          universityCertificateIssuer: safeUniIssuer,
          universityCertificateYear: safeUniYear,
          universityCertificateFileName: safeUniFileName,
          universityCertificateSummary: safeUniSummary,
          specialties: safeSpecialties,
          updatedAt: serverTimestamp(),
        });
        setWorkspaceNotice(
          `Provider profile updated. Registered at ${tierNoticeLabel}, with inflation-adjusted raises reviewed every ${safeInflationCycle} years.`
        );
      } else {
        await setDoc(providerRef, {
          userId: user.uid,
          fullName: safeFullName,
          roleEquivalent: 'teacher_tutor',
          payTier,
          monthlyPayUsd,
          inflationCycleYears: safeInflationCycle,
          ageConfirmed18Plus: payload.ageConfirmed18Plus,
          highSchoolCompleted: true,
          certificateTitle: safeTitle,
          certificateIssuer: safeIssuer,
          certificateYear: safeYear,
          certificateFileName: safeFileName,
          certificateSummary: safeSummary,
          hasUniversityDegree,
          universityCertificateTitle: safeUniTitle,
          universityCertificateIssuer: safeUniIssuer,
          universityCertificateYear: safeUniYear,
          universityCertificateFileName: safeUniFileName,
          universityCertificateSummary: safeUniSummary,
          specialties: safeSpecialties,
          status: 'submitted',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        setWorkspaceNotice(
          `Provider application submitted at ${tierNoticeLabel}, with inflation-adjusted raises reviewed every ${safeInflationCycle} years.`
        );
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `providerApplications/${user.uid}`);
    }
  };

  const createLearningMaterial = async (payload: {
    materialType: MaterialSourceType;
    subjectId: string;
    stageScope: string;
    learningStyles: LearningStyleName[];
    title: string;
    summary: string;
    content: string;
    sourceLabel: string;
    mediaUrl: string;
    durationMinutes: number;
    isPublished?: boolean;
  }) => {
    const trimmedUrl = payload.mediaUrl.trim();
    if (trimmedUrl && !isSafeHttpsUrl(trimmedUrl)) {
      throw new Error('External media links must begin with https://.');
    }

    const safeSubjectId = sanitizeId(payload.subjectId, 64);
    const safeStage = clampString(payload.stageScope, 80, 'All Ages (3+)');
    const safeTitle = clampString(payload.title, 140, 'Untitled Learning Material');
    const safeSummary = clampString(payload.summary, 600, 'Community-contributed study module.');
    const safeContent = clampString(payload.content, 8000, 'Study content contributed by a provider.');
    const safeSourceLabel = clampString(payload.sourceLabel, 120, 'Provider Upload');
    const safeDuration = Math.min(300, Math.max(1, Math.round(payload.durationMinutes || 20)));
    const safeStyles = payload.learningStyles
      .filter((style): style is LearningStyleName => ALLOWED_LEARNING_STYLES.includes(style))
      .slice(0, 8);
    const finalStyles: LearningStyleName[] =
      safeStyles.length > 0 ? safeStyles : ['Multimodal'];
    const isPublished = payload.isPublished ?? true;

    if (!user) {
      const localMaterial: LearningMaterialRecord = {
        id: `local-mat-${Date.now()}`,
        authorId: 'preview',
        authorName: providerApplication?.fullName || 'Preview Provider',
        authorRole: 'Teacher / Tutor Provider',
        materialType: payload.materialType,
        subjectId: safeSubjectId,
        stageScope: safeStage,
        learningStyles: finalStyles,
        title: safeTitle,
        summary: safeSummary,
        content: safeContent,
        sourceLabel: safeSourceLabel,
        mediaUrl: trimmedUrl.slice(0, 500),
        durationMinutes: safeDuration,
        isPublished,
      };
      setOwnMaterials((prev) => [localMaterial, ...prev]);
      setWorkspaceNotice(
        'Material added in local preview. Sign in and register in the Provider Hub to publish globally.'
      );
      return;
    }

    if (!providerApplication || providerApplication.userId !== user.uid) {
      throw new Error(
        'Complete your Provider Hub certificate onboarding (age 18+ or high school completed) before publishing.'
      );
    }

    const materialId = sanitizeId(`mat-${user.uid.slice(0, 12)}-${Date.now()}`, 128);
    const matRef = doc(db, 'learningMaterials', materialId);
    const authorName = clampString(
      providerApplication.fullName || user.displayName || 'AlleStudia Provider',
      100,
      'AlleStudia Provider'
    );

    try {
      await setDoc(matRef, {
        authorId: user.uid,
        authorName,
        authorRole: 'Teacher / Tutor Provider',
        materialType: payload.materialType,
        subjectId: safeSubjectId,
        stageScope: safeStage,
        learningStyles: finalStyles,
        title: safeTitle,
        summary: safeSummary,
        content: safeContent,
        sourceLabel: safeSourceLabel,
        mediaUrl: trimmedUrl.slice(0, 500),
        durationMinutes: safeDuration,
        isPublished,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setWorkspaceNotice(`Published "${safeTitle}" to the AlleStudia learning library.`);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `learningMaterials/${materialId}`);
    }
  };

  const deleteLearningMaterial = async (materialId: string) => {
    if (!user || materialId.startsWith('local-mat-')) {
      setOwnMaterials((prev) => prev.filter((m) => m.id !== materialId));
      return;
    }
    const safeId = sanitizeId(materialId, 128);
    try {
      await deleteDoc(doc(db, 'learningMaterials', safeId));
      setWorkspaceNotice('Removed learning material from your library.');
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `learningMaterials/${safeId}`);
    }
  };

  return (
    <StudyContext.Provider
      value={{
        user,
        authReady,
        authError,
        signInWithGoogle,
        signOut,
        a11yPrefs,
        updateA11yPrefs,
        activeEnrollment,
        enrollments,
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
        providerApplication,
        submitProviderApplication,
        learningMaterials,
        createLearningMaterial,
        deleteLearningMaterial,
        workspaceNotice,
        clearWorkspaceNotice: () => setWorkspaceNotice(null),
        liveAnnouncement,
      }}
    >
      {children}
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {liveAnnouncement}
      </div>
    </StudyContext.Provider>
  );
}

export function useStudy() {
  const ctx = useContext(StudyContext);
  if (!ctx) throw new Error('useStudy must be used within AuthAndStudyProvider');
  return ctx;
}
