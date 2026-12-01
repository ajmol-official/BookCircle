/**
 * Normalizes a distance string without duplicating "away" or appending it to "Nearby".
 */
export function formatDistanceLabel(rawDistance?: string | null): string {
  const trimmed = (rawDistance || '').trim();
  if (!trimmed) return 'Nearby';
  const lower = trimmed.toLowerCase();
  if (lower.includes('nearby') || lower.includes('away')) {
    return trimmed;
  }
  return `${trimmed} away`;
}
