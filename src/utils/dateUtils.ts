export interface HandoverDateOption {
  day: string;
  date: string;
  val: string;
}

/**
 * Returns dynamic upcoming dates starting from today
 * so handover/meetup dates are never back-dated.
 */
export function getUpcomingHandoverDates(): HandoverDateOption[] {
  const options: HandoverDateOption[] = [];
  const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const now = new Date();

  for (let i = 0; i < 7; i++) {
    const d = new Date(now);
    d.setDate(now.getDate() + i);
    const dayName = i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : daysOfWeek[d.getDay()];
    const dateFormatted = `${d.getDate()} ${months[d.getMonth()]}`;
    options.push({
      day: dayName,
      date: dateFormatted,
      val: `${dayName} ${dateFormatted}`,
    });
  }
  return options;
}

/**
 * Format a 24-hour time string ("HH:MM") into a readable 12-hour format ("h:MM AM/PM").
 * E.g. "14:30" -> "2:30 PM", "09:05" -> "9:05 AM"
 */
export function formatTime24To12(time24: string): string {
  if (!time24) return '';
  const parts = time24.trim().split(':');
  if (parts.length < 2) return time24;
  const hours = parseInt(parts[0], 10);
  const minutes = parseInt(parts[1], 10);
  if (isNaN(hours) || isNaN(minutes)) return time24;
  const period = hours >= 12 ? 'PM' : 'AM';
  const displayHours = hours % 12 || 12;
  const displayMinutes = minutes < 10 ? `0${minutes}` : `${minutes}`;
  return `${displayHours}:${displayMinutes} ${period}`;
}

import type { HandoverLocation, Reader } from '../types';
import {
  calculateHaversineKm,
  formatCardLocationLabel,
  formatShortDistanceKm,
  hasValidCoords,
} from './distanceUtils';

export interface PublicMeetupSpot {
  id: string;
  name: string;
  distanceText: string;
  popular: boolean;
  source?: 'owner' | 'viewer';
  distanceKm?: number;
}

export interface ResolvedMeetupSpotsResult {
  spots: PublicMeetupSpot[];
  source: 'owner' | 'viewer' | 'none';
}

const USER_SETTINGS_STORAGE_KEY = 'bookcircle_user_settings';

function readStoredUserHandoverLocations(): HandoverLocation[] | undefined {
  try {
    const raw = localStorage.getItem(USER_SETTINGS_STORAGE_KEY);
    if (!raw) return undefined;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed?.preferredHandoverLocations)) {
      return parsed.preferredHandoverLocations.slice(0, 2);
    }
  } catch {
    // ignore malformed localStorage
  }
  return undefined;
}

function mapHandoverLocationsToSpots(
  locations: HandoverLocation[],
  source: 'owner' | 'viewer',
  viewerLocationsForDistance: HandoverLocation[] = []
): PublicMeetupSpot[] {
  const mapped = locations
    .filter((loc) => Boolean(loc?.name?.trim()))
    .slice(0, 2)
    .map((loc, idx) => {
      const details = loc.instructions?.trim();

      let distanceKm: number | undefined;
      let closestViewerName = '';

      if (source === 'owner' && hasValidCoords(loc) && viewerLocationsForDistance.length > 0) {
        for (const vLoc of viewerLocationsForDistance) {
          if (!hasValidCoords(vLoc)) continue;
          const d = calculateHaversineKm(vLoc.lat, vLoc.lng, loc.lat, loc.lng);
          if (distanceKm === undefined || d < distanceKm) {
            distanceKm = d;
            closestViewerName = formatCardLocationLabel(vLoc.name).display || vLoc.name;
          }
        }
      }

      let subtitle: string;
      if (distanceKm !== undefined) {
        const distLabel = formatShortDistanceKm(distanceKm);
        const distancePhrase = closestViewerName
          ? `${distLabel} from ${closestViewerName}`
          : `${distLabel} from you`;
        subtitle = details ? `${distancePhrase} · ${details}` : distancePhrase;
      } else {
        const fallbackSubtitle =
          source === 'owner'
            ? "Owner's preferred meetup spot"
            : 'Your saved meetup spot';
        subtitle =
          source === 'viewer' && details
            ? `Your saved spot · ${details}`
            : details || fallbackSubtitle;
      }

      return {
        id: loc.id || `${source}-spot-${idx}`,
        name: loc.name.trim(),
        distanceText: subtitle,
        popular: idx === 0,
        source,
        distanceKm,
      };
    });

  // Sort closest-first when real coordinates are available
  if (mapped.some((s) => typeof s.distanceKm === 'number')) {
    return [...mapped]
      .sort((a, b) => {
        const da = typeof a.distanceKm === 'number' ? a.distanceKm : Number.POSITIVE_INFINITY;
        const db = typeof b.distanceKm === 'number' ? b.distanceKm : Number.POSITIVE_INFINITY;
        return da - db;
      })
      .map((s, idx) => ({ ...s, popular: idx === 0 }));
  }

  return mapped;
}

/**
 * Resolve proposed meetup locations for Borrow / Claim / Return flows:
 * 1. Owner's saved preferred handover spots (from currentUser if self, matched Reader, or cached owner profile).
 * 2. Fallback to the current viewer's own saved spots (from Settings / localStorage) if owner hasn't set any.
 * 3. Empty list when neither has saved spots, prompting custom location entry without fake defaults.
 */
export function resolveProposedMeetupSpots(params: {
  ownerId?: string;
  ownerName?: string;
  readers?: Reader[];
  currentUserId?: string;
  currentUserName?: string;
  currentUserHandoverLocations?: HandoverLocation[];
}): ResolvedMeetupSpotsResult {
  const {
    ownerId,
    ownerName,
    readers = [],
    currentUserId,
    currentUserName,
    currentUserHandoverLocations,
  } = params;

  const ownerIdNorm = (ownerId || '').toLowerCase().trim();
  const ownerNameNorm = (ownerName || '').toLowerCase().trim();
  const userIdNorm = (currentUserId || '').toLowerCase().trim();
  const userNameNorm = (currentUserName || '').toLowerCase().trim();

  const isSelfOwner = Boolean(
    (ownerIdNorm && userIdNorm && ownerIdNorm === userIdNorm) ||
      (!ownerIdNorm && ownerNameNorm && userNameNorm && ownerNameNorm === userNameNorm) ||
      (ownerIdNorm === 'owner-target' && ownerNameNorm && userNameNorm && ownerNameNorm === userNameNorm)
  );

  const storedViewerSpots = readStoredUserHandoverLocations();
  const resolvedViewerLocations =
    currentUserHandoverLocations !== undefined
      ? currentUserHandoverLocations
      : storedViewerSpots ?? [];

  let resolvedOwnerLocations: HandoverLocation[] | undefined;

  if (isSelfOwner) {
    resolvedOwnerLocations = resolvedViewerLocations;
  } else {
    const matchedReader = readers.find(
      (r) =>
        (ownerIdNorm && r.id.toLowerCase().trim() === ownerIdNorm) ||
        (ownerNameNorm && r.name.toLowerCase().trim() === ownerNameNorm)
    );
    if (matchedReader?.preferredHandoverLocations !== undefined) {
      resolvedOwnerLocations = matchedReader.preferredHandoverLocations;
    }
  }

  if (resolvedOwnerLocations && resolvedOwnerLocations.length > 0) {
    const spots = mapHandoverLocationsToSpots(
      resolvedOwnerLocations,
      'owner',
      isSelfOwner ? [] : resolvedViewerLocations
    );
    if (spots.length > 0) {
      return { spots, source: 'owner' };
    }
  }

  if (resolvedViewerLocations.length > 0) {
    const spots = mapHandoverLocationsToSpots(resolvedViewerLocations, 'viewer');
    if (spots.length > 0) {
      return { spots, source: 'viewer' };
    }
  }

  return { spots: [], source: 'none' };
}

/**
 * Legacy fallback list kept only for any external references; exchange wizards
 * now use resolveProposedMeetupSpots instead of hardcoded locations.
 */
export const DEFAULT_PUBLIC_MEETUP_SPOTS: PublicMeetupSpot[] = [];

