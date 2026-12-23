"use client";

import type {Map as MapLibreMap, MapOptions, StyleSpecification} from "maplibre-gl";
import type * as MapLibre from "maplibre-gl";
import type {AriaAttributes, CSSProperties, DOMAttributes, ReactNode, Ref} from "react";
import type {MapContextValue, MapTheme} from "./context.ts";
import type {LngLat} from "./geometry.ts";

import {Spinner} from "@heroui/react";
import {useEffect, useImperativeHandle, useMemo, useRef, useState} from "react";

import {cx} from "../../utils/cx.ts";
import {MapContext, removeMap} from "./context.ts";
import {
  MapCompassControl,
  MapControlButton,
  MapControlGroup,
  MapControls,
  MapControlSeparator,
  MapFullscreenControl,
  MapLocateControl,
  MapZoomControl,
} from "./controls.tsx";
import {MapArc, MapClusterLayer, MapHeatmap, MapRoute, MapZone} from "./layers.tsx";
import {
  MapMarker,
  MapMarkerContent,
  MapMarkerDot,
  MapMarkerLabel,
  MapMarkerPopup,
  MapMarkerTooltip,
} from "./marker.tsx";
import {MapPopup} from "./popup.tsx";
import {useStable} from "./use-layers.ts";
import {useMapTheme} from "./use-map-theme.ts";

/** The URL of a MapLibre style, or the style itself. */
export type MapStyleOption = string | StyleSpecification;

export interface MapViewport {
  /** As `[longitude, latitude]`. */
  center: LngLat;
  zoom: number;
  /** In degrees, clockwise from north. */
  bearing: number;
  /** Tilt in degrees. */
  pitch: number;
}

type ElementProps = Omit<
  DOMAttributes<HTMLDivElement>,
  "children" | "dangerouslySetInnerHTML" | "onError"
> &
  AriaAttributes;

/** Other options of MapLibre are read once, when the map is created. */
export interface MapProps
  extends Omit<MapOptions, "center" | "container" | "style" | "zoom">,
    ElementProps {
  /** Initial center as `[longitude, latitude]`. */
  center?: LngLat;
  /** Initial zoom level. */
  zoom?: number;
  /** One style for every theme. Overrides `styles`. */
  mapStyle?: MapStyleOption;
  /** A style per theme. */
  styles?: {dark?: MapStyleOption; light?: MapStyleOption};
  /** @default the theme of the page */
  theme?: MapTheme;
  /** Moves the map when it changes. Pair it with `onViewportChange`. */
  viewport?: Partial<MapViewport>;
  /** Called as the map moves. */
  onViewportChange?: (viewport: MapViewport) => void;
  /** Shows the loading veil over the map. @default false */
  isLoading?: boolean;
  /** URL of MapLibre's worker, for bundlers that cannot find it. */
  workerUrl?: string;
  /** Called when the map, its style or its data fails. Errors are logged without it. */
  onError?: (error: {message: string}) => void;
  /** The MapLibre map, once it has loaded. */
  ref?: Ref<MapLibreMap>;
  children?: ReactNode;
  className?: string;
  dir?: string;
  id?: string;
  role?: string;
  style?: CSSProperties;
}

const EMPTY_STYLE: StyleSpecification = {layers: [], sources: {}, version: 8};
const ELEMENT_PROP = /^(?:aria-|data-|on[A-Z]|(?:dir|id|role|style)$)/;

function splitProps(props: Record<string, unknown>) {
  const entries = Object.entries(props);

  return {
    elementProps: Object.fromEntries(entries.filter(([name]) => ELEMENT_PROP.test(name))),
    options: Object.fromEntries(entries.filter(([name]) => !ELEMENT_PROP.test(name))),
  };
}

function readViewport(map: MapLibreMap): MapViewport {
  const {lat, lng} = map.getCenter();

  return {bearing: map.getBearing(), center: [lng, lat], pitch: map.getPitch(), zoom: map.getZoom()};
}

const isSameViewport = (current: MapViewport, next: Partial<MapViewport>) =>
  (next.center === undefined ||
    (next.center[0] === current.center[0] && next.center[1] === current.center[1])) &&
  (["bearing", "pitch", "zoom"] as const).every(
    (key) => next[key] === undefined || next[key] === current[key],
  );

function MapRoot({
  "aria-label": ariaLabel,
  center,
  children,
  className,
  isLoading = false,
  mapStyle,
  onError,
  onViewportChange,
  ref,
  styles,
  theme: themeProp,
  viewport: viewportProp,
  workerUrl,
  zoom,
  ...props
}: MapProps) {
  const {elementProps, options} = splitProps(props as Record<string, unknown>);
  const theme = useMapTheme(themeProp);
  const style = useStable(
    mapStyle ?? styles?.[theme] ?? styles?.light ?? styles?.dark ?? EMPTY_STYLE,
  );
  const viewport = useStable(viewportProp);
  const rootRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [instance, setInstance] = useState<{library: typeof MapLibre; map: MapLibreMap} | null>(
    null,
  );
  const [styleVersion, setStyleVersion] = useState(0);
  const [hasFailed, setFailed] = useState(false);
  const styleCount = useRef(0);
  const appliedStyle = useRef<MapStyleOption | null>(null);
  /** Viewports that were reported and have not come back through `viewport` yet. */
  const reported = useRef<MapViewport[]>([]);
  const map = instance?.map ?? null;
  const latest = useRef({
    center,
    onError,
    onViewportChange,
    options,
    style,
    viewport,
    workerUrl,
    zoom,
  });

  latest.current = {center, onError, onViewportChange, options, style, viewport, workerUrl, zoom};

  useEffect(() => {
    let isCurrent = true;
    let created: MapLibreMap | null = null;

    // Loaded on demand, as it only works in a browser.
    void import("maplibre-gl")
      .then((library) => {
        const container = containerRef.current;
        const {current} = latest;

        if (!isCurrent || !container) return;
        if (current.workerUrl && library.getWorkerUrl() !== current.workerUrl) {
          library.setWorkerUrl(current.workerUrl);
        }
        const start = {center: current.center, zoom: current.zoom, ...current.viewport};
        const next = new library.Map({
          attributionControl: {compact: true},
          ...current.options,
          ...Object.fromEntries(Object.entries(start).filter(([, value]) => value !== undefined)),
          container,
          style: current.style,
        });

        created = next;
        appliedStyle.current = current.style;
        next.on("style.load", () => {
          styleCount.current += 1;
          setStyleVersion(styleCount.current);
        });
        next.on("move", () => {
          if (!latest.current.onViewportChange) return;
          const moved = readViewport(next);

          reported.current = [...reported.current.slice(-59), moved];
          latest.current.onViewportChange(moved);
        });
        next.on("error", ({error}) => {
          if (latest.current.onError) latest.current.onError(error);
          else console.error(error);
        });
        setInstance({library, map: next});
      })
      .catch((error: Error) => {
        if (!isCurrent) return;
        setFailed(true);
        if (latest.current.onError) latest.current.onError(error);
        else console.error(error);
      });

    return () => {
      isCurrent = false;
      if (created) removeMap(created);
      setInstance(null);
      setStyleVersion(0);
    };
  }, []);

  useEffect(() => {
    if (!map || appliedStyle.current === style) return;
    appliedStyle.current = style;
    setStyleVersion(0);
    map.setStyle(style, {diff: false});
  }, [map, style]);

  useEffect(() => {
    if (!map || !viewport) return;
    const index = reported.current.findIndex((item) => isSameViewport(item, viewport));

    if (index !== -1) {
      // It is an answer to our own report, and the map may have moved on since.
      reported.current = reported.current.slice(index + 1);

      return;
    }
    if (!isSameViewport(readViewport(map), viewport)) map.jumpTo(viewport);
  }, [map, viewport]);

  useEffect(() => {
    if (map && ariaLabel) map.getCanvas().setAttribute("aria-label", ariaLabel);
  }, [ariaLabel, map]);

  // It is `null` until then, like any other ref.
  useImperativeHandle(ref, () => map as MapLibreMap, [map]);

  const context = useMemo<MapContextValue>(
    () => ({library: instance?.library ?? null, map, rootRef, styleVersion, theme}),
    [instance, map, styleVersion, theme],
  );
  const isVeiled = isLoading || (!styleVersion && !hasFailed);

  return (
    <MapContext value={context}>
      <div
        ref={rootRef}
        aria-busy={isVeiled}
        data-slot="map"
        {...elementProps}
        className={cx("map", className)}
      >
        <div ref={containerRef} className="map__canvas" data-slot="map-canvas" />
        {isVeiled && (
          <div aria-hidden="true" className="map__loader" data-slot="map-loader">
            <Spinner className="map__loader-spinner" color="current" size="sm" />
          </div>
        )}
        {children}
      </div>
    </MapContext>
  );
}
MapRoot.displayName = "Map";

export const Map = Object.assign(MapRoot, {
  Arc: MapArc,
  ClusterLayer: MapClusterLayer,
  CompassControl: MapCompassControl,
  ControlButton: MapControlButton,
  ControlGroup: MapControlGroup,
  Controls: MapControls,
  ControlSeparator: MapControlSeparator,
  FullscreenControl: MapFullscreenControl,
  Heatmap: MapHeatmap,
  LocateControl: MapLocateControl,
  Marker: MapMarker,
  MarkerContent: MapMarkerContent,
  MarkerDot: MapMarkerDot,
  MarkerLabel: MapMarkerLabel,
  MarkerPopup: MapMarkerPopup,
  MarkerTooltip: MapMarkerTooltip,
  Popup: MapPopup,
  Root: MapRoot,
  Route: MapRoute,
  Zone: MapZone,
  ZoomControl: MapZoomControl,
});
