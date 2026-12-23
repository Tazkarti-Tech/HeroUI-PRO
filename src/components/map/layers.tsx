"use client";

import type {
  GeoJSONSource,
  GeoJSONSourceSpecification,
  MapGeoJSONFeature,
  Map as MapLibreMap,
} from "maplibre-gl";
import type {LngLat} from "./geometry.ts";
import type {LayerDefinition} from "./use-layers.ts";

import {useId, useMemo} from "react";

import {readNumber, resolveColor} from "./color.ts";
import {useMapContext} from "./context.ts";
import {closeRing, getArc, getCircle} from "./geometry.ts";
import {useLayerEvents, useLayers, useStable} from "./use-layers.ts";

type Data = GeoJSONSourceSpecification["data"];

const toFeature = (type: "LineString" | "Polygon", coordinates: unknown, properties = {}) => ({
  geometry: {coordinates, type},
  properties,
  type: "Feature" as const,
});
const toCollection = (features: unknown[]) =>
  ({features, type: "FeatureCollection"}) as unknown as Data;

const useLayerId = (id: string | undefined, name: string) => {
  const ownId = useId();

  return id ?? `map-${name}-${ownId}`;
};

/* -------------------------------------------------------------------------------------------------
 * Route
 * -----------------------------------------------------------------------------------------------*/

export interface MapRouteProps {
  /** Points as `[longitude, latitude]`, from your routing provider. */
  coordinates: LngLat[];
  /** Any CSS color. @default var(--map-route-color) */
  color?: string;
  /** @default var(--map-route-width) */
  width?: number;
  /** @default var(--map-route-opacity) */
  opacity?: number;
  /** Lengths of the dashes and of the gaps, in line widths. */
  dashArray?: [number, number];
  id?: string;
  /** Layer of the style that the route goes below. @default its first label */
  beforeId?: string;
  onClick?: () => void;
  onHover?: (isHovered: boolean) => void;
}

export function MapRoute({
  beforeId,
  color = "var(--map-route-color)",
  coordinates: coordinatesProp,
  dashArray,
  id,
  onClick,
  onHover,
  opacity,
  width,
}: MapRouteProps) {
  const layerId = useLayerId(id, "route");
  const coordinates = useStable(coordinatesProp);
  const data = useMemo(
    () => toCollection(coordinates.length > 1 ? [toFeature("LineString", coordinates)] : []),
    [coordinates],
  );

  useLayers({
    beforeId,
    data,
    layers: (_, root) => [
      {
        id: layerId,
        layout: {"line-cap": dashArray ? "butt" : "round", "line-join": "round"},
        paint: {
          "line-color": resolveColor(root, color),
          "line-dasharray": dashArray,
          "line-opacity": opacity ?? readNumber(root, "--map-route-opacity", 1),
          "line-width": width ?? readNumber(root, "--map-route-width", 4),
        },
        type: "line",
      },
    ],
    options: [color, dashArray, opacity, width],
    sourceId: layerId,
  });
  useLayerEvents(layerId, {
    onClick: onClick && (() => onClick()),
    onHover: onHover && ((feature) => onHover(feature !== null)),
  });

  return null;
}
MapRoute.displayName = "Map.Route";

/* -------------------------------------------------------------------------------------------------
 * Arc
 * -----------------------------------------------------------------------------------------------*/

export interface MapArcDatum {
  id: string | number;
  from: LngLat;
  to: LngLat;
  color?: string;
  width?: number;
}

export interface MapArcProps<T extends MapArcDatum = MapArcDatum> {
  data: T[];
  /** @default var(--map-route-color) */
  color?: string;
  /** @default 2 */
  width?: number;
  /** @default 0.85 */
  opacity?: number;
  dashArray?: [number, number];
  /** How far the lines bend, as a share of their length. @default 0.2 */
  curvature?: number;
  /** Straight pieces in a line. @default 64 */
  samples?: number;
  id?: string;
  beforeId?: string;
  onClick?: (datum: T) => void;
  /** Called with `null` when the pointer leaves. */
  onHover?: (datum: T | null) => void;
}

export function MapArc<T extends MapArcDatum>({
  beforeId,
  color = "var(--map-route-color)",
  curvature = 0.2,
  dashArray,
  data: dataProp,
  id,
  onClick,
  onHover,
  opacity = 0.85,
  samples = 64,
  width = 2,
}: MapArcProps<T>) {
  const {rootRef, styleVersion, theme} = useMapContext();
  const layerId = useLayerId(id, "arc");
  const items = useStable(dataProp);
  const data = useMemo(
    () => {
      const root = rootRef.current;

      return toCollection(
        items.map((item) =>
          toFeature("LineString", getArc(item.from, item.to, curvature, samples), {
            color: item.color && root ? resolveColor(root, item.color) : null,
            id: item.id,
            width: item.width ?? null,
          }),
        ),
      );
    },
    // Colors may come from variables, which change with the theme.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [curvature, items, rootRef, samples, styleVersion, theme],
  );
  const find = (feature: MapGeoJSONFeature) =>
    items.find((item) => item.id === feature.properties["id"]);

  useLayers({
    beforeId,
    data,
    layers: (_, root) => [
      {
        id: layerId,
        layout: {"line-cap": dashArray ? "butt" : "round", "line-join": "round"},
        paint: {
          "line-color": ["coalesce", ["get", "color"], resolveColor(root, color)],
          "line-dasharray": dashArray,
          "line-opacity": opacity,
          "line-width": ["coalesce", ["get", "width"], width],
        },
        type: "line",
      },
    ],
    options: [color, dashArray, opacity, width],
    sourceId: layerId,
  });
  useLayerEvents(layerId, {
    onClick:
      onClick &&
      ((feature) => {
        const item = find(feature);

        if (item) onClick(item);
      }),
    onHover: onHover && ((feature) => onHover((feature && find(feature)) ?? null)),
  });

  return null;
}
MapArc.displayName = "Map.Arc";

/* -------------------------------------------------------------------------------------------------
 * Clusters
 * -----------------------------------------------------------------------------------------------*/

export interface MapClusterLayerProps {
  /** A GeoJSON collection of points, or the URL of one. */
  data: Data;
  /** Pixels within which points are joined. @default 50 */
  clusterRadius?: number;
  /** Points are drawn one by one above this zoom level. @default 14 */
  clusterMaxZoom?: number;
  /** Colors of small, medium and large clusters. @default the accent color */
  clusterColors?: [string, string, string];
  /** Counts from which a cluster is medium, and large. @default [25, 100] */
  clusterThresholds?: [number, number];
  /** @default the accent color */
  pointColor?: string;
  /** @default 5 */
  pointRadius?: number;
  /** Font of the counts, which the style must have. @default one that the style uses */
  textFont?: string[];
  id?: string;
  beforeId?: string;
  onPointClick?: (feature: MapGeoJSONFeature, coordinates: LngLat) => void;
  /** Replaces zooming in on the cluster. */
  onClusterClick?: (clusterId: number, coordinates: LngLat, pointCount: number) => void;
}

/** Styles only have the fonts that they use, so the counts take an upright one of those. */
function findFont(map: MapLibreMap): string[] | undefined {
  const fonts = map.getStyle().layers.flatMap((layer) => {
    const font: unknown = layer.type === "symbol" ? layer.layout?.["text-font"] : undefined;

    return Array.isArray(font) && font.every((name) => typeof name === "string") && font[0] !== "step"
      ? [font as string[]]
      : [];
  });

  return fonts.find(([name]) => name && !/italic|oblique/i.test(name)) ?? fonts[0];
}

const getCoordinates = (feature: MapGeoJSONFeature) =>
  (feature.geometry as unknown as {coordinates: LngLat}).coordinates;

export function MapClusterLayer({
  beforeId,
  clusterColors = ["var(--accent)", "var(--accent)", "var(--accent)"],
  clusterMaxZoom = 14,
  clusterRadius = 50,
  clusterThresholds: [medium, large] = [25, 100],
  data: dataProp,
  id,
  onClusterClick,
  onPointClick,
  pointColor = "var(--accent)",
  pointRadius = 5,
  textFont,
}: MapClusterLayerProps) {
  const {map} = useMapContext();
  const layerId = useLayerId(id, "clusters");
  const data = useStable(dataProp);
  const step = (values: readonly (number | string)[]) => [
    "step",
    ["get", "point_count"],
    values[0],
    medium,
    values[1],
    large,
    values[2],
  ];

  useLayers({
    beforeId,
    data,
    isOnTop: true,
    layers: (target, root) => {
      const colors = clusterColors.map((color) => resolveColor(root, color));
      const ring = resolveColor(root, "var(--map-marker-ring-color)");
      const font = textFont ?? findFont(target);
      const isCluster = ["has", "point_count"];

      return [
        {
          filter: isCluster,
          id: `${layerId}-halo`,
          paint: {
            "circle-color": step(colors),
            "circle-opacity": 0.2,
            "circle-radius": step([20, 26, 34]),
          },
          type: "circle",
        },
        {
          filter: isCluster,
          id: layerId,
          paint: {"circle-color": step(colors), "circle-radius": step([15, 20, 27])},
          type: "circle",
        },
        {
          filter: isCluster,
          id: `${layerId}-count`,
          layout: {
            "text-allow-overlap": true,
            "text-field": ["get", "point_count_abbreviated"],
            "text-size": 12,
            ...(font ? {"text-font": font} : undefined),
          },
          paint: {"text-color": resolveColor(root, "var(--accent-foreground)")},
          type: "symbol",
        },
        {
          filter: ["!", isCluster],
          id: `${layerId}-point`,
          paint: {
            "circle-color": resolveColor(root, pointColor),
            "circle-radius": pointRadius,
            "circle-stroke-color": ring,
            "circle-stroke-width": 2,
          },
          type: "circle",
        },
      ] satisfies LayerDefinition[];
    },
    options: [clusterColors, large, medium, pointColor, pointRadius, textFont],
    source: {cluster: true, clusterMaxZoom, clusterRadius},
    sourceId: layerId,
  });

  useLayerEvents(layerId, {
    onClick: (feature) => {
      const clusterId = feature.properties["cluster_id"] as number;
      const coordinates = getCoordinates(feature);

      if (onClusterClick) {
        onClusterClick(clusterId, coordinates, feature.properties["point_count"] as number);

        return;
      }
      void map
        ?.getSource<GeoJSONSource>(layerId)
        ?.getClusterExpansionZoom(clusterId)
        .then((zoom) => map.easeTo({center: coordinates, zoom}));
    },
  });
  useLayerEvents(`${layerId}-point`, {
    onClick: onPointClick && ((feature) => onPointClick(feature, getCoordinates(feature))),
  });

  return null;
}
MapClusterLayer.displayName = "Map.ClusterLayer";

/* -------------------------------------------------------------------------------------------------
 * Heatmap
 * -----------------------------------------------------------------------------------------------*/

export interface MapHeatmapProps {
  /** A GeoJSON collection of points, or the URL of one. */
  data: Data;
  /** Number property that says how much a point counts. Each counts as 1 without it. */
  weightProperty?: string;
  /** Value of `weightProperty` that counts in full. @default 1 */
  maxWeight?: number;
  /** Pixels that a point reaches. @default 30 */
  radius?: number;
  /** @default 1 */
  intensity?: number;
  /** @default 0.8 */
  opacity?: number;
  /** From low to high. */
  colors?: string[];
  id?: string;
  beforeId?: string;
}

const HEAT_COLORS = ["#93c5fd", "#4ade80", "#facc15", "#fb923c", "#ef4444"];

export function MapHeatmap({
  beforeId,
  colors = HEAT_COLORS,
  data: dataProp,
  id,
  intensity = 1,
  maxWeight = 1,
  opacity = 0.8,
  radius = 30,
  weightProperty,
}: MapHeatmapProps) {
  const layerId = useLayerId(id, "heatmap");
  const data = useStable(dataProp);

  useLayers({
    beforeId,
    data,
    layers: (_, root) => {
      const resolved = colors.map((color) => resolveColor(root, color));

      return [
        {
          id: layerId,
          paint: {
            "heatmap-color": [
              "interpolate",
              ["linear"],
              ["heatmap-density"],
              0,
              // Fades out in the first color, as black would leave a grey edge.
              (resolved[0] ?? "rgba(0, 0, 0, 0)").replace(/[\d.]+\)$/, "0)"),
              ...resolved.flatMap((color, index) => [(index + 1) / resolved.length, color]),
            ],
            "heatmap-intensity": intensity,
            "heatmap-opacity": opacity,
            "heatmap-radius": radius,
            "heatmap-weight": weightProperty
              ? [
                  "interpolate",
                  ["linear"],
                  ["coalesce", ["get", weightProperty], 0],
                  0,
                  0,
                  maxWeight,
                  1,
                ]
              : 1,
          },
          type: "heatmap",
        },
      ];
    },
    options: [colors, intensity, maxWeight, opacity, radius, weightProperty],
    sourceId: layerId,
  });

  return null;
}
MapHeatmap.displayName = "Map.Heatmap";

/* -------------------------------------------------------------------------------------------------
 * Zone
 * -----------------------------------------------------------------------------------------------*/

interface MapZoneBaseProps {
  /** @default the accent color */
  color?: string;
  /** @default 0.16 */
  fillOpacity?: number;
  /** @default 2 */
  strokeWidth?: number;
  dashArray?: [number, number];
  id?: string;
  beforeId?: string;
  onClick?: () => void;
  onHover?: (isHovered: boolean) => void;
}

/** An outline, or a circle around a point. */
export type MapZoneProps = MapZoneBaseProps &
  (
    | {coordinates: LngLat[]; center?: never; radius?: never}
    | {
        center: LngLat;
        /** In meters. */
        radius: number;
        coordinates?: never;
      }
  );

export function MapZone({
  beforeId,
  center,
  color = "var(--accent)",
  coordinates,
  dashArray,
  fillOpacity = 0.16,
  id,
  onClick,
  onHover,
  radius,
  strokeWidth = 2,
}: MapZoneProps) {
  const layerId = useLayerId(id, "zone");
  const shape = useStable(coordinates ?? {center: center!, radius: radius!});
  const data = useMemo(() => {
    const ring = Array.isArray(shape) ? closeRing(shape) : getCircle(shape.center, shape.radius);

    return toCollection(ring.length > 3 ? [toFeature("Polygon", [ring])] : []);
  }, [shape]);

  useLayers({
    beforeId,
    data,
    layers: (_, root) => {
      const resolved = resolveColor(root, color);

      return [
        {
          id: layerId,
          paint: {"fill-color": resolved, "fill-opacity": fillOpacity},
          type: "fill",
        },
        {
          id: `${layerId}-outline`,
          layout: {"line-join": "round"},
          paint: {
            "line-color": resolved,
            "line-dasharray": dashArray,
            "line-width": strokeWidth,
          },
          type: "line",
        },
      ];
    },
    options: [color, dashArray, fillOpacity, strokeWidth],
    sourceId: layerId,
  });
  useLayerEvents(layerId, {
    onClick: onClick && (() => onClick()),
    onHover: onHover && ((feature) => onHover(feature !== null)),
  });

  return null;
}
MapZone.displayName = "Map.Zone";
