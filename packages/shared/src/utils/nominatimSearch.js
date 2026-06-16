const NOMINATIM_SEARCH_URL = 'https://nominatim.openstreetmap.org/search';

export const searchNominatimLocations = async (query, { limit = 8 } = {}) => {
  const trimmed = (query || '').trim();
  if (trimmed.length < 3) return [];

  const params = new URLSearchParams({
    format: 'json',
    q: trimmed,
    addressdetails: '1',
    limit: String(limit),
  });

  const response = await fetch(`${NOMINATIM_SEARCH_URL}?${params.toString()}`, {
    headers: {
      Accept: 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error(`Location search failed (${response.status})`);
  }

  const results = await response.json();
  return Array.isArray(results) ? results : [];
};
