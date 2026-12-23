"use client";

import type {
  AddLayerObject,
  GeoJSONSource,
  GeoJSONSourceSpecification,
  MapGeoJSONFeature,
  MapLayerMouseEvent,
  Map as MapLibreMap,
} from "maplibre-gl";

import {useEffect, useRef} from "react";

import {isRemoved, useMapContext} from "./context.ts";

type Data = GeoJSONSourceSpecification["data"];

/** A layer without what follows from its place in a list. */
export type LayerDefinition = Pick<AddLayerObject, "id"> & {
  type: "circle" | "fill" | "heatmap" | "line" | "symbol";
  filter?: unknown;
  layout?: Record<string, unknown>;
  maxzoom?: number;
  minzoom?: number;
  paint?: Record<string, unknown>;
};

/** The same object for as long as its content is the same, for values that are written inline. */
export function useStable<T>(value: T): T {
  const previous = useRef(value);

  if (previous.current !== value && JSON.stringify(previous.current) !== JSON.stringify(value)) {
    previous.current = value;
  }

  return previous.current;
}

/** Layers are checked when they are added, and `undefined` is not a value. */
const withoutUndefined = (values: Record<string, unknown> = {}) =>
  Object.fromEntries(Object.entries(values).filter(([, value]) => value !== undefined));

/**
 * Shapes go below the labels of the style. Some styles draw roads after their first labels, so this
 * looks for the labels that come after everything else.
 */
function findLabels(map: MapLibreMap): string | undefined {
  const layers = map
    .getStyle()
    .layers.filter((layer) => !("source" in layer) || !isOwnSource(map, layer.source));
  const lastShape = layers.findLastIndex(({type}) => type !== "symbol");

  return layers[lastShape + 1]?.id;
}

const isOwnSource = (map: MapLibreMap, source: unknown) =>
  typeof source === "string" && map.getSource(source)?.type === "geojson";

interface UseLayersOptions {
  beforeId?: string | undefined;
  data: Data;
  /** Draws the layers above everything else. */
  isOnTop?: boolean;
  /** Called with the map, as some values depend on its style. */
  layers: (map: MapLibreMap, root: HTMLElement) => LayerDefinition[];
  /** What `layers` depends on. */
  options: unknown;
  source?: Omit<GeoJSONSourceSpecification, "data" | "type">;
  sourceId: string;
}

/** Keeps a GeoJSON source and its layers on the map, also when the style is replaced. */
export function useLayers({
  beforeId,
  data,
  isOnTop = false,
  layers,
  options: optionsProp,
  source: sourceProp,
  sourceId,
}: UseLayersOptions) {
  const {map, rootRef, styleVersion, theme} = useMapContext();
  const options = useStable(optionsProp);
  const source = useStable(sourceProp);
  const latest = useRef({data, layers});
  const sent = useRef<Data | null>(null);

  latest.current = {data, layers};

  useEffect(() => {
    const root = rootRef.current;

    if (!map || !root || !styleVersion) return;
    const definitions = latest.current.layers(map, root);
    const isKnown = beforeId !== undefined && map.getLayer(beforeId) !== undefined;
    const before = isKnown ? beforeId : isOnTop ? undefined : findLabels(map);

    sent.current = latest.current.data;
    map.addSource(sourceId, {...source, data: latest.current.data, type: "geojson"});
    for (const {paint, ...definition} of definitions) {
      const layer = {...definition, paint: withoutUndefined(paint), source: sourceId};

      map.addLayer(layer as AddLayerObject, before);
    }

    return () => {
      // The style that had the layers may be gone, or the whole map.
      if (isRemoved(map) || !map.getSource(sourceId)) return;
      for (const {id} of definitions) if (map.getLayer(id)) map.removeLayer(id);
      map.removeSource(sourceId);
    };
  }, [beforeId, isOnTop, map, rootRef, source, sourceId, styleVersion]);

  // Changes of color and size are applied to the layers that are there.
  useEffect(() => {
    const root = rootRef.current;

    if (!map || !root || !styleVersion || isRemoved(map)) return;
    for (const {filter, id, layout, paint} of latest.current.layers(map, root)) {
      if (!map.getLayer(id)) continue;
      if (filter) map.setFilter(id, filter as never);
      for (const [name, value] of Object.entries(paint ?? {})) {
        map.setPaintProperty(id, name as never, value as never);
      }
      for (const [name, value] of Object.entries(layout ?? {})) {
        map.setLayoutProperty(id, name as never, value as never);
      }
    }
  }, [map, options, rootRef, styleVersion, theme]);

  useEffect(() => {
    if (!map || !styleVersion || isRemoved(map) || sent.current === data) return;
    sent.current = data;
    map.getSource<GeoJSONSource>(sourceId)?.setData(data as never);
  }, [data, map, sourceId, styleVersion]);
}

interface LayerHandlers {
  onClick?: ((feature: MapGeoJSONFeature, event: MapLayerMouseEvent) => void) | undefined;
  /** Called with `null` when the pointer leaves. */
  onHover?: ((feature: MapGeoJSONFeature | null, event: MapLayerMouseEvent) => void) | undefined;
}

/** Pointer events of a layer. The cursor shows that it can be clicked. */
export function useLayerEvents(layerId: string, handlers: LayerHandlers) {
  const {map, styleVersion} = useMapContext();
  const latest = useRef(handlers);
  const hasClick = handlers.onClick !== undefined;
  const hasHover = handlers.onHover !== undefined;

  latest.current = handlers;

  useEffect(() => {
    if (!map || !styleVersion || (!hasClick && !hasHover)) return;
    const canvas = map.getCanvas();
    let hovered: MapGeoJSONFeature["id"] | string | null = null;

    const getKey = ({id, properties}: MapGeoJSONFeature) =>
      id ?? (properties["id"] as string | undefined) ?? "";
    const onClick = (event: MapLayerMouseEvent) => {
      // Markers are drawn above the layers, and handle their own clicks.
      if (event.originalEvent.target !== canvas) return;
      if (event.features?.[0]) latest.current.onClick?.(event.features[0], event);
    };
    const onMove = (event: MapLayerMouseEvent) => {
      const feature = event.features?.[0];

      if (!feature || getKey(feature) === hovered) return;
      hovered = getKey(feature);
      if (hasClick) canvas.style.cursor = "pointer";
      latest.current.onHover?.(feature, event);
    };
    const onLeave = (event: MapLayerMouseEvent) => {
      hovered = null;
      canvas.style.cursor = "";
      latest.current.onHover?.(null, event);
    };

    map.on("click", layerId, onClick);
    map.on("mousemove", layerId, onMove);
    map.on("mouseleave", layerId, onLeave);

    return () => {
      if (isRemoved(map)) return;
      map.off("click", layerId, onClick);
      map.off("mousemove", layerId, onMove);
      map.off("mouseleave", layerId, onLeave);
      canvas.style.cursor = "";
    };
  }, [hasClick, hasHover, layerId, map, styleVersion]);
}
