"use client";

import type {Map as MapLibreMap} from "maplibre-gl";
import type * as MapLibre from "maplibre-gl";
import type {RefObject} from "react";

import {createContext, use} from "react";

export type MapTheme = "light" | "dark";

export interface MapContextValue {
  /** The MapLibre map. `null` until the library has loaded. */
  map: MapLibreMap | null;
  library: typeof MapLibre | null;
  /** Goes up when a style has loaded, and is 0 while there is none. Layers belong to a style. */
  styleVersion: number;
  theme: MapTheme;
  rootRef: RefObject<HTMLDivElement | null>;
}

export const MapContext = createContext<MapContextValue | null>(null);

export function useMapContext(): MapContextValue {
  const context = use(MapContext);

  if (!context) throw new Error("Map parts must be rendered inside <Map>.");

  return context;
}

const removedMaps = new WeakSet<MapLibreMap>();

export function removeMap(map: MapLibreMap) {
  removedMaps.add(map);
  map.remove();
}

/** Parts are cleaned up after the map itself when all of it unmounts. */
export const isRemoved = (map: MapLibreMap) => removedMaps.has(map);

/** The map, for anything that the parts do not cover. */
export function useMap() {
  const {map, styleVersion} = useMapContext();

  return {isLoaded: styleVersion > 0, map};
}
