import type {LngLat, MapProps, MapViewport} from "@tazkarti-tech/ui/map";
import type {Demo} from "../demo.ts";
import type {ReactNode} from "react";

import {Avatar, Card, Chip} from "@heroui/react";
import {Map} from "@tazkarti-tech/ui/map";
import workerUrl from "maplibre-gl/dist/maplibre-gl-worker.mjs?url";
import {useEffect, useMemo, useState} from "react";

const styles = {
  dark: "https://tiles.openfreemap.org/styles/dark",
  light: "https://tiles.openfreemap.org/styles/positron",
};

/** On a page with other examples, scrolling should not zoom the map under the pointer. */
const isAlone = () => typeof window !== "undefined" && window.location.hash.split("/").length > 2;

const Base = (props: MapProps) => (
  <Map
    className="h-[480px] rounded-2xl border border-separator"
    styles={styles}
    cooperativeGestures={!isAlone()}
    workerUrl={workerUrl}
    {...props}
  />
);

const Panel = ({children, subtitle, title}: {children?: ReactNode; subtitle: string; title: string}) => (
  <Card className="absolute start-4 top-4 z-[4] w-64 gap-3">
    <Card.Header>
      <Card.Title>{title}</Card.Title>
      <Card.Description>{subtitle}</Card.Description>
    </Card.Header>
    {children}
  </Card>
);

const CAIRO: LngLat = [31.2357, 30.0444];
const ROUTE: LngLat[] = [
  [31.2243, 30.0626], [31.2262, 30.0588], [31.2289, 30.0551], [31.2316, 30.0512],
  [31.2336, 30.0478], [31.2357, 30.0444], [31.2392, 30.0421], [31.2438, 30.0402],
];

function Route() {
  return (
    <Base aria-label="Delivery route" center={[31.234, 30.0515]} zoom={13.4}>
      <Map.Route coordinates={ROUTE} />
      <Map.Marker latitude={ROUTE[0]![1]} longitude={ROUTE[0]![0]}>
        <Map.MarkerContent>
          <Map.MarkerDot />
          <Map.MarkerLabel>Start</Map.MarkerLabel>
        </Map.MarkerContent>
        <Map.MarkerTooltip>Zamalek box office</Map.MarkerTooltip>
      </Map.Marker>
      <Map.Marker aria-label="Garden City" latitude={ROUTE.at(-1)![1]} longitude={ROUTE.at(-1)![0]}>
        <Map.MarkerContent>
          <Map.MarkerDot color="var(--success)" />
          <Map.MarkerLabel position="bottom">Stadium</Map.MarkerLabel>
        </Map.MarkerContent>
        <Map.MarkerPopup closeButton>
          <p className="font-medium">Match tickets</p>
          <p className="text-muted">Arrives 7:40 PM</p>
        </Map.MarkerPopup>
      </Map.Marker>
      <Panel subtitle="Downtown Cairo" title="Route planner" />
      <Map.Controls>
        <Map.ZoomControl />
        <Map.CompassControl />
        <Map.LocateControl />
        <Map.FullscreenControl />
      </Map.Controls>
    </Base>
  );
}

const VENUES = [
  {id: "cairo", latitude: 30.0692, longitude: 31.3123, name: "Cairo Stadium", price: "EGP 250"},
  {id: "salam", latitude: 30.1702, longitude: 31.4345, name: "Al Salam Stadium", price: "EGP 180"},
  {id: "opera", latitude: 30.0427, longitude: 31.2243, name: "Opera House", price: "EGP 400"},
  {id: "pyramids", latitude: 29.9765, longitude: 31.1313, name: "Giza Plateau", price: "EGP 950"},
];

function Venues() {
  const [selected, setSelected] = useState<string | null>("opera");
  const venue = VENUES.find(({id}) => id === selected);

  return (
    <Base center={[31.28, 30.06]} zoom={10.4}>
      {VENUES.map(({id, latitude, longitude, name, price}) => (
        <Map.Marker
          key={id}
          aria-label={`${name}, ${price}`}
          latitude={latitude}
          longitude={longitude}
          onClick={() => setSelected(id)}
        >
          <Map.MarkerContent>
            <span
              className={`rounded-full px-2.5 py-1 text-xs font-semibold shadow-surface ${
                id === selected ? "bg-foreground text-background" : "bg-overlay"
              }`}
            >
              {price}
            </span>
          </Map.MarkerContent>
        </Map.Marker>
      ))}
      {venue && (
        <Map.Popup
          key={venue.id}
          closeButton
          latitude={venue.latitude}
          longitude={venue.longitude}
          offset={18}
          onClose={() => setSelected(null)}
        >
          <p className="font-medium">{venue.name}</p>
          <p className="text-muted">From {venue.price}</p>
        </Map.Popup>
      )}
      <Map.Controls position="top-right">
        <Map.ZoomControl />
      </Map.Controls>
    </Base>
  );
}

// The same numbers on every load.
function random(seed: number) {
  let state = seed;

  return () => {
    state = (state * 16807) % 2147483647;

    return state / 2147483647;
  };
}

function scatter(count: number, spread: number) {
  const next = random(7);

  return {
    features: Array.from({length: count}, (_, id) => {
      const [angle, distance] = [next() * 2 * Math.PI, next() ** 2 * spread];

      return {
        geometry: {
          coordinates: [
            CAIRO[0] + Math.cos(angle) * distance,
            CAIRO[1] + Math.sin(angle) * distance * 0.8,
          ],
          type: "Point" as const,
        },
        properties: {id, weight: next()},
        type: "Feature" as const,
      };
    }),
    type: "FeatureCollection" as const,
  };
}

function Clusters() {
  const data = useMemo(() => scatter(1200, 0.5), []);
  const [picked, setPicked] = useState("");

  return (
    <Base center={CAIRO} zoom={9.5}>
      <Map.ClusterLayer
        data={data}
        onPointClick={(feature) => setPicked(`Order ${feature.properties["id"]}`)}
      />
      <Panel subtitle={picked || "1,200 today"} title="Orders" />
      <Map.Controls>
        <Map.ZoomControl />
      </Map.Controls>
    </Base>
  );
}

const AIRPORTS: Record<string, LngLat> = {
  CAI: [31.4056, 30.1219], DXB: [55.3644, 25.2532], HND: [139.7798, 35.5494],
  JED: [39.1565, 21.6796], JFK: [-73.7781, 40.6413], LHR: [-0.4543, 51.47],
};
const FLIGHTS = ["LHR", "DXB", "JED", "JFK", "HND"].map((to) => ({
  from: AIRPORTS["CAI"]!, id: `CAI-${to}`, to: AIRPORTS[to]!,
}));

function Flights() {
  const [hovered, setHovered] = useState<string | null>(null);

  return (
    <Base center={[32, 32]} zoom={1.6}>
      <Map.Arc
        data={FLIGHTS.map((flight) => ({
          ...flight,
          color: flight.id === hovered ? "var(--danger)" : "var(--accent)",
          width: flight.id === hovered ? 4 : 2,
        }))}
        onHover={(flight) => setHovered(flight?.id ?? null)}
      />
      {Object.entries(AIRPORTS).map(([code, [longitude, latitude]]) => (
        <Map.Marker key={code} latitude={latitude} longitude={longitude}>
          <Map.MarkerContent>
            <Map.MarkerDot />
            <Map.MarkerLabel>{code}</Map.MarkerLabel>
          </Map.MarkerContent>
        </Map.Marker>
      ))}
      <Panel subtitle={hovered ?? "Out of Cairo"} title="Flight paths" />
    </Base>
  );
}

function Heat() {
  const data = useMemo(() => scatter(600, 0.12), []);

  return (
    <Base center={CAIRO} zoom={11}>
      <Map.Heatmap data={data} radius={36} weightProperty="weight" />
      <Panel subtitle="Cairo, last hour" title="Pickup demand" />
      <Map.Controls>
        <Map.ZoomControl />
      </Map.Controls>
    </Base>
  );
}

function Zones() {
  const [active, setActive] = useState<string | null>(null);

  return (
    <Base center={[31.27, 30.05]} zoom={11.2}>
      <Map.Zone
        center={[31.3123, 30.0692]}
        color="var(--success)"
        fillOpacity={active === "circle" ? 0.35 : 0.16}
        radius={3500}
        onHover={(isHovered) => setActive(isHovered ? "circle" : null)}
      />
      <Map.Zone
        color="var(--warning)"
        coordinates={[[31.19, 30.07], [31.235, 30.075], [31.245, 30.035], [31.2, 30.02]]}
        dashArray={[2, 2]}
        fillOpacity={active === "area" ? 0.35 : 0.16}
        onHover={(isHovered) => setActive(isHovered ? "area" : null)}
      />
      <Panel subtitle="Same-day delivery" title="Coverage zones">
        <Chip color="success" size="sm">
          {active ?? "2 zones"}
        </Chip>
      </Panel>
    </Base>
  );
}

function Tracking() {
  const [progress, setProgress] = useState(0);
  const [viewport, setViewport] = useState<Partial<MapViewport>>({center: [31.234, 30.0515], zoom: 13});
  const [dropped, setDropped] = useState("");
  const step = Math.min(ROUTE.length - 1, progress);
  const [longitude, latitude] = ROUTE[step]!;

  useEffect(() => {
    const timer = setInterval(() => setProgress((value) => (value + 1) % ROUTE.length), 1500);

    return () => clearInterval(timer);
  }, []);

  return (
    <Base viewport={viewport} onViewportChange={setViewport}>
      <Map.Route color="var(--muted)" coordinates={ROUTE} dashArray={[1, 1.5]} />
      <Map.Route coordinates={ROUTE.slice(0, step + 1)} />
      <Map.Marker aria-label="Courier" latitude={latitude} longitude={longitude}>
        <Map.MarkerContent>
          <Avatar className="border-2 border-background" size="sm">
            <Avatar.Fallback>MO</Avatar.Fallback>
          </Avatar>
        </Map.MarkerContent>
      </Map.Marker>
      <Map.Marker
        draggable
        aria-label="Drop-off"
        latitude={30.0402}
        longitude={31.2438}
        onDragEnd={({lat, lng}) => setDropped(`${lat.toFixed(3)}, ${lng.toFixed(3)}`)}
      >
        <Map.MarkerContent>
          <Map.MarkerDot color="var(--danger)" />
        </Map.MarkerContent>
      </Map.Marker>
      <Panel
        subtitle={dropped || `Zoom ${viewport.zoom?.toFixed(1)}`}
        title="Your order is on the way"
      >
        <button
          className="text-start text-sm text-accent"
          type="button"
          onClick={() => setViewport({bearing: 45, center: CAIRO, pitch: 40, zoom: 14})}
        >
          Center on Tahrir
        </button>
      </Panel>
      <Map.Controls>
        <Map.CompassControl />
      </Map.Controls>
    </Base>
  );
}

export const demos: Demo[] = [
  {component: Route, id: "route", title: "Route, markers and controls"},
  {component: Venues, id: "venues", title: "Price markers with a popup"},
  {component: Clusters, id: "clusters", title: "Clusters"},
  {component: Flights, id: "flights", title: "Arcs"},
  {component: Heat, id: "heatmap", title: "Heatmap"},
  {component: Zones, id: "zones", title: "Zones"},
  {component: Tracking, id: "tracking", title: "Live tracking, controlled viewport"},
  {component: () => <Base isLoading center={CAIRO} zoom={11} />, id: "loading", title: "Loading"},
];
