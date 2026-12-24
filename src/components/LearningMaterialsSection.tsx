import { ChangeEvent, FormEvent, useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Box,
  Camera,
  CheckCircle2,
  ExternalLink,
  FileArchive,
  FileSpreadsheet,
  FileText,
  Headphones,
  Loader2,
  Sparkles,
  Trash2,
  Upload,
  Video,
} from 'lucide-react';
import {
  LEARNING_STYLES,
  MATERIAL_SOURCE_OPTIONS,
  STUDY_METHODS,
} from '../data/programs';
import { SUBJECT_CATALOG } from '../data/subjects';
import { useStudy } from '../context/AuthAndStudyContext';
import {
  LearningMaterialRecord,
  LearningStyleName,
  MaterialSourceType,
} from '../types/allestudia';

interface LearningMaterialsSectionProps {
  onJumpToProviders: () => void;
}

const REFERENCE_EXAMPLES: LearningMaterialRecord[] = [
  {
    id: 'ref-scanned-fractions',
    authorId: 'allestudia-reference',
    authorName: 'AlleStudia Reference Format',
    authorRole: 'Teacher / Tutor Provider',
    materialType: 'scanned_print',
    subjectId: 'mathematics-reasoning',
    stageScope: 'Primary · Middle (Ages 7–13)',
    learningStyles: ['Visual', 'Reading/Writing', 'Kinesthetic'],
    title: 'Sample Format · Scanned Workbook: Fraction Bars & Equivalence',
    summary:
      'Reference example demonstrating how a photographed printed workbook page becomes searchable, high-contrast sans-serif study text.',
    content:
      'Scanned Print Workflow Example\n\nWhen a provider photographs a printed textbook or worksheet, AlleStudia extracts clear headings, readable sans-serif paragraphs, and step-by-step practice prompts so learners using screen readers, large text, or dyslexia spacing can read comfortably.\n\nTry This Tactile Exercise:\n1. Fold one paper strip in half to show 1/2.\n2. Fold a second equal strip into four quarters to show 2/4.\n3. Place both strips edge to edge and verify they represent the exact same length.\n\nKey Takeaway: Multiplying numerator and denominator by the same factor scales the subdivision without changing total value.',
    sourceLabel: 'Reference · Scanned Printed Workbook',
    mediaUrl: '',
    durationMinutes: 15,
    isPublished: true,
  },
  {
    id: 'ref-pdf-study-guide',
    authorId: 'allestudia-reference',
    authorName: 'AlleStudia Reference Format',
    authorRole: 'Teacher / Tutor Provider',
    materialType: 'pdf_upload',
    subjectId: 'languages-literature',
    stageScope: 'Middle · High · Degree (Ages 12–Adult)',
    learningStyles: ['Reading/Writing', 'Solitary', 'Logical'],
    title: 'Sample Format · PDF Study Guide: Structuring Research Arguments',
    summary:
      'Reference example showing how uploaded PDF booklets are summarized and indexed for quiet, self-paced reading across 24/7 terms.',
    content:
      'PDF Upload Workflow Example\n\nUploaded PDF chapters, research briefs, and course handouts are digitized into structured sections without requiring heavy downloads or desktop PDF viewers.\n\nCore Three-Part Outline:\n- Claim: State one clear, arguable thesis sentence.\n- Evidence: Cite concrete data, textual quotes, or direct observation.\n- Warrant: Explain logically why the evidence proves your claim.\n\nSelf-Paced Prompt: Draft one paragraph on any subject using all three elements before moving to the next module.',
    sourceLabel: 'Reference · Uploaded PDF Booklet',
    mediaUrl: '',
    durationMinutes: 20,
    isPublished: true,
  },
  {
    id: 'ref-video-lab',
    authorId: 'allestudia-reference',
    authorName: 'AlleStudia Reference Format',
    authorRole: 'Teacher / Tutor Provider',
    materialType: 'video',
    subjectId: 'natural-sciences',
    stageScope: 'Early · Primary · Secondary (Ages 5–17)',
    learningStyles: ['Auditory', 'Visual', 'Multimodal'],
    title: 'Sample Format · Video Walkthrough: Trophic Energy & Food Webs',
    summary:
      'Reference example showing how captioned HTTPS video lessons pair with written summaries for auditory, visual, and multimodal learners.',
    content:
      'Video Lesson Workflow Example\n\nProviders attach verified HTTPS video links (whiteboard walkthroughs, sign-language lectures, or narrated demonstrations) paired with clear plain-text summaries for learners in low-bandwidth regions or sensory-quiet environments.\n\nKey Points Covered:\n- Sunlight drives primary producer growth.\n- Roughly 10% of energy transfers between trophic levels.\n- Balanced predator-prey relationships stabilize habitat biomass.\n\nTip: Pause and jot down one observation in your Personal Study Notebook inside the Study Desk.',
    sourceLabel: 'Reference · Captioned Video Lesson',
    mediaUrl: 'https://www.khanacademy.org/science/biology/ecology',
    durationMinutes: 18,
    isPublished: true,
  },
  {
    id: 'ref-ai-custom',
    authorId: 'allestudia-reference',
    authorName: 'AlleStudia Reference Format',
    authorRole: 'Teacher / Tutor Provider',
    materialType: 'ai_generated',
    subjectId: 'computing-arts-design',
    stageScope: 'All Ages (3+) · Degree 18+',
    learningStyles: ['Social', 'Logical', 'Multimodal'],
    title: 'Sample Format · AI-Generated Lesson: Designing Accessible Systems',
    summary:
      'Reference example illustrating a lesson generated on demand to match a specific age stage, study method, and learning style.',
    content:
      'AI-Generated Lesson Workflow Example\n\nUsing the Create Material Studio above, any learner or provider can generate a tailored lesson on any topic across any curriculum or method.\n\nSample Accessibility Principles:\n1. Clear hierarchy: Use readable sans-serif fonts and generous line spacing.\n2. Multiple modalities: Offer text outlines alongside visual, auditory, or hands-on prompts.\n3. Asynchronous dignity: Avoid forced countdown timers so students with medical, working, or caregiving schedules learn comfortably 24/7 year-round.',
    sourceLabel: 'Reference · AI-Generated Lesson',
    mediaUrl: '',
    durationMinutes: 22,
    isPublished: true,
  },
];

const MAX_UPLOAD_BYTES = 8 * 1024 * 1024;

function detectMaterialTypeFromFile(file: File): MaterialSourceType {
  const mime = (file.type || '').toLowerCase();
  const ext = file.name.includes('.')
    ? file.name.slice(file.name.lastIndexOf('.')).toLowerCase()
    : '';
  if (mime === 'application/pdf' || ext === '.pdf') return 'pdf_upload';
  if (mime.startsWith('image/') || ['.jpg', '.jpeg', '.png', '.webp', '.gif', '.heic', '.heif', '.bmp', '.tiff', '.svg'].includes(ext)) {
    return 'scanned_print';
  }
  if (mime.startsWith('video/') || ['.mp4', '.webm', '.mov', '.mkv', '.avi', '.ogv', '.3gp'].includes(ext)) {
    return 'video';
  }
  if (mime.startsWith('audio/') || ['.mp3', '.wav', '.m4a', '.ogg', '.aac', '.flac', '.wma'].includes(ext)) {
    return 'audio';
  }
  if (
    mime.includes('text/') ||
    mime.includes('wordprocessing') ||
    mime.includes('presentation') ||
    mime.includes('spreadsheet') ||
    mime.includes('msword') ||
    mime.includes('excel') ||
    mime.includes('powerpoint') ||
    mime.includes('rtf') ||
    ['.txt', '.md', '.csv', '.tsv', '.html', '.htm', '.rtf', '.doc', '.docx', '.ppt', '.pptx', '.xls', '.xlsx', '.odt', '.odp', '.ods', '.tex', '.srt', '.vtt'].includes(ext)
  ) {
    return 'document_slides';
  }
  if (
    mime.includes('epub') ||
    mime.includes('model/') ||
    mime === 'application/json' ||
    mime === 'application/xml' ||
    ['.epub', '.mobi', '.json', '.xml', '.glb', '.gltf', '.obj', '.stl', '.fbx'].includes(ext)
  ) {
    return 'interactive_media';
  }
  return 'other_media';
}

function getSafeHref(url: string): string | null {
  if (!url) return null;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' ? parsed.toString() : null;
  } catch {
    return null;
  }
}

function fileToRawBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const commaIdx = result.indexOf(',');
      resolve(commaIdx >= 0 ? result.slice(commaIdx + 1) : result);
    };
    reader.onerror = () => reject(new Error('Could not read the selected file.'));
    reader.readAsDataURL(file);
  });
}

function getSourceIcon(type: MaterialSourceType) {
  if (type === 'scanned_print') return Camera;
  if (type === 'pdf_upload') return FileText;
  if (type === 'video') return Video;
  if (type === 'audio') return Headphones;
  if (type === 'document_slides') return FileSpreadsheet;
  if (type === 'interactive_media') return Box;
  if (type === 'other_media') return FileArchive;
  return Sparkles;
}

function getSourceLabel(type: MaterialSourceType): string {
  return MATERIAL_SOURCE_OPTIONS.find((opt) => opt.id === type)?.shortLabel || 'Material';
}

export function LearningMaterialsSection({ onJumpToProviders }: LearningMaterialsSectionProps) {
  const {
    user,
    providerApplication,
    learningMaterials,
    createLearningMaterial,
    deleteLearningMaterial,
    preferredLearningStyle,
    setPreferredLearningStyle,
    draftTrack,
    signInWithGoogle,
  } = useStudy();

  // Library filter state
  const [filterSource, setFilterSource] = useState<'all' | MaterialSourceType>('all');
  const [filterStyle, setFilterStyle] = useState<'all' | LearningStyleName>('all');
  const [selectedMaterialId, setSelectedMaterialId] = useState<string | null>(null);

  // Studio creator state
  const [creatorMode, setCreatorMode] = useState<MaterialSourceType>('ai_generated');
  const [subjectId, setSubjectId] = useState<string>(SUBJECT_CATALOG[0].id);
  const [stageScope, setStageScope] = useState<string>('Primary · Middle (Ages 6–14)');
  const [studyMethod, setStudyMethod] = useState<string>(STUDY_METHODS[0].name);
  const [selectedStyles, setSelectedStyles] = useState<LearningStyleName[]>(() =>
    preferredLearningStyle === 'Visual'
      ? ['Visual']
      : [preferredLearningStyle, 'Visual']
  );
  const [aiTopic, setAiTopic] = useState<string>('');
  const [title, setTitle] = useState<string>('');
  const [summary, setSummary] = useState<string>('');
  const [content, setContent] = useState<string>('');
  const [sourceLabel, setSourceLabel] = useState<string>('AI-Generated Study Lesson');
  const [mediaUrl, setMediaUrl] = useState<string>('');
  const [durationMinutes, setDurationMinutes] = useState<number>(20);
  const [scanFileName, setScanFileName] = useState<string>('');
  const [scanUserNotes, setScanUserNotes] = useState<string>('');

  const [isProcessing, setIsProcessing] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  const [studioError, setStudioError] = useState<string | null>(null);
  const [studioMessage, setStudioMessage] = useState<string | null>(null);

  const combinedMaterials = useMemo(() => {
    return [...learningMaterials, ...REFERENCE_EXAMPLES];
  }, [learningMaterials]);

  const filteredMaterials = useMemo(() => {
    return combinedMaterials.filter((item) => {
      const sourceMatch = filterSource === 'all' || item.materialType === filterSource;
      const styleMatch = filterStyle === 'all' || item.learningStyles.includes(filterStyle);
      return sourceMatch && styleMatch;
    });
  }, [combinedMaterials, filterSource, filterStyle]);

  const activeMaterial =
    filteredMaterials.find((m) => m.id === selectedMaterialId) ||
    filteredMaterials[0] ||
    null;

  const isRegisteredProvider =
    Boolean(user && providerApplication && providerApplication.userId === user.uid);

  const toggleStyle = (style: LearningStyleName) => {
    setSelectedStyles((prev) => {
      if (prev.includes(style)) {
        return prev.length > 1 ? prev.filter((s) => s !== style) : prev;
      }
      return [...prev, style].slice(0, 8);
    });
  };

  const handleModeSwitch = (mode: MaterialSourceType) => {
    setCreatorMode(mode);
    setStudioError(null);
    setStudioMessage(null);
    const matched = MATERIAL_SOURCE_OPTIONS.find((opt) => opt.id === mode);
    setSourceLabel(matched ? matched.label : 'Provider Media Upload');
  };

  const handleGenerateAI = async () => {
    setStudioError(null);
    setStudioMessage(null);
    if (aiTopic.trim().length < 3) {
      setStudioError('Enter a topic (at least 3 characters) before generating a lesson.');
      return;
    }

    const subjName =
      SUBJECT_CATALOG.find((s) => s.id === subjectId)?.name || 'General Studies';

    setIsProcessing(true);
    try {
      const res = await fetch('/api/materials/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: aiTopic.trim(),
          subjectName: subjName,
          stageScope,
          studyMethod,
          curriculumScope: draftTrack.curriculumScope,
          learningStyles: selectedStyles,
        }),
      });
      const data = (await res.json()) as {
        error?: string;
        title?: string;
        summary?: string;
        content?: string;
        durationMinutes?: number;
        learningStyles?: LearningStyleName[];
      };
      if (!res.ok) {
        throw new Error(data.error || 'Unable to generate lesson right now.');
      }
      setTitle(data.title || aiTopic.trim());
      setSummary(data.summary || '');
      setContent(data.content || '');
      if (data.durationMinutes) setDurationMinutes(data.durationMinutes);
      if (data.learningStyles && data.learningStyles.length > 0) {
        setSelectedStyles(data.learningStyles);
      }
      setSourceLabel(`AI-Generated · ${studyMethod}`);
      setStudioMessage('Draft generated. Review the content below and publish to AlleStudia.');
    } catch (error) {
      setStudioError(
        error instanceof Error ? error.message : 'Unable to generate AI learning material.'
      );
    } finally {
      setIsProcessing(false);
    }
  };

  const handleScanUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setStudioError(null);
    setStudioMessage(null);

    if (file.size > MAX_UPLOAD_BYTES) {
      setStudioError('Keep uploaded media files under 8 MB for scanning and summarization.');
      return;
    }

    const detectedType = detectMaterialTypeFromFile(file);
    setCreatorMode(detectedType);
    setScanFileName(file.name);
    setIsProcessing(true);
    try {
      const base64Data = await fileToRawBase64(file);
      const res = await fetch('/api/materials/scan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mimeType: file.type || 'application/octet-stream',
          fileName: file.name,
          materialKind: detectedType,
          userNotes: scanUserNotes.trim(),
          base64Data,
        }),
      });
      const data = (await res.json()) as {
        error?: string;
        title?: string;
        summary?: string;
        content?: string;
        durationMinutes?: number;
        learningStyles?: LearningStyleName[];
        scanMode?: 'native_multimodal' | 'decoded_text' | 'metadata_guide';
        sizeLabel?: string;
      };
      if (!res.ok) {
        throw new Error(data.error || 'Could not process the uploaded media file.');
      }
      setTitle(data.title || file.name);
      setSummary(data.summary || '');
      setContent(data.content || '');
      if (data.durationMinutes) setDurationMinutes(data.durationMinutes);
      if (data.learningStyles && data.learningStyles.length > 0) {
        setSelectedStyles(data.learningStyles);
      }
      setSourceLabel(`${getSourceLabel(detectedType)} · ${file.name}`);
      if (data.scanMode === 'metadata_guide') {
        setStudioMessage(
          `Created a structured companion guide for "${file.name}" (${data.sizeLabel || 'uploaded'}). Review and add any extra details before publishing.`
        );
      } else {
        setStudioMessage(
          `Processed "${file.name}" (${data.sizeLabel || 'uploaded'}) cleanly. Only accessible study text and metadata are stored—never the raw binary file.`
        );
      }
    } catch (error) {
      setStudioError(
        error instanceof Error ? error.message : 'Unable to process the uploaded media file.'
      );
    } finally {
      setIsProcessing(false);
    }
  };

  const handlePublish = async (e: FormEvent) => {
    e.preventDefault();
    setStudioError(null);
    setStudioMessage(null);

    if (title.trim().length < 2 || summary.trim().length < 5 || content.trim().length < 10) {
      setStudioError('Fill in a title, brief summary, and lesson content (at least 10 characters).');
      return;
    }

    setIsPublishing(true);
    try {
      await createLearningMaterial({
        materialType: creatorMode,
        subjectId,
        stageScope,
        learningStyles: selectedStyles,
        title: title.trim(),
        summary: summary.trim(),
        content: content.trim(),
        sourceLabel: sourceLabel.trim() || getSourceLabel(creatorMode),
        mediaUrl: mediaUrl.trim(),
        durationMinutes,
        isPublished: true,
      });
      setStudioMessage(
        user
          ? 'Learning material published to the 24/7 AlleStudia library.'
          : 'Saved in local preview. Sign in and register in the Provider Hub to publish globally.'
      );
      setAiTopic('');
      setTitle('');
      setSummary('');
      setContent('');
      setMediaUrl('');
      setScanFileName('');
      setScanUserNotes('');
    } catch (error) {
      setStudioError(
        error instanceof Error ? error.message : 'Unable to publish learning material.'
      );
    } finally {
      setIsPublishing(false);
    }
  };

  return (
    <section
      id="learning-materials"
      className="py-16 lg:py-20 bg-[#FAF9F7] dark:bg-zinc-950 border-b border-zinc-200 dark:border-zinc-800"
    >
      <div className="max-w-[1280px] mx-auto px-6 space-y-12">
        {/* Section Header */}
        <div className="max-w-3xl space-y-3">
          <p className="text-xs font-bold tracking-wide uppercase text-[#2DB84B]">
            24/7 Year-Round · User-Generated & AI Learning Library
          </p>
          <h2 className="text-[clamp(1.75rem,3vw,2.5rem)] font-extrabold tracking-tight leading-tight text-zinc-900 dark:text-zinc-50">
            Learning materials built by providers—for every learning style.
          </h2>
          <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-300 leading-relaxed">
            Most lessons on AlleStudia are community-created: scan and upload all types of media—
            printed pages, images, PDFs, videos, audio, docs, slides, spreadsheets, e-books, 3D or
            interactive files, and archives—or generate custom lessons with AI. Open 24/7 year-round.
          </p>
        </div>

        {/* All 8 Learning Styles Selector Grid */}
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-50">
                All 8 Learning Styles Accommodated
              </h3>
              <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-0.5">
                Pick your preferred learning style to highlight matching materials here and inside
                the Study Desk.
              </p>
            </div>
            <span className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 tabular-nums">
              Active Preference: {preferredLearningStyle}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {LEARNING_STYLES.map((style) => {
              const isPreferred = preferredLearningStyle === style.id;
              return (
                <button
                  key={style.id}
                  type="button"
                  onClick={() => {
                    setPreferredLearningStyle(style.id);
                    setFilterStyle(style.id);
                  }}
                  className={`text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                    isPreferred
                      ? 'bg-[#FAF9F7] dark:bg-zinc-950 border-zinc-900 dark:border-zinc-100'
                      : 'bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 hover:border-zinc-400 dark:hover:border-zinc-600'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold text-zinc-900 dark:text-zinc-50">
                      {style.id}
                    </span>
                    {isPreferred && (
                      <CheckCircle2
                        className="w-4 h-4 text-[#2DB84B] shrink-0"
                        aria-hidden="true"
                      />
                    )}
                  </div>
                  <p className="text-xs text-zinc-600 dark:text-zinc-300 mt-1.5 leading-relaxed">
                    {style.description}
                  </p>
                  <p className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400 mt-2">
                    {style.exampleFormat}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Library Browser + Reader Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Filters & Material List */}
          <div className="lg:col-span-5 space-y-4">
            <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-50">
                  Browse Materials
                </h3>
                <span className="text-xs text-zinc-500 dark:text-zinc-400 tabular-nums">
                  {filteredMaterials.length} available
                </span>
              </div>

              <div className="space-y-2.5">
                <div>
                  <label
                    htmlFor="mat-filter-source"
                    className="block text-[11px] font-semibold text-zinc-500 dark:text-zinc-400 mb-1"
                  >
                    Source Type
                  </label>
                  <select
                    id="mat-filter-source"
                    value={filterSource}
                    onChange={(e) => setFilterSource(e.target.value as 'all' | MaterialSourceType)}
                    className="w-full px-3 py-2 text-xs font-semibold bg-[#FAF9F7] dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg text-zinc-900 dark:text-zinc-100"
                  >
                    <option value="all">All Media Types (Print, PDF, Video, Audio, Docs, 3D, AI)</option>
                    {MATERIAL_SOURCE_OPTIONS.map((opt) => (
                      <option key={opt.id} value={opt.id}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="mat-filter-style"
                    className="block text-[11px] font-semibold text-zinc-500 dark:text-zinc-400 mb-1"
                  >
                    Learning Style
                  </label>
                  <select
                    id="mat-filter-style"
                    value={filterStyle}
                    onChange={(e) => setFilterStyle(e.target.value as 'all' | LearningStyleName)}
                    className="w-full px-3 py-2 text-xs font-semibold bg-[#FAF9F7] dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg text-zinc-900 dark:text-zinc-100"
                  >
                    <option value="all">All 8 Learning Styles</option>
                    {LEARNING_STYLES.map((style) => (
                      <option key={style.id} value={style.id}>
                        {style.id}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-2.5 max-h-[460px] overflow-y-auto pt-2 border-t border-zinc-100 dark:border-zinc-800">
                {filteredMaterials.length === 0 ? (
                  <div className="p-4 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-[#FAF9F7] dark:bg-zinc-950 text-xs text-zinc-600 dark:text-zinc-300 space-y-2">
                    <p>No materials match that exact filter yet.</p>
                    <button
                      type="button"
                      onClick={() => {
                        setFilterSource('all');
                        setFilterStyle('all');
                      }}
                      className="font-semibold text-[#E8341A] dark:text-[#F5C518] underline cursor-pointer"
                    >
                      Show all materials
                    </button>
                  </div>
                ) : (
                  filteredMaterials.map((item) => {
                    const Icon = getSourceIcon(item.materialType);
                    const isActive = activeMaterial?.id === item.id;
                    const isReference = item.authorId === 'allestudia-reference';
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setSelectedMaterialId(item.id)}
                        className={`w-full text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                          isActive
                            ? 'bg-[#FAF9F7] dark:bg-zinc-950 border-zinc-900 dark:border-zinc-100'
                            : 'bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 hover:border-zinc-400 dark:hover:border-zinc-600'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-zinc-500 dark:text-zinc-400">
                            <Icon className="w-3.5 h-3.5 text-[#E8341A] dark:text-[#F5C518]" aria-hidden="true" />
                            <span>{getSourceLabel(item.materialType)}</span>
                            <span aria-hidden="true">·</span>
                            <span className="tabular-nums">{item.durationMinutes} min</span>
                          </div>
                          {!isReference && (
                            <span className="text-[11px] font-semibold text-[#1E8A36] dark:text-[#4ADE80]">
                              Community
                            </span>
                          )}
                        </div>
                        <p className="text-sm font-bold text-zinc-900 dark:text-zinc-50 mt-1.5">
                          {item.title}
                        </p>
                        <p className="text-xs text-zinc-600 dark:text-zinc-300 mt-1 line-clamp-2">
                          {item.summary}
                        </p>
                        <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-2">
                          {item.learningStyles.join(' · ')}
                        </p>
                      </button>
                    );
                  })
                )}
              </div>
            </div>
          </div>

          {/* Right: Active Material Reader */}
          <div className="lg:col-span-7">
            <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-6 lg:p-8 space-y-5">
              {activeMaterial ? (
                <>
                  <div className="flex flex-wrap items-start justify-between gap-4 border-b border-zinc-200 dark:border-zinc-800 pb-5">
                    <div className="space-y-2">
                      <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                        {getSourceLabel(activeMaterial.materialType)} ·{' '}
                        {activeMaterial.stageScope} ·{' '}
                        <span className="tabular-nums">{activeMaterial.durationMinutes} min</span>
                      </p>
                      <h3 className="text-xl sm:text-2xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50">
                        {activeMaterial.title}
                      </h3>
                      <p className="text-xs text-zinc-600 dark:text-zinc-300">
                        By <strong className="font-semibold text-zinc-900 dark:text-zinc-100">{activeMaterial.authorName}</strong> ·{' '}
                        {activeMaterial.authorRole} · {activeMaterial.sourceLabel}
                      </p>
                    </div>

                    {activeMaterial.authorId !== 'allestudia-reference' &&
                      (activeMaterial.authorId === user?.uid ||
                        activeMaterial.authorId === 'preview') && (
                        <button
                          type="button"
                          onClick={() => void deleteLearningMaterial(activeMaterial.id)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#C42812] dark:text-[#F87171] border border-zinc-200 dark:border-zinc-700 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                          Delete
                        </button>
                      )}
                  </div>

                  <p className="text-sm font-medium text-zinc-700 dark:text-zinc-200 leading-relaxed">
                    {activeMaterial.summary}
                  </p>

                  <div className="text-xs text-zinc-600 dark:text-zinc-400 border-t border-b border-zinc-100 dark:border-zinc-800 py-3">
                    <span className="font-semibold text-zinc-900 dark:text-zinc-100">
                      Accommodated Learning Styles:{' '}
                    </span>
                    {activeMaterial.learningStyles.join(' · ')}
                  </div>

                  <div className="text-sm text-zinc-800 dark:text-zinc-200 leading-relaxed whitespace-pre-wrap">
                    {activeMaterial.content}
                  </div>

                  {(() => {
                    const safeHref = getSafeHref(activeMaterial.mediaUrl);
                    if (!safeHref) return null;
                    return (
                      <div className="pt-3 border-t border-zinc-200 dark:border-zinc-800">
                        <a
                          href={safeHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#2DB84B] hover:bg-[#1E8A36] rounded-lg transition-colors"
                        >
                          <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                          Open Video / Resource Link (HTTPS)
                        </a>
                      </div>
                    );
                  })()}
                </>
              ) : (
                <div className="py-16 text-center space-y-2 text-zinc-500 dark:text-zinc-400">
                  <BookOpen className="w-8 h-8 mx-auto opacity-60" aria-hidden="true" />
                  <p className="text-sm font-medium">Select a learning material to read.</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Create & Contribute Learning Material Studio */}
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-6 lg:p-8 space-y-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-zinc-200 dark:border-zinc-800 pb-5">
            <div className="space-y-1.5 max-w-2xl">
              <p className="text-xs font-bold tracking-wide uppercase text-[#E8341A] dark:text-[#F5C518]">
                Create & Contribute Studio
              </p>
              <h3 className="text-xl sm:text-2xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50">
                Scan & upload any media type—or generate with AI
              </h3>
              <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-300">
                Supports images, PDFs, audio, video, docs/slides/spreadsheets, text/CSV/Markdown,
                e-books, 3D/interactive files, and archives (max 8 MB). Only clean accessible text,
                metadata, and safe HTTPS links are stored—never raw binary files.
              </p>
            </div>

            {!isRegisteredProvider && (
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {!user && (
                  <button
                    type="button"
                    onClick={() => void signInWithGoogle()}
                    className="px-3.5 py-2 text-xs font-semibold text-zinc-800 dark:text-zinc-100 bg-[#FAF9F7] dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-700 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-700 transition-colors cursor-pointer"
                  >
                    Sign In
                  </button>
                )}
                <button
                  type="button"
                  onClick={onJumpToProviders}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-zinc-900 dark:bg-[#E8341A] hover:bg-[#E8341A] dark:hover:bg-[#C42812] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Register as Provider to Publish
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            )}
          </div>

          {/* Source Type Tabs */}
          <div className="flex flex-wrap gap-2">
            {MATERIAL_SOURCE_OPTIONS.map((opt) => {
              const Icon = getSourceIcon(opt.id);
              const active = creatorMode === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handleModeSwitch(opt.id)}
                  className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#E8341A] text-white border-[#E8341A]'
                      : 'bg-[#FAF9F7] dark:bg-zinc-800 text-zinc-800 dark:text-zinc-100 border-zinc-200 dark:border-zinc-700 hover:border-zinc-400'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                  {opt.shortLabel}
                </button>
              );
            })}
          </div>

          {studioError && (
            <div className="p-3.5 rounded-lg border border-[#E8341A]/40 bg-[#E8341A]/5 text-xs font-medium text-[#C42812] dark:text-[#F87171]">
              {studioError}
            </div>
          )}
          {studioMessage && (
            <div className="p-3.5 rounded-lg border border-[#2DB84B]/40 bg-[#2DB84B]/10 text-xs font-medium text-[#1E8A36] dark:text-[#4ADE80]">
              {studioMessage}
            </div>
          )}

          {/* Mode-Specific Generator / Uploader */}
          {creatorMode === 'ai_generated' && (
            <div className="p-5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-[#FAF9F7] dark:bg-zinc-950 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
                <div className="md:col-span-6">
                  <label
                    htmlFor="ai-topic-input"
                    className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1"
                  >
                    Lesson Topic to Generate
                  </label>
                  <input
                    id="ai-topic-input"
                    type="text"
                    maxLength={240}
                    value={aiTopic}
                    onChange={(e) => setAiTopic(e.target.value)}
                    placeholder="e.g., How photosynthesis works for visual learners aged 9"
                    className="w-full px-3.5 py-2.5 text-sm bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 rounded-lg text-zinc-900 dark:text-zinc-100 focus:border-[#E8341A] focus:outline-none"
                  />
                </div>
                <div className="md:col-span-3">
                  <label
                    htmlFor="ai-method-select"
                    className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1"
                  >
                    Pedagogical Method
                  </label>
                  <select
                    id="ai-method-select"
                    value={studyMethod}
                    onChange={(e) => setStudyMethod(e.target.value)}
                    className="w-full px-3 py-2.5 text-xs font-semibold bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 rounded-lg text-zinc-900 dark:text-zinc-100"
                  >
                    {STUDY_METHODS.map((m) => (
                      <option key={m.id} value={m.name}>
                        {m.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="md:col-span-3">
                  <button
                    type="button"
                    disabled={isProcessing}
                    onClick={() => void handleGenerateAI()}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-zinc-900 dark:bg-[#2DB84B] hover:bg-[#2DB84B] dark:hover:bg-[#1E8A36] disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                  >
                    {isProcessing ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                        Generating...
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-4 h-4" aria-hidden="true" />
                        Generate Draft
                      </>
                    )}
                  </button>
                </div>
              </div>
              <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                Active curriculum context: <strong className="text-zinc-700 dark:text-zinc-200">{draftTrack.curriculumScope}</strong>
              </p>
            </div>
          )}

          {creatorMode !== 'ai_generated' && (
            <div className="p-5 rounded-xl border border-dashed border-zinc-300 dark:border-zinc-700 bg-[#FAF9F7] dark:bg-zinc-950 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <p className="text-sm font-bold text-zinc-900 dark:text-zinc-50">
                    Scan or Upload Any Media File (Images, PDF, Video, Audio, Docs, Slides, E-Books, Archives & More)
                  </p>
                  <p className="text-xs text-zinc-600 dark:text-zinc-400">
                    Max 8 MB. Native scanning extracts images, PDFs, audio, video, and text/CSV/MD
                    directly; office/binary containers generate a structured companion study guide.
                    {scanFileName && (
                      <span className="font-semibold text-zinc-900 dark:text-zinc-100">
                        {' '}
                        Last file: {scanFileName}
                      </span>
                    )}
                  </p>
                </div>
                <label className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-zinc-900 dark:bg-[#E8341A] hover:bg-[#E8341A] dark:hover:bg-[#C42812] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer">
                  {isProcessing ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                      Processing...
                    </>
                  ) : (
                    <>
                      <Upload className="w-4 h-4" aria-hidden="true" />
                      Choose Any Media File
                    </>
                  )}
                  <input
                    type="file"
                    accept="*/*"
                    disabled={isProcessing}
                    onChange={(e) => void handleScanUpload(e)}
                    className="sr-only"
                  />
                </label>
              </div>
              <div>
                <label
                  htmlFor="scan-user-notes"
                  className="block text-[11px] font-semibold text-zinc-600 dark:text-zinc-400 mb-1"
                >
                  Optional Context / Notes (helpful for slide decks, spreadsheets, e-books, 3D, or archives)
                </label>
                <input
                  id="scan-user-notes"
                  type="text"
                  maxLength={1500}
                  value={scanUserNotes}
                  onChange={(e) => setScanUserNotes(e.target.value)}
                  placeholder="Describe what learners should focus on in this uploaded media file..."
                  className="w-full px-3 py-2 text-xs bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 rounded-lg text-zinc-900 dark:text-zinc-100 focus:border-[#E8341A] focus:outline-none"
                />
              </div>
            </div>
          )}

          {/* Shared Editable Metadata & Content Form */}
          <form onSubmit={(e) => void handlePublish(e)} className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="md:col-span-2">
                <label
                  htmlFor="mat-title"
                  className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1"
                >
                  Material Title
                </label>
                <input
                  id="mat-title"
                  type="text"
                  required
                  maxLength={140}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Enter a clear, descriptive title"
                  className="w-full px-3.5 py-2 text-sm bg-[#FAF9F7] dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-700 rounded-lg text-zinc-900 dark:text-zinc-100 focus:border-[#E8341A] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="mat-subject"
                  className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1"
                >
                  Subject
                </label>
                <select
                  id="mat-subject"
                  value={subjectId}
                  onChange={(e) => setSubjectId(e.target.value)}
                  className="w-full px-3 py-2 text-xs font-semibold bg-[#FAF9F7] dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-700 rounded-lg text-zinc-900 dark:text-zinc-100"
                >
                  {SUBJECT_CATALOG.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="mat-duration"
                  className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1"
                >
                  Duration (Minutes)
                </label>
                <input
                  id="mat-duration"
                  type="number"
                  min={1}
                  max={300}
                  value={durationMinutes}
                  onChange={(e) =>
                    setDurationMinutes(Math.max(1, Math.min(300, Number(e.target.value) || 20)))
                  }
                  className="w-full px-3 py-2 text-sm tabular-nums bg-[#FAF9F7] dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-700 rounded-lg text-zinc-900 dark:text-zinc-100 focus:border-[#E8341A] focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label
                  htmlFor="mat-stage"
                  className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1"
                >
                  Age / Education Stage
                </label>
                <input
                  id="mat-stage"
                  type="text"
                  maxLength={80}
                  value={stageScope}
                  onChange={(e) => setStageScope(e.target.value)}
                  placeholder="e.g., Primary · Middle (Ages 6–14)"
                  className="w-full px-3.5 py-2 text-sm bg-[#FAF9F7] dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-700 rounded-lg text-zinc-900 dark:text-zinc-100 focus:border-[#E8341A] focus:outline-none"
                />
              </div>

              <div className="md:col-span-2">
                <label
                  htmlFor="mat-source-label"
                  className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1"
                >
                  Source Citation / Origin
                </label>
                <input
                  id="mat-source-label"
                  type="text"
                  maxLength={120}
                  value={sourceLabel}
                  onChange={(e) => setSourceLabel(e.target.value)}
                  placeholder="e.g., Scanned Printed Workbook or Self-Authored Lecture"
                  className="w-full px-3.5 py-2 text-sm bg-[#FAF9F7] dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-700 rounded-lg text-zinc-900 dark:text-zinc-100 focus:border-[#E8341A] focus:outline-none"
                />
              </div>
            </div>

            {(creatorMode === 'video' ||
              creatorMode === 'audio' ||
              creatorMode === 'interactive_media' ||
              creatorMode === 'other_media') && (
              <div>
                <label
                  htmlFor="mat-video-url"
                  className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1"
                >
                  Optional External Resource URL (HTTPS only)
                </label>
                <input
                  id="mat-video-url"
                  type="url"
                  maxLength={500}
                  value={mediaUrl}
                  onChange={(e) => setMediaUrl(e.target.value)}
                  placeholder="https://example.org/resource"
                  className="w-full px-3.5 py-2 text-sm bg-[#FAF9F7] dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-700 rounded-lg text-zinc-900 dark:text-zinc-100 focus:border-[#E8341A] focus:outline-none"
                />
              </div>
            )}

            <div>
              <label
                htmlFor="mat-summary"
                className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1"
              >
                Brief Summary
              </label>
              <input
                id="mat-summary"
                type="text"
                required
                maxLength={600}
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                placeholder="One or two sentences explaining what learners will master"
                className="w-full px-3.5 py-2 text-sm bg-[#FAF9F7] dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-700 rounded-lg text-zinc-900 dark:text-zinc-100 focus:border-[#E8341A] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="mat-content"
                className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1"
              >
                Full Learning Content / Notes
              </label>
              <textarea
                id="mat-content"
                required
                rows={6}
                maxLength={8000}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Write, paste, scan, or generate the complete accessible study text..."
                className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F7] dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-700 rounded-lg text-zinc-900 dark:text-zinc-100 focus:border-[#E8341A] focus:outline-none"
              />
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                Learning Styles Accommodated (select 1 or more)
              </p>
              <div className="flex flex-wrap gap-2">
                {LEARNING_STYLES.map((style) => {
                  const selected = selectedStyles.includes(style.id);
                  return (
                    <button
                      key={style.id}
                      type="button"
                      onClick={() => toggleStyle(style.id)}
                      aria-pressed={selected}
                      className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
                        selected
                          ? 'bg-zinc-900 dark:bg-[#F5C518] text-white dark:text-zinc-950 border-zinc-900 dark:border-[#F5C518]'
                          : 'bg-[#FAF9F7] dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border-zinc-200 dark:border-zinc-700 hover:border-zinc-400'
                      }`}
                    >
                      {style.id}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-zinc-100 dark:border-zinc-800">
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                {isRegisteredProvider
                  ? `Publishing as ${providerApplication?.fullName} · Teacher / Tutor Provider`
                  : user
                  ? 'Register in the Provider Hub below to publish to the shared library.'
                  : 'Preview mode: saves locally until you sign in and register as a provider.'}
              </p>
              <button
                type="submit"
                disabled={isPublishing}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#2DB84B] hover:bg-[#1E8A36] disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {isPublishing ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                    Publishing...
                  </>
                ) : (
                  'Publish Learning Material'
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
