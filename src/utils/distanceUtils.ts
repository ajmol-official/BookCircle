import type { HandoverLocation, User } from '../types';

const USER_SETTINGS_STORAGE_KEY = 'bookcircle_user_settings';

/**
 * Formats a distance or location label without duplicating "away" or appending it to neighborhood/place names.
 */
export function formatDistanceLabel(rawDistance?: string | null): string {
  const trimmed = (rawDistance || '').trim();
  if (!trimmed) return 'Community Copy';
  const lower = trimmed.toLowerCase();
  if (lower.includes('nearby') || lower.includes('away') || lower.includes('community')) {
    return trimmed;
  }
  // Only append "away" when the entire value is a standalone distance (e.g. "0.6 km", "2 mi")
  if (/^\d+(?:\.\d+)?\s*(?:km|mi|m)$/i.test(trimmed)) {
    return `${trimmed} away`;
  }
  return trimmed;
}

const COUNTRY_OR_POSTCODE_TAIL = /^(bangladesh|bd|united kingdom|uk|england|united states|usa|us|india|canada|australia|\d{4,6})$/i;

/**
 * Normalizes a saved handover spot or neighborhood string for compact card display
 * (e.g. keeping "Parkview, Chattogram" intact while trimming noisy street/country segments).
 */
export function formatCardLocationLabel(rawLocation?: string | null): {
  display: string;
  full: string;
} {
  const cleaned = (rawLocation || '').replace(/\s*·\s*\d+(?:\.\d+)?\s*(?:km|mi|m)\s*(?:away)?$/i, '').trim();
  if (!cleaned) {
    return { display: '', full: '' };
  }

  const parts = cleaned
    .split(',')
    .map((p) => p.trim())
    .filter(Boolean);

  if (parts.length <= 2) {
    return { display: parts.join(', '), full: cleaned };
  }

  const trimmedTail = [...parts];
  while (trimmedTail.length > 2 && COUNTRY_OR_POSTCODE_TAIL.test(trimmedTail[trimmedTail.length - 1])) {
    trimmedTail.pop();
  }

  const compact = trimmedTail.slice(-2).join(', ');
  return { display: compact, full: cleaned };
}

function readStoredHandoverLocationsFallback(): HandoverLocation[] | undefined {
  try {
    const raw = localStorage.getItem(USER_SETTINGS_STORAGE_KEY);
    if (!raw) return undefined;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed?.preferredHandoverLocations)) {
      return parsed.preferredHandoverLocations;
    }
  } catch {
    // ignore malformed localStorage
  }
  return undefined;
}

export function saveHandoverLocationsToSettingsStorage(
  locations: HandoverLocation[]
): void {
  try {
    const raw = localStorage.getItem(USER_SETTINGS_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    const next = {
      ...(parsed && typeof parsed === 'object' ? parsed : {}),
      preferredHandoverLocations: locations.slice(0, 2),
    };
    localStorage.setItem(USER_SETTINGS_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // ignore storage quota/serialization errors
  }
}

export function hasValidCoords(
  loc?: { lat?: number; lng?: number } | null
): loc is { lat: number; lng: number } {
  return Boolean(
    loc &&
      typeof loc.lat === 'number' &&
      typeof loc.lng === 'number' &&
      Number.isFinite(loc.lat) &&
      Number.isFinite(loc.lng)
  );
}

/**
 * Great-circle distance between two coordinates in kilometers (Haversine formula).
 */
export function calculateHaversineKm(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

export function formatShortDistanceKm(km: number): string {
  if (!Number.isFinite(km) || km < 0) return '';
  if (km < 0.1) return '0.1 km';
  if (km < 10) return `${km.toFixed(1)} km`;
  return `${Math.round(km)} km`;
}

export function findClosestHandoverSpot(
  ownerLocations: HandoverLocation[],
  viewerLocations: HandoverLocation[]
): {
  ownerSpot: HandoverLocation;
  viewerSpot: HandoverLocation;
  distanceKm: number;
  distanceText: string;
} | null {
  let best: {
    ownerSpot: HandoverLocation;
    viewerSpot: HandoverLocation;
    distanceKm: number;
  } | null = null;

  for (const ownerSpot of ownerLocations) {
    if (!hasValidCoords(ownerSpot)) continue;
    for (const viewerSpot of viewerLocations) {
      if (!hasValidCoords(viewerSpot)) continue;
      const d = calculateHaversineKm(
        viewerSpot.lat,
        viewerSpot.lng,
        ownerSpot.lat,
        ownerSpot.lng
      );
      if (!best || d < best.distanceKm) {
        best = { ownerSpot, viewerSpot, distanceKm: d };
      }
    }
  }

  if (!best) return null;
  return {
    ...best,
    distanceText: formatShortDistanceKm(best.distanceKm),
  };
}

export function resolveViewerHandoverLocations(
  currentUser?: User | null
): HandoverLocation[] {
  if (currentUser?.preferredHandoverLocations !== undefined) {
    return currentUser.preferredHandoverLocations;
  }
  return readStoredHandoverLocationsFallback() ?? [];
}

export interface ResolvedCardLocation {
  label: string;
  fullLabel: string;
  isUnset: boolean;
  isOwnerUnset: boolean;
  distanceKm?: number;
  distanceText?: string;
  spotLabel?: string;
}

/**
 * Single source of truth for Book & Reader card location badges:
 * - Uses the owner's Preferred Handover Locations (top Spot 1 as primary when no distance comparison is available).
 * - When both viewer and owner have pinned coordinates on another user's book, picks the closest spot and prepends real km.
 * - When unset, returns clickable "Set location" for the owner and "Community Copy" (or custom fallback) for others.
 */
export function resolveCardLocation(params: {
  ownerId?: string;
  ownerName?: string;
  handoverLocations?: HandoverLocation[];
  currentUser?: User | null;
  publicFallbackLabel?: string;
}): ResolvedCardLocation {
  const {
    ownerId,
    ownerName,
    handoverLocations,
    currentUser,
    publicFallbackLabel = 'Community Copy',
  } = params;

  const ownerIdNorm = (ownerId || '').toLowerCase().trim();
  const ownerNameNorm = (ownerName || '').toLowerCase().trim();
  const userIdNorm = (currentUser?.id || '').toLowerCase().trim();
  const userNameNorm = (currentUser?.displayName || '').toLowerCase().trim();

  const isOwner = Boolean(
    currentUser &&
      ((ownerIdNorm && userIdNorm && ownerIdNorm === userIdNorm) ||
        (!ownerIdNorm && ownerNameNorm && userNameNorm && ownerNameNorm === userNameNorm))
  );

  const viewerLocations = resolveViewerHandoverLocations(currentUser);
  const effectiveLocations =
    handoverLocations !== undefined
      ? handoverLocations
      : isOwner
        ? viewerLocations
        : undefined;

  if (!isOwner && effectiveLocations && effectiveLocations.length > 0 && viewerLocations.length > 0) {
    const closest = findClosestHandoverSpot(effectiveLocations, viewerLocations);
    if (closest) {
      const { display, full } = formatCardLocationLabel(closest.ownerSpot.name);
      const viewerShort = formatCardLocationLabel(closest.viewerSpot.name).display || closest.viewerSpot.name;
      const spotShort = display || closest.ownerSpot.name;
      return {
        label: `${closest.distanceText} · ${spotShort}`,
        fullLabel: `${closest.distanceText} from ${viewerShort} · ${full || closest.ownerSpot.name}`,
        isUnset: false,
        isOwnerUnset: false,
        distanceKm: closest.distanceKm,
        distanceText: closest.distanceText,
        spotLabel: spotShort,
      };
    }
  }

  const primarySpotName = effectiveLocations?.[0]?.name?.trim();
  if (primarySpotName) {
    const { display, full } = formatCardLocationLabel(primarySpotName);
    return {
      label: display || primarySpotName,
      fullLabel: full || primarySpotName,
      isUnset: false,
      isOwnerUnset: false,
    };
  }

  return {
    label: isOwner ? 'Set location' : publicFallbackLabel,
    fullLabel: isOwner
      ? 'Set your primary meetup spot in Settings'
      : publicFallbackLabel,
    isUnset: true,
    isOwnerUnset: isOwner,
  };
}
