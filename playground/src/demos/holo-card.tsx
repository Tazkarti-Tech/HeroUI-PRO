import type {Demo} from "../demo.ts";
import type {HoloCardRootProps} from "@tazkarti-tech/ui";
import type {CSSProperties, ReactNode} from "react";

import {QrCode, StarFill} from "@gravity-ui/icons";
import {HoloCard} from "@tazkarti-tech/ui";

const size = (width: number, height: number) =>
  ({"--holo-card-height": `${height}px`, "--holo-card-width": `${width}px`}) as CSSProperties;

function Face({children, image, ...props}: HoloCardRootProps & {image?: ReactNode}) {
  return (
    <HoloCard {...props}>
      <HoloCard.Rotator>
        <HoloCard.Frame>
          <HoloCard.Surface>
            {image}
            <HoloCard.Inset />
            <HoloCard.Pattern />
            {children}
            <HoloCard.Shine />
          </HoloCard.Surface>
        </HoloCard.Frame>
      </HoloCard.Rotator>
    </HoloCard>
  );
}

const Center = ({children}: {children: ReactNode}) => (
  <HoloCard.Content className="items-center justify-center text-lg font-semibold">
    {children}
  </HoloCard.Content>
);

const GRADIENTS = {
  Emerald: "linear-gradient(160deg, #10b981, #064e3b)",
  Ocean: "linear-gradient(160deg, #0ea5e9, #0c4a6e)",
  Violet: "linear-gradient(160deg, #8b5cf6, #4c1d95)",
};

/** A little stadium scene, drawn here so that the page needs no image files. */
const art = (sky: string, light: string) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 210 294"><defs><linearGradient id="s" x2="0" y2="1"><stop stop-color="${sky}"/><stop offset="1" stop-color="#0b1020"/></linearGradient></defs><rect width="210" height="294" fill="url(#s)"/><g fill="${light}" opacity=".35"><path d="M20 60 90 220H0Z"/><path d="m190 60 20 160h-90Z"/></g><path d="M0 210q105-46 210 0v84H0Z" fill="#14532d"/><path d="M0 232q105-40 210 0M105 190v104" stroke="#fff" stroke-opacity=".5" stroke-width="2" fill="none"/><circle cx="105" cy="246" r="24" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="2"/><circle cx="105" cy="140" r="30" fill="#fff"/><path d="m105 124 15 11-6 18H96l-6-18Z" fill="#111827"/></svg>`,
  )}`;

const ART = [
  ["#1d4ed8", "#bfdbfe"],
  ["#be123c", "#fecdd3"],
  ["#a16207", "#fef08a"],
  ["#6d28d9", "#ddd6fe"],
  ["#0f766e", "#99f6e4"],
  ["#c2410c", "#fed7aa"],
] as const;

export const demos: Demo[] = [
  {
    component: () => (
      <Face>
        <HoloCard.Content className="flex-col items-center justify-center gap-1">
          <span className="text-3xl font-bold">Mona Adel</span>
          <span className="text-xs text-white/60">Season ticket 2026</span>
        </HoloCard.Content>
        <HoloCard.Content className="items-start justify-center pt-10">
          <StarFill className="size-6 text-white/70" />
        </HoloCard.Content>
        <HoloCard.Content className="items-end justify-between p-9 text-sm">
          <span>
            <span className="block text-xs text-white/50">Gate</span>4
          </span>
          <span className="text-end">
            <span className="block text-xs text-white/50">Member</span>#0999
          </span>
        </HoloCard.Content>
      </Face>
    ),
    id: "membership",
    title: "Season ticket",
  },
  {
    component: () => (
      <Face
        gradient="linear-gradient(120deg, #1f2937, #111827 60%, #030712)"
        style={size(340, 214)}
      >
        <HoloCard.Content className="items-start justify-between p-6">
          <span className="font-semibold">Tazkarti Pay</span>
          <QrCode className="size-7 text-white/80" />
        </HoloCard.Content>
        <HoloCard.Content className="flex-col justify-end gap-3 p-6">
          <span className="font-mono text-lg tracking-widest" dir="ltr">
            •••• •••• •••• 4242
          </span>
          <span className="flex justify-between text-sm">
            <span>Mona Adel</span>
            <span>08/29</span>
          </span>
        </HoloCard.Content>
      </Face>
    ),
    id: "landscape",
    title: "Landscape",
  },
  {
    component: () => (
      <div className="flex flex-wrap justify-center">
        {Object.entries(GRADIENTS).map(([name, gradient]) => (
          <Face key={name} gradient={gradient} style={size(150, 225)}>
            <Center>{name}</Center>
          </Face>
        ))}
      </div>
    ),
    id: "gradients",
    title: "Own colors",
  },
  {
    component: () => (
      <div className="flex flex-wrap justify-center">
        <Face
          style={
            {
              ...size(190, 266),
              "--holo-card-pattern":
                "repeating-conic-gradient(from 45deg, #fff 0 25%, #7dd3fc 0 50%)",
              "--holo-card-pattern-size": "24px 24px",
            } as CSSProperties
          }
        >
          <Center>Checks</Center>
        </Face>
        <Face
          style={
            {
              ...size(190, 266),
              "--holo-card-pattern": "radial-gradient(circle, #fde68a 30%, transparent 32%)",
              "--holo-card-pattern-size": "14px 14px",
            } as CSSProperties
          }
        >
          <Center>Dots</Center>
        </Face>
      </div>
    ),
    id: "patterns",
    title: "Own textures",
  },
  {
    component: () => (
      <div className="flex flex-wrap justify-center">
        <Face style={size(190, 266)}>
          <Center>Moves</Center>
        </Face>
        <Face isInteractive={false} style={size(190, 266)}>
          <Center>Stays still</Center>
        </Face>
      </div>
    ),
    id: "static",
    title: "Without movement",
  },
  {
    component: () => (
      <div className="grid grid-cols-2 justify-center sm:grid-cols-3">
        {ART.map(([sky, light], index) => (
          <Face
            key={sky}
            activateOnHover
            hoverScale={1.04}
            image={<HoloCard.Image alt={`Match card ${index + 1}`} src={art(sky, light)} />}
            maxTilt={8}
            shineOpacity={0.55}
            style={{...size(130, 182), "--holo-card-bleed": "12px"} as CSSProperties}
          />
        ))}
      </div>
    ),
    id: "grid",
    title: "A grid that only wakes up on hover",
  },
];
