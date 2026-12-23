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
import {MapRoot} from "./map.tsx";
import {
  MapMarker,
  MapMarkerContent,
  MapMarkerDot,
  MapMarkerLabel,
  MapMarkerPopup,
  MapMarkerTooltip,
} from "./marker.tsx";
import {MapPopup} from "./popup.tsx";

export * from "./controls.tsx";
export * from "./layers.tsx";
export * from "./map.tsx";
export * from "./marker.tsx";
export {MapPopup} from "./popup.tsx";
export type {MapPopupProps} from "./popup.tsx";
export {useMap} from "./context.ts";
export type {MapTheme} from "./context.ts";
export {getArc, getCircle} from "./geometry.ts";
export type {LngLat} from "./geometry.ts";

// Put together outside the client files, so that the parts also work in server components.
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
