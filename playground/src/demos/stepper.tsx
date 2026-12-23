import type {Demo} from "../demo.ts";
import type {StepperProps} from "@tazkarti-tech/ui";
import type {CSSProperties, ReactNode} from "react";

import {Bell, Box, Calendar, CreditCard, LockOpen, MapPin, Person, Receipt} from "@gravity-ui/icons";
import {Button} from "@heroui/react";
import {Loader, Stepper, useStepperStep, Widget} from "@tazkarti-tech/ui";
import {useState} from "react";

interface Item {
  description?: string;
  icon?: ReactNode;
  title: string;
}

const CHECKOUT: Item[] = [{title: "Seats"}, {title: "Details"}, {title: "Payment"}, {title: "Ticket"}];
const SETUP: Item[] = [
  {description: "Create your account", icon: <Person />, title: "Account"},
  {description: "Choose what you hear about", icon: <Bell />, title: "Alerts"},
  {description: "Add a card", icon: <CreditCard />, title: "Payment"},
  {description: "Check and confirm", icon: <Receipt />, title: "Review"},
];
const TRIAL: Item[] = [
  {description: "Get access to all features, without a card.", icon: <LockOpen />, title: "Today"},
  {description: "We remind you that the trial is about to end.", icon: <Bell />, title: "In 12 days"},
  {description: "The plan starts. Cancel at any time before.", icon: <Calendar />, title: "In 14 days"},
];

interface StepsProps extends Omit<StepperProps, "children"> {
  indicator?: ReactNode;
  items: Item[];
}

const Steps = ({indicator, items, ...props}: StepsProps) => (
  <Stepper {...props}>
    {items.map(({description, icon, title}) => (
      <Stepper.Step key={title}>
        <Stepper.Indicator>
          {indicator ?? (icon ? <Stepper.Icon>{icon}</Stepper.Icon> : undefined)}
        </Stepper.Indicator>
        <Stepper.Content>
          <Stepper.Title>{title}</Stepper.Title>
          {description ? <Stepper.Description>{description}</Stepper.Description> : null}
        </Stepper.Content>
        <Stepper.Separator />
      </Stepper.Step>
    ))}
  </Stepper>
);

const plain = (items: Item[]) => items.map((item) => ({...item, icon: undefined}));
const Bullet = () => <span className="size-1.5 rounded-full bg-current" />;

function Controlled() {
  const [step, setStep] = useState(1);

  return (
    <div className="flex w-full max-w-xl flex-col gap-6">
      <Steps currentStep={step} items={CHECKOUT} onStepChange={setStep} />
      <div className="flex items-center justify-between">
        <Button
          isDisabled={step === 0}
          size="sm"
          variant="outline"
          onPress={() => setStep(step - 1)}
        >
          Back
        </Button>
        <span className="text-sm text-muted">
          {step < CHECKOUT.length ? `Step ${step + 1} of ${CHECKOUT.length}` : "All done"}
        </span>
        <Button
          isDisabled={step === CHECKOUT.length}
          size="sm"
          onPress={() => setStep(step + 1)}
        >
          {step < CHECKOUT.length - 1 ? "Next" : "Finish"}
        </Button>
      </div>
    </div>
  );
}

function Panel() {
  const [step, setStep] = useState(0);

  return (
    <div className="grid w-full max-w-xl gap-6 sm:grid-cols-[13rem_1fr]">
      <Steps currentStep={step} items={plain(SETUP)} orientation="vertical" onStepChange={setStep} />
      <Widget>
        <Widget.Header>
          <Widget.Title>{SETUP[step]!.title}</Widget.Title>
        </Widget.Header>
        <Widget.Content className="text-sm text-muted">{SETUP[step]!.description}</Widget.Content>
      </Widget>
    </div>
  );
}

/** Any part inside a step can read its state. */
function DeliveryStatus() {
  const {status} = useStepperStep();

  return (
    <Stepper.Description>
      {{active: "In progress", complete: "Done", inactive: "Waiting"}[status]}
    </Stepper.Description>
  );
}

const Delivery = () => (
  <Stepper className="max-w-xl" currentStep={1}>
    {[
      {icon: <Receipt />, title: "Ordered"},
      {icon: <Box />, title: "Packed"},
      {icon: <MapPin />, title: "Delivered"},
    ].map(({icon, title}) => (
      <Stepper.Step key={title}>
        <Stepper.Indicator>
          {({status}) =>
            status === "active" ? <Loader size="sm" /> : <Stepper.Icon>{icon}</Stepper.Icon>
          }
        </Stepper.Indicator>
        <Stepper.Content>
          <Stepper.Title>{title}</Stepper.Title>
          <DeliveryStatus />
        </Stepper.Content>
        <Stepper.Separator progress={title === "Packed" ? 0.5 : undefined} />
      </Stepper.Step>
    ))}
  </Stepper>
);

const tone = (name: string) =>
  ({
    "--stepper-active-color": `var(--${name})`,
    "--stepper-complete-color": `var(--${name})`,
    "--stepper-complete-fg": `var(--${name === "foreground" ? "background" : `${name}-foreground`})`,
  }) as CSSProperties;

export const demos: Demo[] = [
  {component: Controlled, id: "controlled", title: "Checkout"},
  {component: Panel, id: "panel", title: "Vertical, with a panel"},
  {
    component: () => <Steps className="max-w-2xl" defaultStep={1} items={SETUP} />,
    id: "icons",
    title: "Icons and descriptions",
  },
  {component: Delivery, id: "states", title: "Content that follows the state"},
  {
    component: () => (
      <Steps className="max-w-sm" items={TRIAL} orientation="vertical" style={tone("foreground")} />
    ),
    id: "trial",
    title: "Free trial",
  },
  {
    component: () => (
      <div className="flex w-full max-w-xl flex-col gap-8">
        <Steps defaultStep={1} indicator={<Bullet />} items={CHECKOUT} />
        {(["sm", "md", "lg"] as const).map((size) => (
          <Steps key={size} defaultStep={1} items={CHECKOUT} size={size} />
        ))}
      </div>
    ),
    id: "sizes",
    title: "Bullets and sizes",
  },
  {
    component: () => (
      <div className="flex w-full max-w-xl flex-col gap-8">
        {["success", "warning", "danger", "foreground"].map((name) => (
          <Steps key={name} defaultStep={2} items={CHECKOUT} style={tone(name)} />
        ))}
      </div>
    ),
    id: "colors",
    title: "Custom colors",
  },
];
