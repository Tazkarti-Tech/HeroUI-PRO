"use client";

import type {Offset, Popup, PositionAnchor} from "maplibre-gl";
import type {ComponentPropsWithRef} from "react";
import type {LngLat} from "./geometry.ts";

import {CloseButton} from "@heroui/react";
import {useEffect, useLayoutEffect, useRef, useState} from "react";
import {createPortal} from "react-dom";

import {cx} from "../../utils/cx.ts";
import {useMapContext} from "./context.ts";

interface PopupSurfaceProps extends ComponentPropsWithRef<"div"> {
  anchor?: PositionAnchor | undefined;
  closeOnClick?: boolean;
  /** Moves focus to the content when it opens. */
  isFocused?: boolean;
  lngLat: LngLat;
  offset?: Offset | (() => Offset) | undefined;
  onClose?: ((reason: "click" | "escape") => void) | undefined;
}

/** Content that MapLibre keeps at a point. Only for use once the map has loaded. */
export function PopupSurface({
  anchor,
  children,
  closeOnClick = false,
  isFocused = false,
  lngLat: [longitude, latitude],
  offset,
  onClose,
  ...props
}: PopupSurfaceProps) {
  const {library, map, rootRef} = useMapContext();
  const [host] = useState(() => document.createElement("div"));
  const popupRef = useRef<Popup | null>(null);
  const latest = useRef({latitude, longitude, offset, onClose});

  latest.current = {latitude, longitude, offset, onClose};

  useLayoutEffect(() => {
    if (!library || !map) return;
    const {current} = latest;
    const value = typeof current.offset === "function" ? current.offset() : current.offset;
    const popup = new library.Popup({
      closeButton: false,
      closeOnClick: false,
      focusAfterOpen: false,
      maxWidth: "none",
      offset: value ?? 0,
      ...(anchor ? {anchor} : undefined),
    });

    popup.setLngLat([current.longitude, current.latitude]).setDOMContent(host).addTo(map);
    popupRef.current = popup;

    return () => {
      popupRef.current = null;
      popup.remove();
    };
  }, [anchor, host, library, map]);

  useLayoutEffect(() => {
    popupRef.current?.setLngLat([longitude, latitude]);
  }, [latitude, longitude]);

  useEffect(() => {
    const root = rootRef.current;

    if (!map || !root) return;
    const openedAt = performance.now();
    const onMapClick = ({originalEvent}: {originalEvent: MouseEvent}) => {
      // The click that opened the popup may still be on its way to the map.
      if (originalEvent.timeStamp > openedAt) latest.current.onClose?.("click");
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !event.defaultPrevented) latest.current.onClose?.("escape");
    };

    if (closeOnClick) map.on("click", onMapClick);
    root.addEventListener("keydown", onKeyDown);

    return () => {
      map.off("click", onMapClick);
      root.removeEventListener("keydown", onKeyDown);
    };
  }, [closeOnClick, map, rootRef]);

  useEffect(() => {
    if (isFocused) (host.firstElementChild as HTMLElement | null)?.focus();
  }, [host, isFocused]);

  return createPortal(<div {...props}>{children}</div>, host);
}

interface PopupContentProps extends PopupSurfaceProps {
  closeButton?: boolean | undefined;
  closeButtonLabel?: string | undefined;
  onClosePress: () => void;
}

export function PopupContent({
  children,
  className,
  closeButton = false,
  closeButtonLabel = "Close popup",
  onClosePress,
  ...props
}: PopupContentProps) {
  return (
    <PopupSurface
      className={cx("map__popup-content", className)}
      data-closable={closeButton || undefined}
      data-slot="map-popup-content"
      {...props}
    >
      {children}
      {closeButton && (
        <CloseButton
          aria-label={closeButtonLabel}
          className="map__popup-close-button"
          onPress={onClosePress}
        />
      )}
    </PopupSurface>
  );
}

export interface MapPopupProps extends Omit<ComponentPropsWithRef<"div">, "color"> {
  latitude: number;
  longitude: number;
  /** @default false */
  closeButton?: boolean;
  /** @default "Close popup" */
  closeButtonLabel?: string;
  /** Closes the popup when the map is clicked. @default true */
  closeOnClick?: boolean;
  /** Side of the popup that is at the point. @default where it fits */
  anchor?: PositionAnchor;
  /** Distance from the point in pixels. @default 0 */
  offset?: Offset;
  /** The popup stays closed until it is mounted again, so stop rendering it here. */
  onClose?: () => void;
}

export function MapPopup({
  closeOnClick = true,
  latitude,
  longitude,
  onClose,
  ...props
}: MapPopupProps) {
  const {map} = useMapContext();
  const [isClosed, setClosed] = useState(false);

  if (!map || isClosed) return null;
  const close = () => {
    setClosed(true);
    onClose?.();
  };

  return (
    <PopupContent
      closeOnClick={closeOnClick}
      lngLat={[longitude, latitude]}
      onClose={close}
      onClosePress={close}
      {...props}
    />
  );
}
MapPopup.displayName = "Map.Popup";
