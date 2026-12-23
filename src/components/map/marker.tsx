"use client";

import type {
  Alignment,
  Map as MapLibreMap,
  Marker,
  Offset,
  PointLike,
  PositionAnchor,
} from "maplibre-gl";
import type * as MapLibre from "maplibre-gl";
import type {ComponentPropsWithRef, CSSProperties, ReactNode, RefObject} from "react";
import type {LngLat} from "./geometry.ts";

import {
  createContext,
  use,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {createPortal} from "react-dom";

import {cx} from "../../utils/cx.ts";
import {useMapContext} from "./context.ts";
import {PopupContent, PopupSurface} from "./popup.tsx";

interface MarkerContextValue {
  addPopup: () => () => void;
  element: HTMLElement;
  /** Set when the popup was opened with the keyboard, so that focus moves into it. */
  isFocused: boolean;
  isOpen: boolean;
  lngLat: LngLat;
  markerRef: RefObject<Marker | null>;
  setOpen: (isOpen: boolean) => void;
}

const MarkerContext = createContext<MarkerContextValue | null>(null);

function useMarkerContext() {
  const context = use(MarkerContext);

  if (!context) throw new Error("Marker parts must be rendered inside <Map.Marker>.");

  return context;
}

/** Closes the open marker popup of a map. There is one at a time. */
const openPopups = new WeakMap<MapLibreMap, () => void>();

/* -------------------------------------------------------------------------------------------------
 * Marker
 * -----------------------------------------------------------------------------------------------*/

export interface MapMarkerProps {
  latitude: number;
  longitude: number;
  "aria-label"?: string;
  /** @default a marker dot */
  children?: ReactNode;
  className?: string;
  /** @default false */
  draggable?: boolean;
  onClick?: (event: MouseEvent) => void;
  onDragStart?: (position: {lat: number; lng: number}) => void;
  onDrag?: (position: {lat: number; lng: number}) => void;
  onDragEnd?: (position: {lat: number; lng: number}) => void;
  /** Side of the marker that is at the point. @default "center" */
  anchor?: PositionAnchor;
  /** Distance from the point in pixels. */
  offset?: PointLike;
  /** In degrees, clockwise. */
  rotation?: number;
  /** `map` turns the marker with the map. */
  rotationAlignment?: Alignment;
  /** `map` lays the marker flat on a tilted map. */
  pitchAlignment?: Alignment;
}

export function MapMarker(props: MapMarkerProps) {
  const {library, map} = useMapContext();

  if (!library || !map) return null;

  return <MarkerRoot library={library} map={map} {...props} />;
}
MapMarker.displayName = "Map.Marker";

interface MarkerRootProps extends MapMarkerProps {
  library: typeof MapLibre;
  map: MapLibreMap;
}

function MarkerRoot({
  "aria-label": ariaLabel,
  anchor = "center",
  children,
  className,
  draggable = false,
  latitude,
  library,
  longitude,
  map,
  offset = [0, 0],
  onClick,
  onDrag,
  onDragEnd,
  onDragStart,
  pitchAlignment = "auto",
  rotation = 0,
  rotationAlignment = "auto",
}: MarkerRootProps) {
  const [element] = useState(() => document.createElement("div"));
  const markerRef = useRef<Marker | null>(null);
  const [popupCount, setPopupCount] = useState(0);
  const [isOpen, setOpen] = useState(false);
  const [isFocused, setFocused] = useState(false);
  const [dragged, setDragged] = useState<{from: LngLat; to: LngLat} | null>(null);
  const hasPopup = popupCount > 0;
  const isButton = hasPopup || onClick !== undefined || draggable;
  const [offsetX, offsetY] = Array.isArray(offset) ? offset : [offset.x, offset.y];
  // A dragged marker stays where it was dropped until its position is changed from outside.
  const isDragged = dragged?.from[0] === longitude && dragged.from[1] === latitude;
  const [lng, lat] = isDragged ? dragged.to : [longitude, latitude];
  const latest = useRef({hasPopup, latitude, longitude, onClick, onDrag, onDragEnd, onDragStart});

  latest.current = {hasPopup, latitude, longitude, onClick, onDrag, onDragEnd, onDragStart};

  useLayoutEffect(() => {
    const {current} = latest;
    const marker = new library.Marker({anchor, element})
      .setLngLat([current.longitude, current.latitude])
      .addTo(map);
    const track = () => {
      const {lat: toLat, lng: toLng} = marker.getLngLat();

      setDragged({
        from: [latest.current.longitude, latest.current.latitude],
        to: [toLng, toLat],
      });

      return {lat: toLat, lng: toLng};
    };

    element.classList.add("map__marker");
    element.dataset["slot"] = "map-marker";
    marker.on("dragstart", () => latest.current.onDragStart?.(track()));
    marker.on("drag", () => latest.current.onDrag?.(track()));
    marker.on("dragend", () => latest.current.onDragEnd?.(track()));
    markerRef.current = marker;

    return () => {
      markerRef.current = null;
      marker.remove();
    };
  }, [anchor, element, library, map]);

  useLayoutEffect(() => {
    markerRef.current?.setLngLat([lng, lat]);
  }, [lat, lng]);

  useLayoutEffect(() => {
    markerRef.current
      ?.setOffset([offsetX, offsetY])
      .setRotation(rotation)
      .setRotationAlignment(rotationAlignment)
      .setPitchAlignment(pitchAlignment)
      .setDraggable(draggable);
  }, [anchor, draggable, offsetX, offsetY, pitchAlignment, rotation, rotationAlignment]);

  useLayoutEffect(() => {
    const names = className?.split(/\s+/).filter(Boolean) ?? [];

    element.classList.add(...names);

    return () => element.classList.remove(...names);
  }, [className, element]);

  useLayoutEffect(() => {
    const attributes = {
      "aria-expanded": hasPopup ? String(isOpen) : null,
      "aria-haspopup": hasPopup ? "dialog" : null,
      // MapLibre names every marker "Map marker", which hides the text inside.
      "aria-label": ariaLabel ?? null,
      role: isButton ? "button" : ariaLabel ? "img" : null,
      tabindex: isButton ? "0" : null,
    };

    for (const [name, value] of Object.entries(attributes)) {
      if (value === null) element.removeAttribute(name);
      else element.setAttribute(name, value);
    }
  }, [anchor, ariaLabel, element, hasPopup, isButton, isOpen]);

  useEffect(() => {
    const handleClick = (event: MouseEvent) => {
      latest.current.onClick?.(event);
      if (!latest.current.hasPopup) return;
      setFocused(event.detail === 0);
      setOpen((current) => !current);
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.target !== element || (event.key !== "Enter" && event.key !== " ")) return;
      event.preventDefault();
      element.click();
    };

    element.addEventListener("click", handleClick);
    element.addEventListener("keydown", handleKeyDown);

    return () => {
      element.removeEventListener("click", handleClick);
      element.removeEventListener("keydown", handleKeyDown);
    };
  }, [element]);

  const addPopup = useCallback(() => {
    setPopupCount((count) => count + 1);

    return () => setPopupCount((count) => count - 1);
  }, []);
  const context = useMemo<MarkerContextValue>(
    () => ({addPopup, element, isFocused, isOpen, lngLat: [lng, lat], markerRef, setOpen}),
    [addPopup, element, isFocused, isOpen, lat, lng],
  );

  return <MarkerContext value={context}>{children ?? <MapMarkerContent />}</MarkerContext>;
}

/* -------------------------------------------------------------------------------------------------
 * Content
 * -----------------------------------------------------------------------------------------------*/

export type MapMarkerContentProps = ComponentPropsWithRef<"div">;

export function MapMarkerContent({children, className, ...props}: MapMarkerContentProps) {
  const {element} = useMarkerContext();

  return createPortal(
    <div
      className={cx("map__marker-content", className)}
      data-slot="map-marker-content"
      {...props}
    >
      {children ?? <MapMarkerDot />}
    </div>,
    element,
  );
}
MapMarkerContent.displayName = "Map.MarkerContent";

export interface MapMarkerDotProps extends ComponentPropsWithRef<"span"> {
  /** @default var(--map-marker-color) */
  color?: string;
  /** @default var(--map-marker-ring-color) */
  ringColor?: string;
}

export function MapMarkerDot({className, color, ringColor, style, ...props}: MapMarkerDotProps) {
  return (
    <span
      className={cx("map__default-marker", className)}
      data-slot="map-default-marker"
      style={
        {
          ...(color && {"--map-marker-color": color}),
          ...(ringColor && {"--map-marker-ring-color": ringColor}),
          ...style,
        } as CSSProperties
      }
      {...props}
    />
  );
}
MapMarkerDot.displayName = "Map.MarkerDot";

export interface MapMarkerLabelProps extends ComponentPropsWithRef<"span"> {
  /** @default "top" */
  position?: "top" | "bottom";
}

export function MapMarkerLabel({className, position = "top", ...props}: MapMarkerLabelProps) {
  return (
    <span
      className={cx("map__marker-label", `map__marker-label--${position}`, className)}
      data-slot="map-marker-label"
      {...props}
    />
  );
}
MapMarkerLabel.displayName = "Map.MarkerLabel";

/* -------------------------------------------------------------------------------------------------
 * Tooltip and popup
 * -----------------------------------------------------------------------------------------------*/

/** Keeps `gap` pixels between a popup and the marker, whatever its size and anchor are. */
function getMarkerOffset(
  map: MapLibreMap,
  marker: Marker | null,
  element: Element,
  gap: number,
): Offset {
  if (!marker) return gap;
  const point = map.project(marker.getLngLat());
  const box = map.getContainer().getBoundingClientRect();
  const rect = element.getBoundingClientRect();
  const [x, y] = [box.left + point.x, box.top + point.y];
  const [centerX, centerY] = [(rect.left + rect.right) / 2 - x, (rect.top + rect.bottom) / 2 - y];
  const below: [number, number] = [centerX, rect.bottom - y + gap];
  const above: [number, number] = [centerX, rect.top - y - gap];

  return {
    bottom: above,
    "bottom-left": above,
    "bottom-right": above,
    center: [centerX, centerY],
    left: [rect.right - x + gap, centerY],
    right: [rect.left - x - gap, centerY],
    top: below,
    "top-left": below,
    "top-right": below,
  };
}

interface MarkerPopupPlacementProps {
  /** Side of the popup that is at the marker. @default where it fits */
  anchor?: PositionAnchor;
  /** Pixels between the marker and the popup. @default 8 */
  offset?: number;
}

export interface MapMarkerTooltipProps
  extends ComponentPropsWithRef<"div">,
    MarkerPopupPlacementProps {}

export function MapMarkerTooltip({
  className,
  id: idProp,
  offset = 8,
  ...props
}: MapMarkerTooltipProps) {
  const {map} = useMapContext();
  const {element, isOpen, lngLat, markerRef} = useMarkerContext();
  const [isShown, setShown] = useState(false);
  const ownId = useId();
  const id = idProp ?? ownId;
  const isVisible = isShown && !isOpen;

  useEffect(() => {
    const show = (event: PointerEvent) => event.pointerType !== "touch" && setShown(true);
    const hide = () => setShown(false);
    const onFocus = () => element.matches(":focus-visible") && setShown(true);
    const onKeyDown = (event: KeyboardEvent) => event.key === "Escape" && setShown(false);

    element.addEventListener("pointerenter", show);
    element.addEventListener("pointerleave", hide);
    element.addEventListener("focus", onFocus);
    element.addEventListener("blur", hide);
    element.addEventListener("keydown", onKeyDown);

    return () => {
      element.removeEventListener("pointerenter", show);
      element.removeEventListener("pointerleave", hide);
      element.removeEventListener("focus", onFocus);
      element.removeEventListener("blur", hide);
      element.removeEventListener("keydown", onKeyDown);
    };
  }, [element]);

  useEffect(() => {
    if (!isVisible) return;
    element.setAttribute("aria-describedby", id);

    return () => element.removeAttribute("aria-describedby");
  }, [element, id, isVisible]);

  if (!map || !isVisible) return null;

  return (
    <PopupSurface
      className={cx("map__tooltip", className)}
      data-slot="map-tooltip"
      id={id}
      lngLat={lngLat}
      offset={() => getMarkerOffset(map, markerRef.current, element, offset)}
      role="tooltip"
      {...props}
    />
  );
}
MapMarkerTooltip.displayName = "Map.MarkerTooltip";

export interface MapMarkerPopupProps
  extends ComponentPropsWithRef<"div">,
    MarkerPopupPlacementProps {
  /** @default false */
  closeButton?: boolean;
  /** @default "Close popup" */
  closeButtonLabel?: string;
}

export function MapMarkerPopup({offset = 8, ...props}: MapMarkerPopupProps) {
  const {map} = useMapContext();
  const {addPopup, element, isFocused, isOpen, lngLat, markerRef, setOpen} = useMarkerContext();
  const contentRef = useRef<HTMLDivElement>(null);
  const close = useCallback(() => {
    if (contentRef.current?.contains(document.activeElement)) element.focus();
    setOpen(false);
  }, [element, setOpen]);

  useEffect(() => addPopup(), [addPopup]);

  useEffect(() => {
    if (!isOpen || !map) return;
    openPopups.get(map)?.();
    openPopups.set(map, close);

    return () => {
      if (openPopups.get(map) === close) openPopups.delete(map);
    };
  }, [close, isOpen, map]);

  if (!map || !isOpen) return null;

  return (
    <PopupContent
      ref={contentRef}
      aria-label={element.getAttribute("aria-label") ?? element.textContent ?? undefined}
      closeOnClick
      isFocused={isFocused}
      lngLat={lngLat}
      offset={() => getMarkerOffset(map, markerRef.current, element, offset)}
      role="dialog"
      tabIndex={-1}
      onClose={close}
      onClosePress={close}
      {...props}
    />
  );
}
MapMarkerPopup.displayName = "Map.MarkerPopup";
