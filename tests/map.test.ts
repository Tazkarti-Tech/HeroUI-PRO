import type {LngLat} from "@tazkarti-tech/ui/map";

import {describe, expect, it} from "vitest";

import {closeRing, getArc, getCircle} from "../src/components/map/geometry.ts";

const CAIRO: LngLat = [31.4, 30.1];

describe("getArc", () => {
  it("starts and ends at its points", () => {
    const arc = getArc(CAIRO, [55.4, 25.3], 0.2, 16);

    expect(arc).toHaveLength(17);
    expect(arc[0]).toEqual(CAIRO);
    expect(arc[16]![0]).toBeCloseTo(55.4);
    expect(arc[16]![1]).toBeCloseTo(25.3);
  });

  it("bends north in both directions, and not at all without curvature", () => {
    const [from, to]: LngLat[] = [[0, 10], [40, 10]];

    expect(getArc(from!, to!, 0.2, 2)[1]![1]).toBeGreaterThan(11);
    expect(getArc(to!, from!, 0.2, 2)[1]![1]).toBeGreaterThan(11);
    expect(getArc(from!, to!, 0, 2)[1]![1]).toBeCloseTo(10);
  });

  it("takes the short way over the date line", () => {
    expect(getArc([139.8, 35.5], [-122.4, 37.6], 0, 2)[2]![0]).toBeCloseTo(237.6);
    expect(getArc([-122.4, 37.6], [139.8, 35.5], 0, 2)[2]![0]).toBeCloseTo(-220.2);
  });
});

it("draws closed circles with a radius in meters", () => {
  const ring = getCircle(CAIRO, 1000);

  expect(ring[0]).toEqual(ring.at(-1));
  // One degree of latitude is about 111.2 km.
  expect((ring[0]![1] - CAIRO[1]) * 111_195).toBeCloseTo(1000, 0);
});

it("closes rings once", () => {
  const ring: LngLat[] = [[0, 0], [1, 0], [1, 1]];

  expect(closeRing(ring)).toHaveLength(4);
  expect(closeRing(closeRing(ring))).toHaveLength(4);
  expect(closeRing([])).toEqual([]);
});
