import { GoogleGenAI } from '@google/genai';
import type { IncomingMessage, ServerResponse } from 'node:http';

export type BookAssistCategory =
  | ''
  | 'Fiction'
  | 'Non-fiction'
  | 'Science'
  | 'History'
  | 'Poetry';

export interface BookAssistRequestPayload {
  title: string;
  author?: string;
  classification?: 'general' | 'academic';
  generalType?: 'original' | 'translated';
  educationLevel?: 'School' | 'College' | 'University' | 'Professional';
}

export interface BookAssistResult {
  correctedTitle: string;
  suggestedAuthor: string;
  suggestedAuthorNative: string;
  suggestedAuthorLanguage: string;
  suggestedCategory: BookAssistCategory;
  suggestedSubject: string;
  confidence: 'high' | 'medium' | 'low';
  note: string;
}

const ALLOWED_CATEGORIES: readonly Exclude<BookAssistCategory, ''>[] = [
  'Fiction',
  'Non-fiction',
  'Science',
  'History',
  'Poetry',
];

const MODEL_ID = 'gemini-3.5-flash-lite';
const DEFAULT_SUPABASE_URL = 'https://kumcyuhvjnzppxjoetnz.supabase.co';
const DEFAULT_SUPABASE_ANON_KEY = 'sb_publishable_oAX-TA1CtFkCqspxmtFF3w_jkwJD4pK';

// Simple per-instance sliding window limiter to protect free-tier quota
const rateLimitBuckets = new Map<string, number[]>();
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 15;

const checkRateLimit = (key: string): boolean => {
  const now = Date.now();
  const timestamps = (rateLimitBuckets.get(key) || []).filter(
    (ts) => now - ts < RATE_LIMIT_WINDOW_MS,
  );
  if (timestamps.length >= RATE_LIMIT_MAX_REQUESTS) {
    rateLimitBuckets.set(key, timestamps);
    return false;
  }
  timestamps.push(now);
  rateLimitBuckets.set(key, timestamps);
  return true;
};

const readJsonBody = async (req: IncomingMessage & { body?: unknown }): Promise<unknown> => {
  if (req.body !== undefined && req.body !== null) {
    if (typeof req.body === 'string') {
      return JSON.parse(req.body);
    }
    return req.body;
  }

  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }
  const raw = Buffer.concat(chunks).toString('utf8').trim();
  if (!raw) return {};
  return JSON.parse(raw);
};

const sendJson = (res: ServerResponse, statusCode: number, data: unknown) => {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(data));
};

const verifySupabaseBearerToken = async (
  authHeader: string | string[] | undefined,
  env: Record<string, string | undefined>,
): Promise<string | null> => {
  const raw = Array.isArray(authHeader) ? authHeader[0] : authHeader;
  if (!raw || !raw.startsWith('Bearer ')) return null;
  const token = raw.slice('Bearer '.length).trim();
  if (!token) return null;

  const supabaseUrl = env.VITE_SUPABASE_URL || env.SUPABASE_URL || DEFAULT_SUPABASE_URL;
  const supabaseKey =
    env.VITE_SUPABASE_ANON_KEY || env.SUPABASE_ANON_KEY || DEFAULT_SUPABASE_ANON_KEY;

  try {
    const resp = await fetch(`${supabaseUrl}/auth/v1/user`, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
        apikey: supabaseKey,
      },
    });
    if (!resp.ok) return null;
    const userData = (await resp.json()) as { id?: string };
    return userData?.id || null;
  } catch {
    return null;
  }
};

const sanitizeCategory = (value: unknown): BookAssistCategory => {
  if (typeof value === 'string') {
    const exact = ALLOWED_CATEGORIES.find((cat) => cat.toLowerCase() === value.trim().toLowerCase());
    if (exact) return exact;
  }
  return '';
};

const sanitizeConfidence = (value: unknown): 'high' | 'medium' | 'low' => {
  if (value === 'high' || value === 'medium' || value === 'low') return value;
  return 'low';
};

export async function runBookAssist(
  payload: BookAssistRequestPayload,
  apiKey: string,
): Promise<BookAssistResult> {
  const cleanTitle = (payload.title || '').trim().slice(0, 160);
  const cleanAuthor = (payload.author || '').trim().slice(0, 120);
  const classification = payload.classification === 'academic' ? 'academic' : 'general';
  const generalType = payload.generalType === 'translated' ? 'translated' : 'original';

  const ai = new GoogleGenAI({ apiKey });

  const promptLines = [
    `Book title entered by user: "${cleanTitle}"`,
    cleanAuthor ? `Author/editor entered by user: "${cleanAuthor}"` : 'Author/editor entered by user: (blank)',
    `Book track: ${classification}`,
    classification === 'general'
      ? `Copy type: ${generalType}`
      : `Education level: ${payload.educationLevel || 'unspecified'}`,
  ];

  const interaction = await ai.interactions.create({
    model: MODEL_ID,
    store: false,
    system_instruction: [
      'You assist readers listing physical books on BookCircle.',
      'Your job is strictly lightweight metadata cleanup and identification:',
      '1. correctedTitle: Fix clear spelling typos and restore proper book title capitalization. Preserve Bengali/non-English titles in their script unless correcting a typo. If the title is unrecognizable, return the cleaned-up input as-is—never swap it for an unrelated famous book.',
      '2. suggestedAuthor: Return the universal English / Romanized author name (e.g. "Humayun Ahmed", "Haruki Murakami", "Paulo Coelho") only if confident. If uncertain, return "". Never invent an author.',
      '3. suggestedAuthorNative: For non-English authors (e.g. Bengali "হুমায়ূন আহমেদ", Japanese "村上春樹"), return the author name in their original script if known; for native-English authors or if unsure, return "".',
      '4. suggestedAuthorLanguage: 2-letter ISO code of suggestedAuthorNative (e.g. "bn", "ja", "zh", "ko", "ar", "hi") or "" if English/unsure.',
      '5. suggestedCategory: Choose the single best parent category from: Fiction, Non-fiction, Science, History, Poetry (or "" if genuinely unsure). Map specific sub-genres to their parent category (e.g. Horror, Thriller, Mystery, Romance, Fantasy, Drama -> Fiction; Biography, Memoir, Self-Help, Philosophy, Essays -> Non-fiction; Physics/Math/Biology/Tech -> Science). Academic textbooks default to Non-fiction or Science if clearly scientific.',
      '6. suggestedSubject: For academic textbooks, suggest a short subject name (e.g. Physics, Calculus, Economics) if clear; otherwise return "".',
      '7. confidence: Use "high" only when you clearly recognize the book, "medium" for likely matches or typo-only cleanup, and "low" when unsure.',
      '8. note: Brief 5-12 word explanation of what was fixed or suggested.',
    ].join('\n'),
    input: promptLines.join('\n'),
    response_format: {
      type: 'text',
      mime_type: 'application/json',
      schema: {
        type: 'object',
        properties: {
          correctedTitle: { type: 'string' },
          suggestedAuthor: { type: 'string' },
          suggestedAuthorNative: { type: 'string' },
          suggestedAuthorLanguage: { type: 'string' },
          suggestedCategory: {
            type: 'string',
            enum: ['Fiction', 'Non-fiction', 'Science', 'History', 'Poetry', ''],
          },
          suggestedSubject: { type: 'string' },
          confidence: {
            type: 'string',
            enum: ['high', 'medium', 'low'],
          },
          note: { type: 'string' },
        },
        required: [
          'correctedTitle',
          'suggestedAuthor',
          'suggestedAuthorNative',
          'suggestedAuthorLanguage',
          'suggestedCategory',
          'confidence',
          'note',
        ],
      },
    },
  });

  const rawText = (interaction.output_text || '').trim();
  if (!rawText) {
    throw new Error('Empty response from Gemini API.');
  }

  const parsed = JSON.parse(rawText) as Partial<BookAssistResult>;
  return {
    correctedTitle:
      typeof parsed.correctedTitle === 'string' && parsed.correctedTitle.trim()
        ? parsed.correctedTitle.trim().slice(0, 160)
        : cleanTitle,
    suggestedAuthor:
      typeof parsed.suggestedAuthor === 'string' ? parsed.suggestedAuthor.trim().slice(0, 120) : '',
    suggestedAuthorNative:
      typeof parsed.suggestedAuthorNative === 'string'
        ? parsed.suggestedAuthorNative.trim().slice(0, 120)
        : '',
    suggestedAuthorLanguage:
      typeof parsed.suggestedAuthorLanguage === 'string'
        ? parsed.suggestedAuthorLanguage.trim().toLowerCase().slice(0, 8)
        : '',
    suggestedCategory: sanitizeCategory(parsed.suggestedCategory),
    suggestedSubject:
      typeof parsed.suggestedSubject === 'string' ? parsed.suggestedSubject.trim().slice(0, 100) : '',
    confidence: sanitizeConfidence(parsed.confidence),
    note:
      typeof parsed.note === 'string' && parsed.note.trim()
        ? parsed.note.trim().slice(0, 160)
        : 'Checked title and author details.',
  };
}

export async function handleBookAssistHttpRequest(
  req: IncomingMessage & { body?: unknown },
  res: ServerResponse,
  envOverride?: Record<string, string | undefined>,
): Promise<void> {
  const env = envOverride || process.env;

  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    res.end();
    return;
  }

  if (req.method !== 'POST') {
    sendJson(res, 405, { error: 'Method not allowed. Use POST.' });
    return;
  }

  const apiKey = (env.GEMINI_API_KEY || '').trim();
  if (!apiKey) {
    sendJson(res, 503, {
      error: 'Auto Fill is not configured yet (missing GEMINI_API_KEY). You can still enter details manually.',
      code: 'MISSING_API_KEY',
    });
    return;
  }

  // Require verified Supabase user in production; allow local dev demo header outside production
  const userId = await verifySupabaseBearerToken(req.headers.authorization, env);
  const isDevEnvironment = env.NODE_ENV !== 'production';
  const hasDevDemoHeader = req.headers['x-bookcircle-dev-demo'] === '1';

  if (!userId && !(isDevEnvironment && hasDevDemoHeader)) {
    sendJson(res, 401, { error: 'Please sign in to use Auto Fill.' });
    return;
  }

  const forwardedFor = req.headers['x-forwarded-for'];
  const clientIp = Array.isArray(forwardedFor)
    ? forwardedFor[0]
    : (forwardedFor || req.socket?.remoteAddress || 'unknown').split(',')[0].trim();
  const rateLimitKey = userId || `dev:${clientIp}`;

  if (!checkRateLimit(rateLimitKey)) {
    sendJson(res, 429, {
      error: 'Too many Auto Fill requests right now. Please wait a moment and try again.',
    });
    return;
  }

  let body: BookAssistRequestPayload;
  try {
    body = (await readJsonBody(req)) as BookAssistRequestPayload;
  } catch {
    sendJson(res, 400, { error: 'Invalid JSON request payload.' });
    return;
  }

  const title = typeof body?.title === 'string' ? body.title.trim() : '';
  if (title.length < 3) {
    sendJson(res, 400, { error: 'Please enter at least 3 characters of the book title first.' });
    return;
  }

  try {
    const suggestion = await runBookAssist(body, apiKey);
    sendJson(res, 200, suggestion);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Auto Fill request failed.';
    const status = message.toLowerCase().includes('quota') || message.includes('429') ? 429 : 502;
    sendJson(res, status, {
      error:
        status === 429
          ? 'Free AI quota reached for now. Please fill details manually or try again later.'
          : 'Could not reach the book assistant right now. You can enter details manually.',
    });
  }
}

export default async function handler(req: IncomingMessage & { body?: unknown }, res: ServerResponse) {
  await handleBookAssistHttpRequest(req, res, process.env);
}
