export const AVAILABLE_GENRES = [
  'Fiction',
  'Non-fiction',
  'Science',
  'History',
  'Poetry',
  'Mystery & Thriller',
  'Fantasy & Sci-Fi',
  'Biography',
  'Philosophy',
  'Art & Design',
] as const;

export function normalizeSelectableGenres(genres?: string[]): string[] {
  const cleaned = (genres || []).filter((g) => g && g.toLowerCase() !== 'all');
  return cleaned.length > 0 ? cleaned : ['Fiction', 'Non-fiction'];
}
