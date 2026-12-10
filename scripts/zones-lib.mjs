// Pure helpers for build-zones.mjs (D-41, 02 §7). Kept separate so they can be unit tested.

// Characters windows-1252 assigns to bytes 0x80-0x9F (0x81, 0x8D, 0x8F, 0x90, 0x9D are undefined).
// Written out because Node's TextDecoder may map this range to C1 controls instead.
const CP1252_HIGH = '€\u0081‚ƒ„…†‡ˆ‰Š‹Œ\u008DŽ\u008F\u0090‘’“”•–—˜™š›œ\u009DžŸ';

// Reverse of the windows-1252 decoding: char -> original byte. Used to repair UTF-8 read as cp1252.
const CP1252_BYTE_BY_CHAR = (() => {
  const map = new Map();
  for (let byte = 0; byte < 256; byte++) {
    const char = byte >= 0x80 && byte <= 0x9f ? CP1252_HIGH[byte - 0x80] : String.fromCharCode(byte);
    map.set(char, byte);
  }
  return map;
})();

/** Matches the typical mojibake lead characters (UTF-8 lead bytes read as cp1252). */
const MOJIBAKE_HINT = /[ÃÂ]/;

/** Repairs text whose UTF-8 bytes were decoded as windows-1252 (e.g. "URKUPIÃ‘A" -> "URKUPIÑA"). */
export function fixEncoding(text) {
  if (!MOJIBAKE_HINT.test(text)) return text;
  const bytes = [];
  for (const char of text) {
    const byte = CP1252_BYTE_BY_CHAR.get(char);
    if (byte === undefined) return text;
    bytes.push(byte);
  }
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(Uint8Array.from(bytes));
  } catch {
    return text;
  }
}

/** True when the text still looks damaged after repair. */
export function hasDamagedChars(text) {
  return MOJIBAKE_HINT.test(text) || text.includes('�');
}

/** Lowercase, accent-free, hyphen-separated text. */
export function slugify(text) {
  return text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function zoneId(municipality, name) {
  return `${slugify(municipality)}--${slugify(name)}`;
}

/** Signed shoelace area of a ring ([lng, lat] pairs). */
export function ringArea(ring) {
  let sum = 0;
  for (let i = 0; i < ring.length - 1; i++) {
    sum += ring[i][0] * ring[i + 1][1] - ring[i + 1][0] * ring[i][1];
  }
  return sum / 2;
}

function pointInRing([x, y], ring) {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i];
    const [xj, yj] = ring[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

function centroid(ring) {
  const area = ringArea(ring);
  if (Math.abs(area) < 1e-18) return null;
  let cx = 0;
  let cy = 0;
  for (let i = 0; i < ring.length - 1; i++) {
    const cross = ring[i][0] * ring[i + 1][1] - ring[i + 1][0] * ring[i][1];
    cx += (ring[i][0] + ring[i + 1][0]) * cross;
    cy += (ring[i][1] + ring[i + 1][1]) * cross;
  }
  return [cx / (6 * area), cy / (6 * area)];
}

/** Midpoint of the widest horizontal chord at the given latitude, or null if none. */
function widestChordMidpoint(ring, y) {
  const xs = [];
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i];
    const [xj, yj] = ring[j];
    if (yi > y !== yj > y) xs.push(((xj - xi) * (y - yi)) / (yj - yi) + xi);
  }
  xs.sort((a, b) => a - b);
  let best = null;
  for (let i = 0; i + 1 < xs.length; i += 2) {
    if (!best || xs[i + 1] - xs[i] > best[1] - best[0]) best = [xs[i], xs[i + 1]];
  }
  return best ? [(best[0] + best[1]) / 2, y] : null;
}

/**
 * A point guaranteed inside the largest outer ring of the polygons (not the bounding-box center).
 * `polygons` is a GeoJSON MultiPolygon coordinates array. Returns [lng, lat] or null.
 */
export function representativePoint(polygons) {
  let outer = null;
  let outerArea = 0;
  for (const polygon of polygons) {
    const ring = polygon[0];
    const area = Math.abs(ringArea(ring));
    if (area > outerArea) {
      outer = ring;
      outerArea = area;
    }
  }
  if (!outer) return null;

  const center = centroid(outer);
  if (center && pointInRing(center, outer)) return center;

  const ys = outer.map((p) => p[1]);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);
  // Try latitudes from the middle outwards until a chord is found.
  for (let step = 0; step <= 20; step++) {
    for (const sign of [1, -1]) {
      const y = (minY + maxY) / 2 + (sign * step * (maxY - minY)) / 42;
      const point = widestChordMidpoint(outer, y);
      if (point) return point;
    }
  }
  return null;
}

const round4 = (value) => Math.round(value * 1e4) / 1e4;

/**
 * Builds the zone list from raw records. Records with the same municipality and name merge into one
 * zone (all their polygons are considered). Throws when a zone has no point, an id repeats, or a
 * name is still damaged.
 */
export function buildZones(records) {
  const groups = new Map();
  for (const record of records) {
    const name = fixEncoding(record.barrio).trim();
    const municipality = fixEncoding(record.municipio).trim();
    const province = fixEncoding(record.provincia).trim();
    for (const text of [name, municipality, province]) {
      if (text === '' || hasDamagedChars(text)) throw new Error(`Damaged or empty name: "${text}"`);
    }
    const key = zoneId(municipality, name);
    const group = groups.get(key) ?? { id: key, name, municipality, province, polygons: [], raw: 0 };
    group.polygons.push(...record.geojson.coordinates);
    groups.set(key, group);
  }

  const zones = [];
  const seen = new Set();
  for (const group of groups.values()) {
    if (seen.has(group.id)) throw new Error(`Duplicate zone id: ${group.id}`);
    seen.add(group.id);
    const point = representativePoint(group.polygons);
    if (!point) throw new Error(`Zone without a representative point: ${group.id}`);
    zones.push({
      id: group.id,
      name: group.name,
      municipality: group.municipality,
      province: group.province,
      lat: round4(point[1]),
      lng: round4(point[0]),
    });
  }
  return zones.sort((a, b) => a.id.localeCompare(b.id));
}
