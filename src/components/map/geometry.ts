export type LngLat = [longitude: number, latitude: number];

const EARTH_RADIUS = 6_371_008.8;
const toRadians = (degrees: number) => (degrees * Math.PI) / 180;
const toDegrees = (radians: number) => (radians * 180) / Math.PI;

/** Mercator height of a latitude, in the units of longitude. */
const project = (latitude: number) =>
  toDegrees(Math.log(Math.tan(Math.PI / 4 + toRadians(latitude) / 2)));
const unproject = (y: number) => toDegrees(2 * Math.atan(Math.exp(toRadians(y))) - Math.PI / 2);

/**
 * A curve between two points that bends by `curvature`, a share of their distance. It takes the
 * short way around the world, so longitudes may pass 180 degrees.
 */
export function getArc(from: LngLat, to: LngLat, curvature: number, samples: number): LngLat[] {
  const [x1, y1] = [from[0], project(from[1])];
  let x2 = to[0];
  const y2 = project(to[1]);

  if (x2 - x1 > 180) x2 -= 360;
  else if (x2 - x1 < -180) x2 += 360;
  const [dx, dy] = [x2 - x1, y2 - y1];
  // Bends north for routes in either direction.
  const side = dx < 0 ? -1 : 1;
  const [cx, cy] = [
    (x1 + x2) / 2 - dy * curvature * side,
    (y1 + y2) / 2 + Math.abs(dx) * curvature,
  ];

  return Array.from({length: samples + 1}, (_, index) => {
    if (index === 0) return from;
    const t = index / samples;
    const [a, b, c] = [(1 - t) ** 2, 2 * (1 - t) * t, t ** 2];

    return [a * x1 + b * cx + c * x2, unproject(a * y1 + b * cy + c * y2)] as LngLat;
  });
}

/** A ring of points at `radius` meters. */
export function getCircle(center: LngLat, radius: number, samples = 64): LngLat[] {
  const [longitude, latitude] = [toRadians(center[0]), toRadians(center[1])];
  const angle = radius / EARTH_RADIUS;

  const ring = Array.from({length: samples}, (_, index) => {
    const bearing = (index / samples) * 2 * Math.PI;
    const y = Math.asin(
      Math.sin(latitude) * Math.cos(angle) +
        Math.cos(latitude) * Math.sin(angle) * Math.cos(bearing),
    );
    const x =
      longitude +
      Math.atan2(
        Math.sin(bearing) * Math.sin(angle) * Math.cos(latitude),
        Math.cos(angle) - Math.sin(latitude) * Math.sin(y),
      );

    return [toDegrees(x), toDegrees(y)] as LngLat;
  });

  return [...ring, ring[0]!];
}

/** GeoJSON polygons repeat their first point at the end. */
export function closeRing(points: readonly LngLat[]): LngLat[] {
  const [first, last] = [points[0], points.at(-1)];

  if (!first || !last) return [];

  return first[0] === last[0] && first[1] === last[1] ? [...points] : [...points, first];
}
