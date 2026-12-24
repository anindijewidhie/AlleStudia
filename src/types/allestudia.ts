export type ProgramCategory = 'education_type' | 'transition' | 'degree';

export type TermSystemId = '2_six_month' | '3_four_month' | '4_three_month';

export type LearningStyleName =
  | 'Visual'
  | 'Auditory'
  | 'Reading/Writing'
  | 'Kinesthetic'
  | 'Social'
  | 'Solitary'
  | 'Logical'
  | 'Multimodal';

export type MaterialSourceType =
  | 'scanned_print'
  | 'pdf_upload'
  | 'video'
  | 'audio'
  | 'document_slides'
  | 'interactive_media'
  | 'other_media'
  | 'ai_generated';

export interface LearningStyleOption {
  id: LearningStyleName;
  description: string;
  exampleFormat: string;
}

export interface AcademicTermSystem {
  id: TermSystemId;
  title: string;
  termsPerYear: number;
  monthsPerTerm: number;
  summary: string;
  termBreakdown: {
    termLabel: string;
    monthsRange: string;
    focusNote: string;
  }[];
}

export type StageKind = 'early' | 'primary' | 'middle' | 'secondary' | 'high';

export interface EducationStage {
  kind: StageKind;
  stageName: string;
  ageRange: string;
  minAge: number;
  maxAge: number;
  gradeRange: string;
  grades: string[];
  yearsCount: number;
}

export interface EducationType {
  id: string;
  name: string;
  shortCode: string;
  summary: string;
  completionAge: number;
  stages: EducationStage[];
}

export interface TransitionProgram {
  id: string;
  title: string;
  entryAge: number;
  durationYears: number;
  targetEducationTypes: string[];
  destinationStage: string;
  description: string;
  focusAreas: string[];
}

export interface DegreeProgram {
  id: string;
  title: string;
  durationYears: number;
  minAge: number;
  creditLoad: string;
  description: string;
  sampleTracks: string[];
  outcomes: string[];
}

export interface StudyMethod {
  id: string;
  name: string;
  origin: string;
  description: string;
  idealFor: string;
}

export interface CurriculumFramework {
  id: string;
  name: string;
  shortLabel: string;
  era: 'existing' | 'historical';
  regionOrOrigin: string;
  scope: string;
  description: string;
  highSchoolPrograms?: string[];
}

export interface InclusiveAudience {
  id: string;
  title: string;
  supportSummary: string;
  accommodations: string[];
}

export interface QuizQuestion {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export type InteractiveLabType =
  | 'ratio_mixer'
  | 'geometry_polygon'
  | 'ecosystem_balance'
  | 'rhetoric_builder'
  | 'degree_planner';

export interface SubjectLesson {
  id: string;
  title: string;
  durationMinutes: number;
  stageScope: string;
  objectives: string[];
  conceptSummary: string;
  methodAdaptations: Record<string, string>;
  interactiveLab: InteractiveLabType;
  labPrompt: string;
  quiz: QuizQuestion[];
}

export interface SubjectDefinition {
  id: string;
  name: string;
  domain: string;
  ageFloor: string;
  stages: string[];
  overview: string;
  lessons: SubjectLesson[];
}

export interface AccessibilityPrefs {
  fontScale: 'standard' | 'large' | 'xlarge';
  lineSpacing: 'normal' | 'relaxed';
  highContrast: boolean;
  reducedMotion: boolean;
  pacingMode: 'self-paced' | 'structured' | 'flexible-medical';
  themeMode: 'light' | 'dark';
  dyslexiaFriendly: boolean;
  focusHighlights: boolean;
}

export interface UserProfileRecord {
  uid: string;
  displayName: string;
  email: string;
  accessibilityPrefs: AccessibilityPrefs;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface EnrollmentRecord {
  id: string;
  userId: string;
  programCategory: ProgramCategory;
  programId: string;
  gradeOrYear: string;
  studyMethod: string;
  curriculumScope: string;
  termSystem: TermSystemId;
  weeklyHoursGoal: number;
  status: 'active' | 'completed';
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface LessonProgressRecord {
  id: string;
  userId: string;
  programId: string;
  subjectId: string;
  lessonId: string;
  completed: boolean;
  masteryScore: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface StudyNoteRecord {
  id: string;
  userId: string;
  subjectId: string;
  title: string;
  content: string;
  studyBlockLabel: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type ProviderPayTier = 'high_school' | 'university_graduate';

export interface ProviderApplicationRecord {
  userId: string;
  fullName: string;
  roleEquivalent: 'teacher_tutor';
  payTier: ProviderPayTier;
  monthlyPayUsd: number;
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
  status: 'submitted' | 'verified';
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface LearningMaterialRecord {
  id: string;
  authorId: string;
  authorName: string;
  authorRole: 'Teacher / Tutor Provider';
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
  isPublished: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}
