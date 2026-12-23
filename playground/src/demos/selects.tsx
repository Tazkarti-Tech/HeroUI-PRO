import type {Demo} from "../demo.ts";
import type {InlineSelectPopoverProps, NativeSelectProps} from "@tazkarti-tech/ui";
import type {ReactNode} from "react";

import {ChevronRight, ChevronsExpandVertical} from "@gravity-ui/icons";
import {Button, Description, FieldError, Label, ListBox} from "@heroui/react";
import {InlineSelect, NativeSelect} from "@tazkarti-tech/ui";
import {useState} from "react";

const CITIES = ["Cairo", "Alexandria", "Giza", "Port Said"];
const TEAMS = [
  {color: "bg-red-500", id: "ahly", name: "Al Ahly"},
  {color: "bg-sky-500", id: "zamalek", name: "Zamalek"},
  {color: "bg-emerald-500", id: "masry", name: "Al Masry"},
];

interface CityProps extends Omit<NativeSelectProps, "children"> {
  description?: string;
  error?: string;
  indicator?: ReactNode;
  isDisabled?: boolean;
  label?: string;
}

const City = ({description, error, indicator, isDisabled, label, ...props}: CityProps) => (
  <NativeSelect {...props}>
    {label ? <Label>{label}</Label> : null}
    <NativeSelect.Trigger aria-label={label ? undefined : "City"} defaultValue="" disabled={isDisabled}>
      <NativeSelect.Option value="">Select a city</NativeSelect.Option>
      {CITIES.map((city) => (
        <NativeSelect.Option key={city} value={city}>
          {city}
        </NativeSelect.Option>
      ))}
      <NativeSelect.Indicator>{indicator}</NativeSelect.Indicator>
    </NativeSelect.Trigger>
    {description ? <Description>{description}</Description> : null}
    {error ? <FieldError>{error}</FieldError> : null}
  </NativeSelect>
);

function Form() {
  const [isSent, setSent] = useState(false);
  const [city, setCity] = useState("");
  const isInvalid = isSent && !city;

  return (
    <form
      className="flex w-full max-w-xs flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        setSent(true);
      }}
    >
      <NativeSelect fullWidth isInvalid={isInvalid}>
        <Label>City</Label>
        <NativeSelect.Trigger name="city" value={city} onChange={(event) => setCity(event.target.value)}>
          <NativeSelect.Option value="">Select a city</NativeSelect.Option>
          {CITIES.map((name) => (
            <NativeSelect.Option key={name} value={name}>
              {name}
            </NativeSelect.Option>
          ))}
          <NativeSelect.Indicator />
        </NativeSelect.Trigger>
        <Description>We show matches near you first.</Description>
        <FieldError>Please select a city.</FieldError>
      </NativeSelect>
      <Button className="self-start" type="submit">
        Save
      </Button>
      {isSent && city ? <p className="text-sm text-muted">Saved: {city}</p> : null}
    </form>
  );
}

const Placement = ({placement}: Pick<InlineSelectPopoverProps, "placement">) => (
  <InlineSelect aria-label={`Opens at ${placement}`} className="text-sm" defaultValue="cairo">
    <InlineSelect.Trigger>
      <InlineSelect.Value>{placement}</InlineSelect.Value>
      <InlineSelect.Indicator />
    </InlineSelect.Trigger>
    <InlineSelect.Popover placement={placement}>
      <ListBox>
        <ListBox.Item id="cairo">Cairo</ListBox.Item>
        <ListBox.Item id="giza">Giza</ListBox.Item>
      </ListBox>
    </InlineSelect.Popover>
  </InlineSelect>
);

export const demos: Demo[] = [
  {component: Form, id: "native-form", title: "Native select in a form"},
  {
    component: () => (
      <div className="flex flex-wrap items-start gap-6">
        <City label="Primary" />
        <City description="Without a shadow, for cards" label="Secondary" variant="secondary" />
        <City error="Please select a city." isInvalid label="Invalid" />
        <City isDisabled label="Disabled" />
        <City indicator={<ChevronsExpandVertical />} label="Custom indicator" />
      </div>
    ),
    id: "native-states",
    title: "Native select variants",
  },
  {
    component: () => (
      <NativeSelect fullWidth className="max-w-sm">
        <Label>Stand</Label>
        <NativeSelect.Trigger defaultValue="b2">
          <NativeSelect.OptGroup label="First class">
            <NativeSelect.Option value="a1">A1, center</NativeSelect.Option>
            <NativeSelect.Option disabled value="a2">
              A2, sold out
            </NativeSelect.Option>
          </NativeSelect.OptGroup>
          <NativeSelect.OptGroup label="Second class">
            <NativeSelect.Option value="b1">B1, left</NativeSelect.Option>
            <NativeSelect.Option value="b2">B2, right</NativeSelect.Option>
          </NativeSelect.OptGroup>
          <NativeSelect.Indicator />
        </NativeSelect.Trigger>
      </NativeSelect>
    ),
    id: "native-groups",
    title: "Native select with groups",
  },
  {
    component: () => (
      <div className="flex items-center gap-2 text-sm">
        <span className="font-semibold">Tazkarti</span>
        <span className="text-muted">/</span>
        <InlineSelect aria-label="Team" defaultValue="ahly">
          <InlineSelect.Trigger>
            <InlineSelect.Value />
            <InlineSelect.Indicator />
          </InlineSelect.Trigger>
          <InlineSelect.Popover className="min-w-44">
            <ListBox>
              {TEAMS.map(({color, id, name}) => (
                <ListBox.Item key={id} id={id} textValue={name}>
                  <span className={`size-4 shrink-0 rounded-sm ${color}`} />
                  <span>{name}</span>
                  <ListBox.ItemIndicator />
                </ListBox.Item>
              ))}
            </ListBox>
          </InlineSelect.Popover>
        </InlineSelect>
      </div>
    ),
    id: "inline",
    title: "Inline select as a switcher",
  },
  {
    component: () => (
      <div className="max-w-md text-base leading-7">
        Tell me about{" "}
        <InlineSelect
          aria-label="News"
          className="align-baseline font-medium"
          defaultValue={["matches", "offers"]}
          selectionMode="multiple"
        >
          <InlineSelect.Trigger>
            <InlineSelect.Value />
            <InlineSelect.Indicator />
          </InlineSelect.Trigger>
          <InlineSelect.Popover>
            <ListBox selectionMode="multiple">
              {["Matches", "Offers", "Concerts"].map((name) => (
                <ListBox.Item key={name} id={name.toLowerCase()} textValue={name}>
                  {name}
                  <ListBox.ItemIndicator />
                </ListBox.Item>
              ))}
            </ListBox>
          </InlineSelect.Popover>
        </InlineSelect>{" "}
        in Cairo.
      </div>
    ),
    id: "inline-multiple",
    title: "Inline select with several values",
  },
  {
    component: () => (
      <div className="flex flex-wrap gap-6">
        <Placement placement="bottom start" />
        <Placement placement="bottom end" />
        <Placement placement="top" />
        <InlineSelect isDisabled aria-label="Role" className="text-sm" defaultValue="editor">
          <InlineSelect.Trigger>
            <InlineSelect.Value />
            <InlineSelect.Indicator>
              <ChevronRight />
            </InlineSelect.Indicator>
          </InlineSelect.Trigger>
          <InlineSelect.Popover>
            <ListBox>
              <ListBox.Item id="editor">Disabled</ListBox.Item>
            </ListBox>
          </InlineSelect.Popover>
        </InlineSelect>
      </div>
    ),
    id: "inline-placement",
    title: "Inline select placements",
  },
];
