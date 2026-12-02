export interface PlaceSuggestion {
  id: string;
  displayName: string;
  subtitle: string;
  lat: number;
  lng: number;
}

interface PhotonProperties {
  osm_id?: number;
  osm_type?: string;
  name?: string;
  street?: string;
  housenumber?: string;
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

function buildCompactDisplayName(props: PhotonProperties): {
  displayName: string;
  subtitle: string;
} {
  const primary = (props.name || props.street || '').trim();
  const area = (
    props.suburb ||
    props.district ||
    props.locality ||
    props.village ||
    props.town ||
    props.city ||
    ''
  ).trim();
  const cityOrRegion = (props.city || props.town || props.county || props.state || '').trim();
  const country = (props.country || '').trim();

  // Build concise <= 2 segment public label (e.g. "Zia Park, Chandgaon" or "Parkview, Chattogram")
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
  const rawSubtitleCandidates = [area, cityOrRegion, props.state, country];
  for (const rawPart of rawSubtitleCandidates) {
    const part = (rawPart || '').trim();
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

/**
 * Search real places worldwide using Photon (OpenStreetMap).
 * Free, no API key needed, supports Latin & Unicode scripts (English, Bangla, etc.).
 */
export async function searchPlaceSuggestions(
  query: string,
  signal?: AbortSignal
): Promise<PlaceSuggestion[]> {
  const trimmed = query.trim();
  if (trimmed.length < 2) return [];

  const url = `https://photon.komoot.io/api/?q=${encodeURIComponent(trimmed)}&limit=6`;

  const response = await fetch(url, {
    signal,
    headers: { Accept: 'application/json' },
  });

  if (!response.ok) {
    throw new Error(`Geocoding search failed (${response.status})`);
  }

  const data = (await response.json()) as { features?: PhotonFeature[] };
  const features = Array.isArray(data?.features) ? data.features : [];

  const results: PlaceSuggestion[] = [];
  const seenKeys = new Set<string>();

  for (let i = 0; i < features.length; i += 1) {
    const feat = features[i];
    const coords = feat.geometry?.coordinates;
    const props = feat.properties || {};
    if (!coords || coords.length < 2) continue;

    const lng = Number(coords[0]);
    const lat = Number(coords[1]);
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) continue;

    const { displayName, subtitle } = buildCompactDisplayName(props);
    const dedupeKey = `${displayName.toLowerCase()}|${lat.toFixed(3)},${lng.toFixed(3)}`;
    if (seenKeys.has(dedupeKey)) continue;
    seenKeys.add(dedupeKey);

    results.push({
      id: `${props.osm_type || 'osm'}-${props.osm_id || i}-${lat.toFixed(4)}`,
      displayName,
      subtitle,
      lat,
      lng,
    });
  }

  return results;
}
