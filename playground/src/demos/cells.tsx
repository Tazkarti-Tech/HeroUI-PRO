import type {Demo} from "../demo.ts";
import type {CellSelectProps, CellSliderProps, CellSwitchProps} from "@tazkarti-tech/ui";
import type {ReactNode} from "react";

import {FaceSmile} from "@gravity-ui/icons";
import {ColorArea, ColorSlider, ColorSwatchPicker, ListBox} from "@heroui/react";
import {CellColorPicker, CellSelect, CellSlider, CellSwitch} from "@tazkarti-tech/ui";
import {useState} from "react";

const PRESETS = ["#3B82F6", "#10B981", "#F59E0B", "#EF4444", "#8B5CF6", "#EC4899"];
const FONTS = ["Inter", "Georgia", "Cairo", "Menlo"];

const Stack = ({children}: {children: ReactNode}) => (
  <div className="flex w-full max-w-xs flex-col gap-2">{children}</div>
);

interface VariantProps {
  isDisabled?: boolean;
  variant?: "default" | "secondary";
}

const Color = ({isDisabled, label = "Brand color", variant}: VariantProps & {label?: string}) => (
  <CellColorPicker defaultValue="#3B82F6" variant={variant}>
    <CellColorPicker.Trigger isDisabled={isDisabled}>
      <CellColorPicker.Label>{label}</CellColorPicker.Label>
      <CellColorPicker.ValueDisplay />
      <CellColorPicker.Swatch />
    </CellColorPicker.Trigger>
    <CellColorPicker.Popover>
      <ColorSwatchPicker className="justify-center px-2 pt-1" size="xs">
        {PRESETS.map((preset) => (
          <ColorSwatchPicker.Item key={preset} color={preset}>
            <ColorSwatchPicker.Swatch />
          </ColorSwatchPicker.Item>
        ))}
      </ColorSwatchPicker>
      <ColorArea
        className="max-w-full"
        colorSpace="hsb"
        xChannel="saturation"
        yChannel="brightness"
      >
        <ColorArea.Thumb />
      </ColorArea>
      <ColorSlider aria-label="Hue" channel="hue" colorSpace="hsb">
        <ColorSlider.Track>
          <ColorSlider.Thumb />
        </ColorSlider.Track>
      </ColorSlider>
    </CellColorPicker.Popover>
  </CellColorPicker>
);

const Font = (props: Omit<CellSelectProps, "children">) => (
  <CellSelect defaultValue="Inter" {...props}>
    <CellSelect.Trigger>
      <CellSelect.Label>Font</CellSelect.Label>
      <CellSelect.Value />
      <CellSelect.Indicator />
    </CellSelect.Trigger>
    <CellSelect.Popover>
      <ListBox>
        {FONTS.map((font) => (
          <ListBox.Item key={font} id={font} textValue={font}>
            <span style={{fontFamily: font}}>{font}</span>
            <ListBox.ItemIndicator />
          </ListBox.Item>
        ))}
      </ListBox>
    </CellSelect.Popover>
  </CellSelect>
);

const Slider = ({label, ...props}: CellSliderProps & {label: string}) => (
  <CellSlider {...props}>
    <CellSlider.Track>
      <CellSlider.Fill />
      <CellSlider.Thumb />
      <CellSlider.Label>{label}</CellSlider.Label>
      <CellSlider.Output />
    </CellSlider.Track>
  </CellSlider>
);

const Toggle = ({label, ...props}: CellSwitchProps & {label: string}) => (
  <CellSwitch {...props}>
    <CellSwitch.Trigger>
      <CellSwitch.Label>{label}</CellSwitch.Label>
      <CellSwitch.Control />
    </CellSwitch.Trigger>
  </CellSwitch>
);

const Panel = ({isDisabled, variant}: VariantProps) => (
  <Stack>
    <Color isDisabled={isDisabled} variant={variant} />
    <Font isDisabled={isDisabled} variant={variant} />
    <Slider
      defaultValue={0.5}
      formatOptions={{minimumFractionDigits: 2}}
      isDisabled={isDisabled}
      label="Spacing"
      maxValue={1}
      step={0.01}
      variant={variant}
    />
    <Toggle defaultSelected isDisabled={isDisabled} label="Animations" variant={variant} />
  </Stack>
);

function Controlled() {
  const [volume, setVolume] = useState(75);
  const [isOn, setOn] = useState(true);

  return (
    <Stack>
      <Slider label="Volume" value={isOn ? volume : 0} onChange={setVolume} />
      <Toggle isSelected={isOn} label="Sound" onChange={setOn} />
      <p className="px-1 text-sm text-muted">{isOn ? `Plays at ${volume}%.` : "Muted."}</p>
    </Stack>
  );
}

export const demos: Demo[] = [
  {component: () => <Panel />, id: "default", title: "Settings panel"},
  {component: () => <Panel variant="secondary" />, id: "secondary", title: "Secondary"},
  {component: Controlled, id: "controlled", title: "Controlled"},
  {
    component: () => (
      <Stack>
        <Slider defaultValue={3} label="Tickets" maxValue={10} minValue={1} />
        <CellSlider defaultValue={[20, 80]} formatOptions={{currency: "EGP", maximumFractionDigits: 0, style: "currency"}}>
          <CellSlider.Track>
            <CellSlider.Fill />
            <CellSlider.Thumb aria-label="Lowest price" index={0} />
            <CellSlider.Thumb aria-label="Highest price" index={1} />
            <CellSlider.Label>Price</CellSlider.Label>
            <CellSlider.Output />
          </CellSlider.Track>
        </CellSlider>
      </Stack>
    ),
    id: "slider",
    title: "Whole steps and a range",
  },
  {
    component: () => (
      <Stack>
        <CellSelect defaultValue="gravity">
          <CellSelect.Trigger>
            <CellSelect.Label>Icons</CellSelect.Label>
            <CellSelect.Value />
            <CellSelect.Indicator>
              <FaceSmile />
            </CellSelect.Indicator>
          </CellSelect.Trigger>
          <CellSelect.Popover>
            <ListBox>
              <ListBox.Item id="gravity">Gravity</ListBox.Item>
              <ListBox.Item id="lucide">Lucide</ListBox.Item>
            </ListBox>
          </CellSelect.Popover>
        </CellSelect>
      </Stack>
    ),
    id: "indicator",
    title: "Custom indicator",
  },
  {component: () => <Panel isDisabled />, id: "disabled", title: "Disabled"},
];
