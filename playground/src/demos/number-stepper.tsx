import type {Demo} from "../demo.ts";
import type {NumberStepperProps, NumberStepperSize} from "@tazkarti-tech/ui";
import type {ReactNode} from "react";

import {MagnifierMinus, MagnifierPlus, Minus, Plus} from "@gravity-ui/icons";
import {Button, Description, Label} from "@heroui/react";
import {NumberStepper} from "@tazkarti-tech/ui";
import {useState} from "react";

const Stepper = ({value, ...props}: NumberStepperProps & {children?: ReactNode}) => (
  <NumberStepper aria-label="Amount" defaultValue={value === undefined ? 1 : undefined} value={value} {...props}>
    <NumberStepper.Group>
      <NumberStepper.DecrementButton />
      <NumberStepper.Value />
      <NumberStepper.IncrementButton />
    </NumberStepper.Group>
  </NumberStepper>
);

const Titled = ({children, title}: {children: ReactNode; title: string}) => (
  <div className="flex flex-col items-center gap-2">
    <span className="text-xs text-muted">{title}</span>
    {children}
  </div>
);

const TICKETS = [
  {id: "adult", note: "From 12 years", price: 150, title: "Adults"},
  {id: "child", note: "4 to 11 years", price: 75, title: "Children"},
  {id: "infant", note: "Under 4 years", price: 0, title: "Infants"},
];

function Tickets() {
  const [amounts, setAmounts] = useState<Record<string, number>>({adult: 2, child: 0, infant: 0});
  const total = TICKETS.reduce((sum, {id, price}) => sum + (amounts[id] ?? 0) * price, 0);

  return (
    <div className="flex w-full max-w-sm flex-col divide-y divide-separator">
      {TICKETS.map(({id, note, title}) => (
        <div key={id} className="flex items-center justify-between py-3">
          <div>
            <p className="text-sm font-medium">{title}</p>
            <p className="text-xs text-muted">{note}</p>
          </div>
          <Stepper
            aria-label={title}
            maxValue={8}
            minValue={0}
            size="sm"
            value={amounts[id]}
            onChange={(amount) => setAmounts({...amounts, [id]: amount})}
          />
        </div>
      ))}
      <p className="flex justify-between py-3 text-sm font-semibold">
        <span>Total</span>
        <span>EGP {total}</span>
      </p>
    </div>
  );
}

const SIZES: NumberStepperSize[] = ["sm", "md", "lg"];

export const demos: Demo[] = [
  {component: Tickets, id: "tickets", title: "Ticket picker"},
  {
    component: () => (
      <div className="flex flex-wrap items-end gap-8">
        {SIZES.map((size) => (
          <Titled key={size} title={size}>
            <Stepper size={size} />
          </Titled>
        ))}
      </div>
    ),
    id: "sizes",
    title: "Sizes",
  },
  {
    component: () => (
      <NumberStepper defaultValue={1} maxValue={8} minValue={1}>
        <Label>Tickets</Label>
        <NumberStepper.Group>
          <NumberStepper.DecrementButton />
          <NumberStepper.Value />
          <NumberStepper.IncrementButton />
        </NumberStepper.Group>
        <Description>8 at most for one booking</Description>
      </NumberStepper>
    ),
    id: "label",
    title: "Label and limits",
  },
  {
    component: () => (
      <div className="flex flex-wrap items-end gap-8">
        <Titled title="Steps of 5">
          <Stepper defaultValue={95} step={5} />
        </Titled>
        <Titled title="Currency">
          <Stepper
            defaultValue={99.5}
            formatOptions={{currency: "USD", style: "currency"}}
            step={0.5}
          />
        </Titled>
        <Titled title="Percent">
          <Stepper defaultValue={0.5} formatOptions={{style: "percent"}} step={0.05} />
        </Titled>
        <Titled title="Unit">
          <Stepper defaultValue={3} formatOptions={{style: "unit", unit: "day", unitDisplay: "long"}} />
        </Titled>
        <Titled title="Own text">
          <NumberStepper aria-label="Seats" defaultValue={2} minValue={1}>
            <NumberStepper.Group>
              <NumberStepper.DecrementButton />
              <NumberStepper.Value>
                {({value}) => `${value} ${value === 1 ? "seat" : "seats"}`}
              </NumberStepper.Value>
              <NumberStepper.IncrementButton />
            </NumberStepper.Group>
          </NumberStepper>
        </Titled>
      </div>
    ),
    id: "formats",
    title: "Steps and formats",
  },
  {
    component: () => (
      <div className="flex flex-wrap items-end gap-8">
        <Titled title="Own icons">
          <NumberStepper aria-label="Zoom" defaultValue={100} maxValue={200} minValue={50} step={10}>
            <NumberStepper.Group>
              <NumberStepper.DecrementButton>
                <MagnifierMinus />
              </NumberStepper.DecrementButton>
              <NumberStepper.Value />
              <NumberStepper.IncrementButton>
                <MagnifierPlus />
              </NumberStepper.IncrementButton>
            </NumberStepper.Group>
          </NumberStepper>
        </Titled>
        <Titled title="HeroUI buttons">
          <NumberStepper aria-label="Amount" defaultValue={1}>
            <NumberStepper.Group>
              <Button isIconOnly aria-label="Less" size="sm" slot="decrement">
                <Minus />
              </Button>
              <NumberStepper.Value />
              <Button isIconOnly aria-label="More" size="sm" slot="increment">
                <Plus />
              </Button>
            </NumberStepper.Group>
          </NumberStepper>
        </Titled>
        <Titled title="Reversed">
          <NumberStepper aria-label="Amount" defaultValue={1}>
            <NumberStepper.Group>
              <NumberStepper.IncrementButton />
              <NumberStepper.Value />
              <NumberStepper.DecrementButton />
            </NumberStepper.Group>
          </NumberStepper>
        </Titled>
        <Titled title="Disabled">
          <Stepper isDisabled />
        </Titled>
      </div>
    ),
    id: "custom",
    title: "Icons, buttons and order",
  },
];
