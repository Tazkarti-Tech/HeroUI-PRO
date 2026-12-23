import type {Demo} from "../demo.ts";
import type {CheckboxButtonGroupProps, RadioButtonGroupProps} from "@tazkarti-tech/ui";
import type {ReactNode} from "react";

import {
  CircleCheckFill,
  CreditCard,
  Envelope,
  Lock,
  Megaphone,
  Shield,
  Smartphone,
  Wallet,
} from "@gravity-ui/icons";
import {Chip, Description, Label} from "@heroui/react";
import {CheckboxButtonGroup, PressableFeedback, RadioButtonGroup} from "@tazkarti-tech/ui";
import {useState} from "react";

interface Item {
  description: string;
  icon?: ReactNode;
  id: string;
  price?: string;
  title: string;
}

const ADDONS: Item[] = [
  {description: "Change the date for free", id: "flex", price: "EGP 40", title: "Flexible ticket"},
  {description: "Money back if you are ill", id: "cover", price: "EGP 25", title: "Refund cover"},
  {description: "A spot near gate 4", id: "parking", price: "EGP 60", title: "Parking"},
];
const PAYMENT: Item[] = [
  {description: "Visa, Mastercard or Meeza", icon: <CreditCard />, id: "card", title: "Card"},
  {description: "Vodafone Cash and others", icon: <Smartphone />, id: "wallet", title: "Mobile wallet"},
  {description: "Pay at any Fawry point", icon: <Wallet />, id: "fawry", title: "Fawry"},
  {description: "We send an invoice", icon: <Envelope />, id: "invoice", title: "Invoice"},
];
const SECURITY: Item[] = [
  {description: "A code each time you sign in", icon: <Lock />, id: "2fa", title: "Two steps"},
  {description: "Tickets open with your face", icon: <Shield />, id: "lock", title: "Ticket lock"},
  {description: "When someone signs in", icon: <Megaphone />, id: "alerts", title: "Alerts"},
];

interface BodyProps {
  Content: typeof CheckboxButtonGroup.ItemContent | typeof RadioButtonGroup.ItemContent;
  item: Item;
}

const Body = ({Content, item}: BodyProps) => (
  <Content>
    <Label>{item.title}</Label>
    <Description>{item.description}</Description>
    {item.price ? <span className="mt-1.5 text-sm font-semibold">{item.price}</span> : null}
  </Content>
);

interface GroupProps {
  extra?: ReactNode;
  hasIndicator?: boolean;
  indicator?: ReactNode;
  items: Item[];
  label: string;
}

const Checks = ({
  extra,
  hasIndicator = true,
  indicator,
  items,
  label,
  ...props
}: GroupProps & Omit<CheckboxButtonGroupProps, "children">) => (
  <CheckboxButtonGroup className="w-full max-w-sm" {...props}>
    <Label>{label}</Label>
    {items.map((item) => (
      <CheckboxButtonGroup.Item key={item.id} value={item.id}>
        {extra}
        {item.icon ? <CheckboxButtonGroup.ItemIcon>{item.icon}</CheckboxButtonGroup.ItemIcon> : null}
        <Body Content={CheckboxButtonGroup.ItemContent} item={item} />
        {hasIndicator ? (
          <CheckboxButtonGroup.Indicator>{indicator}</CheckboxButtonGroup.Indicator>
        ) : null}
      </CheckboxButtonGroup.Item>
    ))}
  </CheckboxButtonGroup>
);

const Radios = ({
  extra,
  hasIndicator = true,
  indicator,
  items,
  label,
  ...props
}: GroupProps & Omit<RadioButtonGroupProps, "children">) => (
  <RadioButtonGroup className="w-full max-w-sm" {...props}>
    <Label>{label}</Label>
    {items.map((item) => (
      <RadioButtonGroup.Item key={item.id} value={item.id}>
        {extra}
        {item.icon ? <RadioButtonGroup.ItemIcon>{item.icon}</RadioButtonGroup.ItemIcon> : null}
        <Body Content={RadioButtonGroup.ItemContent} item={item} />
        {hasIndicator ? (
          <RadioButtonGroup.Indicator>{indicator}</RadioButtonGroup.Indicator>
        ) : null}
      </RadioButtonGroup.Item>
    ))}
  </RadioButtonGroup>
);

function Controlled() {
  const [addons, setAddons] = useState(["flex"]);

  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <Checks items={ADDONS} label="Add-ons" value={addons} onChange={setAddons} />
      <p className="text-sm text-muted">Selected: {addons.join(", ") || "none"}</p>
    </div>
  );
}

const grid = "max-w-2xl sm:grid-cols-2";

export const demos: Demo[] = [
  {
    component: () => <Checks defaultValue={["flex", "parking"]} items={ADDONS} label="Add-ons" />,
    id: "checkbox",
    title: "Checkboxes",
  },
  {
    component: () => <Radios defaultValue="cover" items={ADDONS} label="Pick one extra" />,
    id: "radio",
    title: "Radios",
  },
  {
    component: () => (
      <Radios className={grid} defaultValue="card" items={PAYMENT} label="Payment" layout="grid" />
    ),
    id: "icons",
    title: "Grid with icons",
  },
  {
    component: () => (
      <Checks
        className="max-w-2xl sm:grid-cols-3"
        defaultValue={["flex"]}
        items={ADDONS}
        label="Add-ons"
        layout="grid"
      />
    ),
    id: "grid",
    title: "Three columns",
  },
  {
    component: () => (
      <div className="grid w-full max-w-2xl gap-8 sm:grid-cols-2">
        <Checks
          defaultValue={["2fa", "alerts"]}
          indicator={<CircleCheckFill />}
          items={SECURITY}
          label="Custom icon, only when selected"
        />
        <Radios
          defaultValue="lock"
          hasIndicator={false}
          items={SECURITY}
          label="Without an indicator"
        />
      </div>
    ),
    id: "indicator",
    title: "Indicators",
  },
  {component: Controlled, id: "controlled", title: "Controlled"},
  {
    component: () => (
      <RadioButtonGroup aria-label="Plan" className="w-full max-w-sm" defaultValue="season">
        {[
          {id: "single", price: "EGP 150", title: "Single match"},
          {id: "season", price: "EGP 1,900", title: "Season pass"},
        ].map(({id, price, title}) => (
          <RadioButtonGroup.Item key={id} value={id}>
            {({isSelected}) => (
              <>
                <PressableFeedback.Ripple />
                <RadioButtonGroup.ItemContent>
                  <span className="flex items-center gap-2 text-base font-semibold">
                    {title}
                    {isSelected ? (
                      <Chip color="success" size="sm" variant="soft">
                        Your choice
                      </Chip>
                    ) : null}
                  </span>
                  <span className="text-sm text-muted">{price}</span>
                </RadioButtonGroup.ItemContent>
                <RadioButtonGroup.Indicator />
              </>
            )}
          </RadioButtonGroup.Item>
        ))}
      </RadioButtonGroup>
    ),
    id: "render",
    title: "Render function and ripple",
  },
  {
    component: () => <Checks isDisabled defaultValue={["flex"]} items={ADDONS} label="Sold out" />,
    id: "disabled",
    title: "Disabled",
  },
];
