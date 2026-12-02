export interface PlaceSuggestion {
  id: string;
  displayName: string;
  subtitle: string;
  lat: number;
  lng: number;
}

export interface PlaceSearchResponse {
  suggestions: PlaceSuggestion[];
  hadNetworkError: boolean;
}

interface PhotonProperties {
  osm_id?: number;
  osm_type?: string;
  name?: string;
  street?: string;
  suburb?: string;
  district?: string;
  locality?: string;
  city?: string;
  town?: string;
  village?: string;
  county?: string;
  state?: string;
  country?: string;
}

interface PhotonFeature {
  geometry?: {
    coordinates?: [number, number]; // [lng, lat]
  };
  properties?: PhotonProperties;
}

interface NominatimAddress {
  amenity?: string;
  park?: string;
  leisure?: string;
  shop?: string;
  road?: string;
  neighbourhood?: string;
  suburb?: string;
  city_district?: string;
  village?: string;
  town?: string;
  city?: string;
  county?: string;
  state?: string;
  country?: string;
}

interface NominatimItem {
  place_id?: number;
  lat?: string;
  lon?: string;
  name?: string;
  display_name?: string;
  address?: NominatimAddress;
}

function buildCompactDisplayName(props: {
  primary?: string;
  area?: string;
  cityOrRegion?: string;
  state?: string;
  country?: string;
}): {
  displayName: string;
  subtitle: string;
} {
  const primary = (props.primary || '').trim();
  const area = (props.area || '').trim();
  const cityOrRegion = (props.cityOrRegion || '').trim();
  const state = (props.state || '').trim();
  const country = (props.country || '').trim();

  // Build concise <= 2 segment public label (e.g. "Zia Park, Chandgaon" or "Parkview Hospital, Chittagong")
  const primarySegments: string[] = [];
  if (primary) {
    primarySegments.push(primary);
  }
  const secondaryCandidate =
    area && area.toLowerCase() !== primary.toLowerCase()
      ? area
      : cityOrRegion && cityOrRegion.toLowerCase() !== primary.toLowerCase()
        ? cityOrRegion
        : '';

  if (secondaryCandidate) {
    primarySegments.push(secondaryCandidate);
  }

  const displayName =
    primarySegments.join(', ') ||
    [cityOrRegion, country].filter(Boolean).join(', ') ||
    'Public Meetup Spot';

  // Deduplicate subtitle parts cleanly
  const uniqueSubtitle: string[] = [];
  for (const rawPart of [area, cityOrRegion, state, country]) {
    const part = rawPart.trim();
    if (!part) continue;
    if (
      part.toLowerCase() === primary.toLowerCase() ||
      part.toLowerCase() === secondaryCandidate.toLowerCase()
    ) {
      continue;
    }
    if (!uniqueSubtitle.some((u) => u.toLowerCase() === part.toLowerCase())) {
      uniqueSubtitle.push(part);
    }
  }

  return {
    displayName,
    subtitle: uniqueSubtitle.join(', ') || secondaryCandidate || country,
  };
}

function dedupeSuggestions(items: PlaceSuggestion[]): PlaceSuggestion[] {
  const results: PlaceSuggestion[] = [];
  const seenKeys = new Set<string>();
  for (const item of items) {
    const key = `${item.displayName.toLowerCase()}|${item.lat.toFixed(3)},${item.lng.toFixed(3)}`;
    if (seenKeys.has(key)) continue;
    seenKeys.add(key);
    results.push(item);
  }
  return results;
}

async function queryPhoton(
  trimmed: string,
  signal?: AbortSignal
): Promise<PlaceSuggestion[]> {
  const url = `https://photon.komoot.io/api/?q=${encodeURIComponent(trimmed)}&limit=6`;
  const response = await fetch(url, {
    signal,
    headers: { Accept: 'application/json' },
  });

  if (!response.ok) {
    throw new Error(`Photon search failed (${response.status})`);
  }

  const data = (await response.json()) as { features?: PhotonFeature[] };
  const features = Array.isArray(data?.features) ? data.features : [];

  const mapped: PlaceSuggestion[] = [];
  for (let i = 0; i < features.length; i += 1) {
    const feat = features[i];
    const coords = feat.geometry?.coordinates;
    const props = feat.properties || {};
    if (!coords || coords.length < 2) continue;

    const lng = Number(coords[0]);
    const lat = Number(coords[1]);
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) continue;

    const { displayName, subtitle } = buildCompactDisplayName({
      primary: props.name || props.street,
      area: props.suburb || props.district || props.locality || props.village || props.town || props.city,
      cityOrRegion: props.city || props.town || props.county || props.state,
      state: props.state,
      country: props.country,
    });

    mapped.push({
      id: `${props.osm_type || 'osm'}-${props.osm_id || i}-${lat.toFixed(4)}`,
      displayName,
      subtitle,
      lat,
      lng,
    });
  }

  return dedupeSuggestions(mapped);
}

async function queryNominatim(
  trimmed: string,
  signal?: AbortSignal
): Promise<PlaceSuggestion[]> {
  const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(trimmed)}&format=jsonv2&addressdetails=1&limit=6`;
  const response = await fetch(url, {
    signal,
    headers: { Accept: 'application/json' },
  });

  if (!response.ok) {
    throw new Error(`Nominatim search failed (${response.status})`);
  }

  const items = (await response.json()) as NominatimItem[];
  if (!Array.isArray(items)) return [];

  const mapped: PlaceSuggestion[] = [];
  for (let i = 0; i < items.length; i += 1) {
    const item = items[i];
    const lat = Number(item.lat);
    const lng = Number(item.lon);
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) continue;

    const addr = item.address || {};
    const firstDisplaySegment = (item.display_name || '').split(',')[0]?.trim();
    const primary =
      item.name ||
      addr.amenity ||
      addr.park ||
      addr.leisure ||
      addr.shop ||
      addr.neighbourhood ||
      addr.suburb ||
      addr.road ||
      firstDisplaySegment;

    const { displayName, subtitle } = buildCompactDisplayName({
      primary,
      area: addr.suburb || addr.neighbourhood || addr.city_district || addr.village || addr.town || addr.city,
      cityOrRegion: addr.city || addr.town || addr.county || addr.state,
      state: addr.state,
      country: addr.country,
    });

    mapped.push({
      id: `nom-${item.place_id || i}-${lat.toFixed(4)}`,
      displayName,
      subtitle,
      lat,
      lng,
    });
  }

  return dedupeSuggestions(mapped);
}

/**
 * Search real places worldwide using Photon (OpenStreetMap) with automatic
 * OpenStreetMap Nominatim fallback when Photon returns 0 matches or fails.
 */
export async function searchPlaceSuggestionsWithStatus(
  query: string,
  signal?: AbortSignal
): Promise<PlaceSearchResponse> {
  const trimmed = query.trim();
  if (trimmed.length < 2) {
    return { suggestions: [], hadNetworkError: false };
  }

  let photonFailed = false;
  try {
    const photonResults = await queryPhoton(trimmed, signal);
    if (photonResults.length > 0) {
      return { suggestions: photonResults, hadNetworkError: false };
    }
  } catch (err: unknown) {
    if ((err as { name?: string })?.name === 'AbortError') throw err;
    photonFailed = true;
  }

  // Fallback to Nominatim if Photon returned 0 hits or failed
  try {
    const nominatimResults = await queryNominatim(trimmed, signal);
    return { suggestions: nominatimResults, hadNetworkError: false };
  } catch (err: unknown) {
    if ((err as { name?: string })?.name === 'AbortError') throw err;
    return { suggestions: [], hadNetworkError: photonFailed || true };
  }
}

export async function searchPlaceSuggestions(
  query: string,
  signal?: AbortSignal
): Promise<PlaceSuggestion[]> {
  const res = await searchPlaceSuggestionsWithStatus(query, signal);
  return res.suggestions;
}
