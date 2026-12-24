import express from 'express';
import dotenv from 'dotenv';
import fs from 'node:fs';
import path from 'node:path';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

app.use(express.json({ limit: '14mb' }));

const ALLOWED_SCAN_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'application/pdf',
]);

const ALLOWED_LEARNING_STYLES = [
  'Visual',
  'Auditory',
  'Reading/Writing',
  'Kinesthetic',
  'Social',
  'Solitary',
  'Logical',
  'Multimodal',
];

const ALLOWED_MATERIAL_KINDS = new Set([
  'scanned_print',
  'pdf_upload',
  'video',
  'audio',
  'document_slides',
  'interactive_media',
  'other_media',
  'ai_generated',
]);

const NATIVE_IMAGE_MIMES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/heic',
  'image/heif',
]);

const NATIVE_AUDIO_MIMES = new Set([
  'audio/mpeg',
  'audio/mp3',
  'audio/wav',
  'audio/x-wav',
  'audio/ogg',
  'audio/aac',
  'audio/flac',
  'audio/mp4',
  'audio/m4a',
  'audio/x-m4a',
  'audio/webm',
]);

const NATIVE_VIDEO_MIMES = new Set([
  'video/mp4',
  'video/webm',
  'video/quicktime',
  'video/ogg',
  'video/mpeg',
  'video/3gpp',
]);

const TEXT_MIMES = new Set([
  'text/plain',
  'text/markdown',
  'text/csv',
  'text/tab-separated-values',
  'text/html',
  'text/xml',
  'text/rtf',
  'application/json',
  'application/xml',
  'application/rtf',
  'image/svg+xml',
]);

const TEXT_EXTENSIONS = new Set([
  '.txt',
  '.md',
  '.csv',
  '.tsv',
  '.html',
  '.htm',
  '.xml',
  '.json',
  '.yaml',
  '.yml',
  '.rtf',
  '.svg',
  '.srt',
  '.vtt',
  '.tex',
  '.bib',
]);

function normalizeMimeForModel(mime: string): string {
  if (mime === 'audio/mp3') return 'audio/mpeg';
  if (mime === 'audio/x-wav') return 'audio/wav';
  if (mime === 'audio/m4a' || mime === 'audio/x-m4a') return 'audio/mp4';
  return mime;
}

function getFileExtension(name: string): string {
  const idx = name.lastIndexOf('.');
  return idx >= 0 ? name.slice(idx).toLowerCase() : '';
}

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

function cleanText(val: unknown, maxLen: number): string {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, maxLen);
}

function isValidBase64Payload(data: unknown, maxChars = 11_000_000): data is string {
  if (typeof data !== 'string') return false;
  if (data.length < 4 || data.length > maxChars) return false;
  return /^[A-Za-z0-9+/=]+$/.test(data);
}

function extractJsonObject(raw: string | undefined): Record<string, unknown> {
  if (!raw) throw new Error('The AI service returned an empty response.');
  const trimmed = raw.trim();
  const parsed = JSON.parse(trimmed) as unknown;
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new Error('Expected a structured JSON object from the AI service.');
  }
  return parsed as Record<string, unknown>;
}

function mapApiError(error: unknown): { status: number; message: string } {
  const rawMessage = error instanceof Error ? error.message : String(error);
  if (rawMessage.includes('API_KEY_INVALID') || rawMessage.includes('PERMISSION_DENIED') || rawMessage.includes('403')) {
    return {
      status: 503,
      message: 'Please check your GEMINI_API_KEY in Settings > Secrets and try again.',
    };
  }
  if (rawMessage.includes('RESOURCE_EXHAUSTED') || rawMessage.includes('429')) {
    return {
      status: 429,
      message: 'AI generation quota is temporarily reached. Please wait a moment and try again.',
    };
  }
  return {
    status: 500,
    message: rawMessage || 'Unable to process this request right now.',
  };
}

// 1. Generate AI Learning Material
app.post('/api/materials/generate', async (req, res) => {
  const ai = getGeminiClient();
  if (!ai) {
    res.status(503).json({
      error: 'GEMINI_API_KEY is not configured. Please add it in Settings > Secrets to generate AI learning materials.',
    });
    return;
  }

  const topic = cleanText(req.body?.topic, 240);
  const subjectName = cleanText(req.body?.subjectName, 100) || 'General Studies';
  const stageScope = cleanText(req.body?.stageScope, 80) || 'All Ages (3+)';
  const studyMethod = cleanText(req.body?.studyMethod, 80) || 'Inquiry & Problem-Based';
  const curriculumScope = cleanText(req.body?.curriculumScope, 240) || 'AlleStar Universal Synthesis';
  const rawStyles = Array.isArray(req.body?.learningStyles) ? req.body.learningStyles : [];
  const learningStyles = rawStyles
    .filter((s: unknown): s is string => typeof s === 'string' && ALLOWED_LEARNING_STYLES.includes(s))
    .slice(0, 8);
  const activeStyles = learningStyles.length > 0 ? learningStyles : ['Multimodal'];

  if (topic.length < 3) {
    res.status(400).json({ error: 'Please enter a topic of at least 3 characters.' });
    return;
  }

  try {
    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      store: false,
      system_instruction:
        'You are an inclusive educator designing clear, accessible, sans-serif-friendly distance learning material for AlleStudia (ages 3 to adult). Adapt the content genuinely to the requested learning style(s), curriculum(s), and pedagogical method. Note that IB high school programs consist of both DP (Diploma Programme) and CP (Career-related Programme). Write plain, warm, accurate prose with zero jargon or meta-commentary. Keep the lesson body between 250 and 650 words.',
      input: `Create a structured distance learning lesson.\nTopic: ${topic}\nSubject: ${subjectName}\nStage/Age Scope: ${stageScope}\nCurriculum / Combination: ${curriculumScope}\nPedagogical Method: ${studyMethod}\nLearning Styles to Accommodate: ${activeStyles.join(', ')}`,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            title: { type: 'string', description: 'Clear concise lesson title (under 110 chars).' },
            summary: { type: 'string', description: '2-sentence plain-language overview (under 400 chars).' },
            content: {
              type: 'string',
              description: 'Full structured lesson content formatted with clear headings/bullets as plain text adapted to the chosen learning styles.',
            },
            durationMinutes: {
              type: 'integer',
              description: 'Estimated study time in minutes between 10 and 90.',
            },
            recommendedStyles: {
              type: 'array',
              items: { type: 'string' },
              description: 'Subset of Visual, Auditory, Reading/Writing, Kinesthetic, Social, Solitary, Logical, Multimodal.',
            },
          },
          required: ['title', 'summary', 'content', 'durationMinutes', 'recommendedStyles'],
        },
      },
    });

    const data = extractJsonObject(interaction.output_text);
    const title = cleanText(data.title, 140) || topic.slice(0, 140);
    const summary = cleanText(data.summary, 600) || `Generated lesson covering ${topic}.`;
    const content = cleanText(data.content, 8000);
    const durationRaw = Number(data.durationMinutes);
    const durationMinutes = Number.isFinite(durationRaw)
      ? Math.min(300, Math.max(5, Math.round(durationRaw)))
      : 25;
    const rawRec = Array.isArray(data.recommendedStyles) ? data.recommendedStyles : [];
    const recommendedStyles = rawRec
      .filter((s: unknown): s is string => typeof s === 'string' && ALLOWED_LEARNING_STYLES.includes(s))
      .slice(0, 8);

    res.json({
      title,
      summary,
      content,
      durationMinutes,
      learningStyles: recommendedStyles.length > 0 ? recommendedStyles : activeStyles,
    });
  } catch (error) {
    const mapped = mapApiError(error);
    res.status(mapped.status).json({ error: mapped.message });
  }
});

// 2. Scan / Upload All Types of Learning Media
app.post('/api/materials/scan', async (req, res) => {
  const ai = getGeminiClient();
  if (!ai) {
    res.status(503).json({
      error: 'GEMINI_API_KEY is not configured. Please add it in Settings > Secrets to scan and analyze uploaded media.',
    });
    return;
  }

  const rawMime = cleanText(req.body?.mimeType, 120).toLowerCase() || 'application/octet-stream';
  const fileName = cleanText(req.body?.fileName, 160) || 'uploaded-media';
  const base64Data = req.body?.base64Data;
  const userNotes = cleanText(req.body?.userNotes, 1500);
  const rawKind = cleanText(req.body?.materialKind, 40);
  const materialKind = ALLOWED_MATERIAL_KINDS.has(rawKind) ? rawKind : 'other_media';
  const fileExt = getFileExtension(fileName);

  const isTextFormat = TEXT_MIMES.has(rawMime) || TEXT_EXTENSIONS.has(fileExt);
  const isNativePdf = rawMime === 'application/pdf' || fileExt === '.pdf';
  const isNativeImage = NATIVE_IMAGE_MIMES.has(rawMime);
  const isNativeAudio = NATIVE_AUDIO_MIMES.has(rawMime);
  const isNativeVideo = NATIVE_VIDEO_MIMES.has(rawMime);

  if (!isValidBase64Payload(base64Data)) {
    res.status(400).json({
      error: 'Invalid or oversized file payload. Keep uploaded media scans under 8 MB.',
    });
    return;
  }

  const approxBytes = Math.round((base64Data.length * 3) / 4);
  const sizeLabel =
    approxBytes >= 1024 * 1024
      ? `${(approxBytes / (1024 * 1024)).toFixed(2)} MB`
      : `${Math.max(1, Math.round(approxBytes / 1024))} KB`;

  try {
    let inputPayload: unknown;
    let scanMode: 'native_multimodal' | 'decoded_text' | 'metadata_guide' = 'metadata_guide';

    if (isNativePdf || isNativeImage || isNativeAudio || isNativeVideo) {
      scanMode = 'native_multimodal';
      const normalizedMime = isNativePdf ? 'application/pdf' : normalizeMimeForModel(rawMime);
      const blockType = isNativePdf
        ? 'document'
        : isNativeImage
        ? 'image'
        : isNativeAudio
        ? 'audio'
        : 'video';
      inputPayload = [
        {
          type: blockType,
          mime_type: normalizedMime,
          data: base64Data,
        },
        {
          type: 'text',
          text: `Digitize and transcribe/summarize this uploaded ${blockType} learning resource named "${fileName}" (${sizeLabel}, category: ${materialKind}).${userNotes ? ` Provider notes: ${userNotes}` : ''} Return a clear title, concise summary, clean accessible study content/transcript, estimated study minutes, and best-fitting learning styles from: Visual, Auditory, Reading/Writing, Kinesthetic, Social, Solitary, Logical, Multimodal.`,
        },
      ];
    } else if (isTextFormat) {
      scanMode = 'decoded_text';
      const decoded = Buffer.from(base64Data, 'base64').toString('utf8').slice(0, 24000);
      inputPayload = `Organize this uploaded text/document learning resource into an accessible AlleStudia lesson.\nFile name: ${fileName} (${rawMime}, ${sizeLabel})\n${userNotes ? `Provider notes: ${userNotes}\n` : ''}Raw extracted text:\n${decoded}`;
    } else {
      scanMode = 'metadata_guide';
      inputPayload = `A provider uploaded a learning resource whose binary container format cannot be directly decoded inline (${fileName}, MIME type: ${rawMime}, size: ${sizeLabel}, category: ${materialKind}).${userNotes ? ` Provider notes/description: ${userNotes}` : ''}\nCreate an honest, transparent study companion card & structured guide based strictly on the file name, format, and provider notes. Explicitly note in the content that direct binary parsing for this file format was not performed inline, and include a study checklist explaining how learners can engage with this ${rawMime || fileExt} resource (e.g., Office slides, spreadsheet, e-book, archive, 3D model, CAD, or interactive package). Do NOT fabricate contents that are not in the filename or provider notes.`;
    }

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      store: false,
      system_instruction:
        'You organize uploaded learning media of all types (images, PDFs, audio, video, text, slides, spreadsheets, e-books, archives, 3D/interactive files) into clean, accessible sans-serif-friendly study resources for AlleStudia (ages 3 to adult). Extract accurately without inventing hidden facts. Match learning styles honestly.',
      input: inputPayload as string,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            title: { type: 'string' },
            summary: { type: 'string' },
            content: { type: 'string' },
            durationMinutes: { type: 'integer' },
            recommendedStyles: {
              type: 'array',
              items: { type: 'string' },
            },
          },
          required: ['title', 'summary', 'content', 'durationMinutes', 'recommendedStyles'],
        },
      },
    });

    const data = extractJsonObject(interaction.output_text);
    const title = cleanText(data.title, 140) || fileName;
    const summary = cleanText(data.summary, 600) || `Uploaded media resource: ${fileName} (${sizeLabel}).`;
    const content = cleanText(data.content, 8000);
    const durationRaw = Number(data.durationMinutes);
    const durationMinutes = Number.isFinite(durationRaw)
      ? Math.min(300, Math.max(5, Math.round(durationRaw)))
      : 20;
    const rawRec = Array.isArray(data.recommendedStyles) ? data.recommendedStyles : [];
    const recommendedStyles = rawRec
      .filter((s: unknown): s is string => typeof s === 'string' && ALLOWED_LEARNING_STYLES.includes(s))
      .slice(0, 8);

    res.json({
      title,
      summary,
      content,
      durationMinutes,
      learningStyles: recommendedStyles.length > 0 ? recommendedStyles : ['Multimodal'],
      scanMode,
      detectedMime: rawMime,
      sizeLabel,
    });
  } catch (error) {
    const mapped = mapApiError(error);
    res.status(mapped.status).json({ error: mapped.message });
  }
});

// 3. Scan Provider Certificates (Required High School + Optional University Degree)
app.post('/api/providers/scan-certificate', async (req, res) => {
  const ai = getGeminiClient();
  if (!ai) {
    res.status(503).json({
      error: 'GEMINI_API_KEY is not configured. Please add it in Settings > Secrets to scan certificates automatically.',
    });
    return;
  }

  const mimeType = cleanText(req.body?.mimeType, 80);
  const fileName = cleanText(req.body?.fileName, 140) || 'certificate';
  const certificateType =
    req.body?.certificateType === 'university' ? 'university' : 'high_school';
  const base64Data = req.body?.base64Data;

  if (!ALLOWED_SCAN_MIME_TYPES.has(mimeType)) {
    res.status(400).json({
      error: 'Unsupported certificate format. Please upload a JPG, PNG, WebP image or PDF.',
    });
    return;
  }
  if (!isValidBase64Payload(base64Data)) {
    res.status(400).json({
      error: 'Invalid or oversized certificate file. Keep scans under 4 MB.',
    });
    return;
  }

  try {
    const blockType = mimeType === 'application/pdf' ? 'document' : 'image';
    const label =
      certificateType === 'university'
        ? 'university degree or diploma certificate'
        : 'high school graduation certificate';
    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      store: false,
      system_instruction:
        'You inspect uploaded education certificates for AlleStudia learning material provider onboarding. Providers must submit a high school certificate and may optionally submit a university certificate to unlock higher monthly pay. Extract visible metadata accurately without exposing sensitive national ID numbers or student ID numbers in the summary.',
      input: [
        {
          type: blockType,
          mime_type: mimeType,
          data: base64Data,
        },
        {
          type: 'text',
          text: `Read this scanned ${label} named "${fileName}". Extract holderName, certificateTitle, certificateIssuer, certificateYear, whether it confirms high school completion (highSchoolDetected), age 18+ eligibility (age18PlusDetected), or a university degree/diploma (universityDetected), and write a brief non-sensitive certificateSummary.`,
        },
      ],
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            holderName: { type: 'string' },
            certificateTitle: { type: 'string' },
            certificateIssuer: { type: 'string' },
            certificateYear: { type: 'string' },
            highSchoolDetected: { type: 'boolean' },
            age18PlusDetected: { type: 'boolean' },
            universityDetected: { type: 'boolean' },
            certificateSummary: { type: 'string' },
          },
          required: [
            'holderName',
            'certificateTitle',
            'certificateIssuer',
            'certificateYear',
            'highSchoolDetected',
            'age18PlusDetected',
            'universityDetected',
            'certificateSummary',
          ],
        },
      },
    });

    const data = extractJsonObject(interaction.output_text);
    res.json({
      certificateType,
      holderName: cleanText(data.holderName, 100),
      certificateTitle: cleanText(data.certificateTitle, 140) || 'Uploaded Certificate',
      certificateIssuer: cleanText(data.certificateIssuer, 140) || 'Issuing Institution',
      certificateYear: cleanText(data.certificateYear, 32) || 'Pending Review',
      highSchoolDetected: Boolean(data.highSchoolDetected),
      age18PlusDetected: Boolean(data.age18PlusDetected),
      universityDetected: Boolean(data.universityDetected),
      certificateSummary:
        cleanText(data.certificateSummary, 1200) ||
        `Certificate scan metadata extracted from ${fileName}.`,
    });
  } catch (error) {
    const mapped = mapApiError(error);
    res.status(mapped.status).json({ error: mapped.message });
  }
});

// Mount Vite in dev or static dist in production
async function startServer() {
  if (!isProduction) {
    const { createServer } = await import('vite');
    const vite = await createServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    const indexHtml = path.join(distDir, 'index.html');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`AlleStudia server running on http://localhost:${PORT}`);
  });
}

void startServer();
