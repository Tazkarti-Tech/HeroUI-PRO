"use client";

import type {ComponentPropsWithRef, ReactNode} from "react";
import type {ButtonProps} from "react-aria-components";

import {Spinner} from "@heroui/react";
import {useEffect, useRef, useState, useSyncExternalStore} from "react";
import {Button} from "react-aria-components";

import {composeClass, cx} from "../../utils/cx.ts";
import {ExpandIcon, LocateIcon, MinusIcon, PlusIcon, ShrinkIcon} from "../../utils/icons.tsx";
import {isRemoved, useMapContext} from "./context.ts";

export type MapControlsPosition = "top-left" | "top-right" | "bottom-left" | "bottom-right";

export interface MapControlsProps extends ComponentPropsWithRef<"div"> {
  /** @default "bottom-right" */
  position?: MapControlsPosition;
}

export function MapControls({className, position = "bottom-right", ...props}: MapControlsProps) {
  return (
    <div
      className={cx("map__controls", `map__controls--${position}`, className)}
      data-slot="map-controls"
      {...props}
    />
  );
}
MapControls.displayName = "Map.Controls";

export type MapControlGroupProps = ComponentPropsWithRef<"div">;

export function MapControlGroup({className, ...props}: MapControlGroupProps) {
  return (
    <div
      className={cx("map__control-group", className)}
      data-slot="map-control-group"
      role="group"
      {...props}
    />
  );
}
MapControlGroup.displayName = "Map.ControlGroup";

export type MapControlButtonProps = ButtonProps;

/** Unavailable until the map has loaded. */
export function MapControlButton({className, isDisabled, ...props}: MapControlButtonProps) {
  const {map} = useMapContext();

  return (
    <Button
      className={composeClass(className, "map__control-button")}
      data-slot="map-control-button"
      isDisabled={isDisabled || !map}
      {...props}
    />
  );
}
MapControlButton.displayName = "Map.ControlButton";

export type MapControlSeparatorProps = ComponentPropsWithRef<"span">;

/** Goes first inside the button that it separates from the one before. */
export function MapControlSeparator({className, ...props}: MapControlSeparatorProps) {
  return (
    <span
      aria-hidden="true"
      className={cx("map__control-separator", className)}
      data-slot="map-control-separator"
      {...props}
    />
  );
}
MapControlSeparator.displayName = "Map.ControlSeparator";

export interface MapZoomControlProps extends MapControlGroupProps {
  /** @default "Zoom in" */
  zoomInLabel?: string;
  /** @default "Zoom out" */
  zoomOutLabel?: string;
}

export function MapZoomControl({
  zoomInLabel = "Zoom in",
  zoomOutLabel = "Zoom out",
  ...props
}: MapZoomControlProps) {
  const {map} = useMapContext();

  return (
    <MapControlGroup {...props}>
      <MapControlButton aria-label={zoomInLabel} onPress={() => map?.zoomIn()}>
        <PlusIcon className="map__control-icon" />
      </MapControlButton>
      <MapControlButton aria-label={zoomOutLabel} onPress={() => map?.zoomOut()}>
        <MapControlSeparator />
        <MinusIcon className="map__control-icon" />
      </MapControlButton>
    </MapControlGroup>
  );
}
MapZoomControl.displayName = "Map.ZoomControl";

interface SingleControlProps extends Omit<MapControlGroupProps, "children"> {
  children?: ReactNode;
}

export interface MapCompassControlProps extends SingleControlProps {
  /** @default "Reset bearing to north" */
  label?: string;
}

export function MapCompassControl({
  children,
  label = "Reset bearing to north",
  ...props
}: MapCompassControlProps) {
  const {map} = useMapContext();
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!map) return;
    const update = () => {
      if (!ref.current) return;
      ref.current.style.transform = `rotateX(${map.getPitch()}deg) rotateZ(${-map.getBearing()}deg)`;
    };

    update();
    map.on("rotate", update);
    map.on("pitch", update);

    return () => {
      map.off("rotate", update);
      map.off("pitch", update);
    };
  }, [map]);

  return (
    <MapControlGroup {...props}>
      <MapControlButton aria-label={label} onPress={() => map?.resetNorthPitch()}>
        <span ref={ref} className="map__compass-icon" data-slot="map-compass-icon">
          {children ?? (
            <svg aria-hidden="true" fill="none" height="16" viewBox="0 0 16 16" width="16">
              <path d="M8 1.5 10.5 8h-5L8 1.5Z" fill="var(--danger)" />
              <path d="M8 14.5 5.5 8h5L8 14.5Z" fill="currentColor" opacity="0.35" />
            </svg>
          )}
        </span>
      </MapControlButton>
    </MapControlGroup>
  );
}
MapCompassControl.displayName = "Map.CompassControl";

export interface MapLocation {
  /** In meters. */
  accuracy: number;
  latitude: number;
  longitude: number;
}

export interface MapLocateControlProps extends Omit<SingleControlProps, "onError"> {
  /** @default "Find my location" */
  label?: string;
  /** Zoom level that the map flies to. @default 14 */
  zoom?: number;
  /** Called with the location, to draw a marker there for example. */
  onLocate?: (location: MapLocation) => void;
  /** Called when the location is unknown, or may not be used. */
  onLocateError?: (error: GeolocationPositionError) => void;
}

export function MapLocateControl({
  children,
  label = "Find my location",
  onLocate,
  onLocateError,
  zoom = 14,
  ...props
}: MapLocateControlProps) {
  const {map} = useMapContext();
  const [isPending, setPending] = useState(false);
  const locate = () => {
    if (!map || isPending || !("geolocation" in navigator)) return;
    setPending(true);
    navigator.geolocation.getCurrentPosition(
      ({coords: {accuracy, latitude, longitude}}) => {
        if (isRemoved(map)) return;
        setPending(false);
        map.flyTo({center: [longitude, latitude], zoom: Math.max(zoom, map.getZoom())});
        onLocate?.({accuracy, latitude, longitude});
      },
      (error) => {
        if (isRemoved(map)) return;
        setPending(false);
        onLocateError?.(error);
      },
      {enableHighAccuracy: true, timeout: 15_000},
    );
  };

  return (
    <MapControlGroup {...props}>
      <MapControlButton aria-label={label} isPending={isPending} onPress={locate}>
        {isPending ? (
          <Spinner className="map__control-spinner" color="current" size="sm" />
        ) : (
          (children ?? <LocateIcon className="map__control-icon" />)
        )}
      </MapControlButton>
    </MapControlGroup>
  );
}
MapLocateControl.displayName = "Map.LocateControl";

function subscribeToFullscreen(onChange: () => void) {
  document.addEventListener("fullscreenchange", onChange);

  return () => document.removeEventListener("fullscreenchange", onChange);
}

export interface MapFullscreenControlProps extends SingleControlProps {
  /** @default "Toggle fullscreen" */
  label?: string;
}

/** Hidden where the browser has no fullscreen for elements, as on iPhones. */
export function MapFullscreenControl({
  children,
  label = "Toggle fullscreen",
  ...props
}: MapFullscreenControlProps) {
  const {rootRef} = useMapContext();
  const isFullscreen = useSyncExternalStore(
    subscribeToFullscreen,
    () => document.fullscreenElement !== null && document.fullscreenElement === rootRef.current,
    () => false,
  );
  const isSupported = useSyncExternalStore(
    subscribeToFullscreen,
    () => document.fullscreenEnabled === true,
    () => true,
  );

  if (!isSupported) return null;
  const Icon = isFullscreen ? ShrinkIcon : ExpandIcon;

  return (
    <MapControlGroup {...props}>
      <MapControlButton
        aria-label={label}
        aria-pressed={isFullscreen}
        onPress={() =>
          void (isFullscreen ? document.exitFullscreen() : rootRef.current?.requestFullscreen())
        }
      >
        {children ?? <Icon className="map__control-icon" />}
      </MapControlButton>
    </MapControlGroup>
  );
}
MapFullscreenControl.displayName = "Map.FullscreenControl";
