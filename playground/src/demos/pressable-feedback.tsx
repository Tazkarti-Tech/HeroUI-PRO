import type {Demo} from "../demo.ts";
import type {PressableFeedbackSweep} from "@tazkarti-tech/ui";

import {Check, ChevronRight, CreditCard, Person, TrashBin} from "@gravity-ui/icons";
import {Button} from "@heroui/react";
import {PressableFeedback} from "@tazkarti-tech/ui";
import {useState} from "react";

const SWEEPS: PressableFeedbackSweep[] = ["right", "left", "down", "up"];

const Row = ({effect}: {effect: "highlight" | "ripple"}) => (
  <PressableFeedback className="flex w-full max-w-sm items-center gap-3 rounded-2xl bg-surface p-3 shadow-surface">
    {effect === "ripple" ? <PressableFeedback.Ripple /> : <PressableFeedback.Highlight />}
    <span className="flex size-10 items-center justify-center rounded-xl bg-default">
      <Person />
    </span>
    <span className="flex-1">
      <span className="block text-sm font-medium">Profile</span>
      <span className="block text-xs text-muted">Shows a {effect} on hover and press</span>
    </span>
    <ChevronRight className="rtl:-scale-x-100" />
  </PressableFeedback>
);

function HoldToDelete() {
  const [count, setCount] = useState(0);

  return (
    <div className="flex flex-col items-center gap-3">
      <Button className="relative overflow-hidden" variant="danger-soft">
        <TrashBin />
        Hold to delete
        <PressableFeedback.HoldConfirm
          className="bg-danger text-danger-foreground"
          duration={1200}
          onComplete={() => setCount(count + 1)}
        >
          <TrashBin />
          Keep holding
        </PressableFeedback.HoldConfirm>
      </Button>
      <p aria-live="polite" className="text-sm text-muted">
        Deleted {count} {count === 1 ? "time" : "times"}
      </p>
    </div>
  );
}

function PayOnce() {
  const [text, setText] = useState("Click once to pay.");

  return (
    <div className="flex flex-col items-center gap-3">
      <Button className="relative overflow-hidden" variant="secondary">
        <CreditCard />
        Pay EGP 300
        <PressableFeedback.ProgressFeedback
          className="bg-accent text-accent-foreground"
          onComplete={() => setText("Paid.")}
          onReset={() => setText("Click once to pay.")}
        >
          <Check />
          Paying…
        </PressableFeedback.ProgressFeedback>
      </Button>
      <p aria-live="polite" className="text-sm text-muted">
        {text}
      </p>
    </div>
  );
}

export const demos: Demo[] = [
  {
    component: () => (
      <div className="flex w-full flex-col items-center gap-3">
        <Row effect="highlight" />
        <Row effect="ripple" />
      </div>
    ),
    id: "cards",
    title: "Pressable cards",
  },
  {
    component: () => (
      <div className="flex flex-wrap items-center gap-3">
        {(["primary", "secondary", "tertiary", "outline", "ghost", "danger"] as const).map(
          (variant) => (
            <Button key={variant} className="relative overflow-hidden capitalize" variant={variant}>
              <PressableFeedback.Ripple />
              {variant}
            </Button>
          ),
        )}
      </div>
    ),
    id: "ripple",
    title: "Ripple in a HeroUI button",
  },
  {component: HoldToDelete, id: "hold", title: "Hold to confirm"},
  {component: PayOnce, id: "progress", title: "Progress after a click"},
  {
    component: () => (
      <div className="flex flex-wrap items-center gap-3">
        {SWEEPS.map((sweep) => (
          <Button key={sweep} className="relative overflow-hidden capitalize" variant="secondary">
            Hold, {sweep}
            <PressableFeedback.HoldConfirm
              className="bg-accent text-accent-foreground"
              duration={800}
              sweep={sweep}
            >
              Hold, {sweep}
            </PressableFeedback.HoldConfirm>
          </Button>
        ))}
      </div>
    ),
    id: "sweep",
    title: "Directions",
  },
  {
    component: () => (
      <div className="flex flex-wrap items-center gap-3">
        <Button isDisabled className="relative overflow-hidden">
          <PressableFeedback.Ripple />
          Disabled button
        </Button>
        <PressableFeedback isDisabled className="rounded-xl bg-surface px-4 py-2 text-sm shadow-surface">
          <PressableFeedback.Highlight />
          Disabled card
        </PressableFeedback>
      </div>
    ),
    id: "disabled",
    title: "Disabled",
  },
];
