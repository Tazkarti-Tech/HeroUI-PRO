import type {Demo} from "../demo.ts";
import type {RatingSize} from "@tazkarti-tech/ui";
import type {CSSProperties} from "react";

import {FaceSad, FaceSmile, FaceNeutral, HeartFill} from "@gravity-ui/icons";
import {Label} from "@heroui/react";
import {Rating} from "@tazkarti-tech/ui";
import {useState} from "react";

const WORDS = ["Not rated yet", "Bad", "Weak", "Fine", "Good", "Great"];
const SIZES: RatingSize[] = ["sm", "md", "lg"];
const color = (value: string) => ({"--rating-active-color": value}) as CSSProperties;

function Controlled() {
  const [value, setValue] = useState(0);

  return (
    <div className="flex flex-col items-center gap-2">
      <Rating size="lg" value={value} onValueChange={setValue}>
        <Label className="mb-1">How was the match?</Label>
        {[1, 2, 3, 4, 5].map((item) => (
          <Rating.Item key={item} aria-label={WORDS[item]} value={item} />
        ))}
      </Rating>
      <p className="text-sm text-muted">{WORDS[value]}</p>
    </div>
  );
}

export const demos: Demo[] = [
  {component: Controlled, id: "default", title: "Ask for a rating"},
  {
    component: () => (
      <div className="flex flex-col gap-2">
        {[1.5, 2.3, 3.7, 4.8].map((value) => (
          <div key={value} className="flex items-center gap-3">
            <Rating isReadOnly aria-label="Average rating" value={value} />
            <span className="text-sm text-muted tabular-nums">{value}</span>
          </div>
        ))}
      </div>
    ),
    id: "read-only",
    title: "Read-only averages",
  },
  {
    component: () => (
      <div className="flex flex-wrap items-center gap-8">
        {SIZES.map((size) => (
          <Rating key={size} aria-label={`Size ${size}`} defaultValue={3} size={size} />
        ))}
      </div>
    ),
    id: "sizes",
    title: "Sizes",
  },
  {
    component: () => (
      <div className="flex flex-wrap items-center gap-8">
        <Rating aria-label="Accent" defaultValue={4} style={color("var(--accent)")} />
        <Rating
          aria-label="Likes"
          defaultValue={3}
          icon={<HeartFill />}
          style={color("var(--danger)")}
        />
        <Rating isDisabled aria-label="Disabled" defaultValue={2} />
      </div>
    ),
    id: "colors",
    title: "Colors, icons and disabled",
  },
  {
    component: () => (
      <Rating aria-label="Mood" defaultValue={2} size="lg" style={color("var(--accent)")}>
        <Rating.Item aria-label="Unhappy" value={1}>
          <FaceSad />
        </Rating.Item>
        <Rating.Item aria-label="Neutral" value={2}>
          <FaceNeutral />
        </Rating.Item>
        <Rating.Item aria-label="Happy" value={3}>
          <FaceSmile />
        </Rating.Item>
      </Rating>
    ),
    id: "per-item",
    title: "An icon per item",
  },
  {
    component: () => (
      <Rating aria-label="Difficulty" defaultValue={2}>
        {[1, 2, 3, 4].map((value) => (
          <Rating.Item key={value} className="px-0.5" value={value}>
            {({isActive}) => (
              <span
                className={`h-2 w-8 rounded-full transition-colors ${isActive ? "bg-accent" : "bg-default"}`}
              />
            )}
          </Rating.Item>
        ))}
      </Rating>
    ),
    id: "render",
    title: "Render function",
  },
];
