import { supabase } from '../lib/supabase';
import type { AcademicEducationLevel, BookClassification, GeneralBookType } from '../types';

export type BookAssistCategory =
  | 'General'
  | 'Fiction'
  | 'Non-fiction'
  | 'Science'
  | 'History'
  | 'Poetry';

export interface BookAssistPayload {
  title: string;
  author?: string;
  classification?: BookClassification;
  generalType?: GeneralBookType;
  educationLevel?: AcademicEducationLevel;
}

export interface BookAssistSuggestion {
  correctedTitle: string;
  suggestedAuthor: string;
  suggestedAuthorNative: string;
  suggestedAuthorLanguage: string;
  suggestedCategory: BookAssistCategory;
  suggestedSubject: string;
  confidence: 'high' | 'medium' | 'low';
  note: string;
}

const MAX_CACHE_ENTRIES = 50;
const bookAssistSessionCache = new Map<string, BookAssistSuggestion>();

const buildCacheKey = (payload: BookAssistPayload): string => {
  const norm = (v?: string) => (v || '').normalize('NFC').trim().toLowerCase();
  return JSON.stringify([
    payload.classification || 'general',
    payload.generalType || 'original',
    payload.educationLevel || '',
    norm(payload.title),
    norm(payload.author),
  ]);
};

export async function requestBookAssist(payload: BookAssistPayload): Promise<BookAssistSuggestion> {
  const cacheKey = buildCacheKey(payload);
  const cached = bookAssistSessionCache.get(cacheKey);
  if (cached) {
    return cached;
  }

  const { data } = await supabase.auth.getSession();
  const accessToken = data?.session?.access_token;

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  };

  if (accessToken) {
    headers.Authorization = `Bearer ${accessToken}`;
  } else if (import.meta.env.DEV) {
    headers['x-bookcircle-dev-demo'] = '1';
  }

  const response = await fetch('/api/book-assist', {
    method: 'POST',
    headers,
    body: JSON.stringify(payload),
  });

  const body = (await response.json().catch(() => null)) as
    | (BookAssistSuggestion & { error?: string })
    | { error?: string }
    | null;

  if (!response.ok) {
    throw new Error(
      body?.error || 'Could not fetch book suggestions right now. Feel free to fill details manually.',
    );
  }

  if (!body || !('correctedTitle' in body)) {
    throw new Error('Unexpected response from book assistant.');
  }

  if (bookAssistSessionCache.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = bookAssistSessionCache.keys().next().value;
    if (oldestKey) bookAssistSessionCache.delete(oldestKey);
  }
  bookAssistSessionCache.set(cacheKey, body);

  return body;
}
