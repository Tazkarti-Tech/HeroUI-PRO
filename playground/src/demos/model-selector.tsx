import type {Demo} from "../demo.ts";
import type {ModelSelectorModel} from "@tazkarti-tech/ui";

import {ModelSelector, PromptInput} from "@tazkarti-tech/ui";
import {useState} from "react";

/** A plain shape per provider, so that no real logo is needed. */
function Mark({color, shape}: {color: string; shape: "circle" | "drop" | "square"}) {
  return (
    <svg fill={color} viewBox="0 0 16 16">
      {shape === "circle" ? (
        <path d="M8 1a7 7 0 1 0 0 14A7 7 0 0 0 8 1Zm0 4a3 3 0 1 1 0 6 3 3 0 0 1 0-6Z" />
      ) : shape === "square" ? (
        <path d="M4 1h5v6h6v5a3 3 0 0 1-3 3H7V9H1V4a3 3 0 0 1 3-3Z" />
      ) : (
        <path d="M8 1c3 3.6 5 6 5 9A5 5 0 0 1 3 10c0-3 2-5.400 5-9Z" />
      )}
    </svg>
  );
}

const STANDARD = [
  {id: "low", label: "Low"},
  {id: "medium", label: "Medium"},
  {id: "high", label: "High"},
];

const nile = <Mark color="#0ea5e9" shape="drop" />;
const cairo = <Mark color="#f97316" shape="circle" />;
const delta = <Mark color="#22c55e" shape="square" />;

const MODELS: ModelSelectorModel[] = [
  {
    badge: "New",
    contextWindow: 1_000_000,
    defaultEffort: "high",
    description: "For long and difficult work, such as a season plan.",
    efforts: [
      ...STANDARD,
      {description: "Uses your limit faster.", id: "max", label: "Max", tone: "max"},
      {description: "Ultra uses your limit fastest.", id: "ultra", label: "Ultra", tone: "ultra"},
    ],
    icon: nile,
    id: "nile-pro",
    intelligence: 5,
    name: "Nile Pro 3",
    provider: "Nile Labs",
    shortName: "Pro 3",
    speed: 2,
  },
  {
    contextWindow: 400_000,
    defaultEffort: "medium",
    description: "A good balance for daily questions.",
    efforts: STANDARD,
    icon: nile,
    id: "nile-core",
    intelligence: 4,
    name: "Nile Core 3",
    provider: "Nile Labs",
    shortName: "Core 3",
    speed: 4,
  },
  {
    contextWindow: 200_000,
    description: "Fast answers about gates and seats.",
    icon: nile,
    id: "nile-mini",
    intelligence: 3,
    name: "Nile Mini 3",
    provider: "Nile Labs",
    shortName: "Mini 3",
    speed: 5,
  },
  {
    contextWindow: 256_000,
    defaultEffort: "medium",
    description: "Good at tables and at prices.",
    efforts: STANDARD,
    icon: cairo,
    id: "cairo-large",
    intelligence: 4,
    name: "Cairo Large",
    provider: "Cairo AI",
    speed: 3,
  },
  {
    contextWindow: 128_000,
    description: "Small and cheap.",
    icon: cairo,
    id: "cairo-small",
    intelligence: 2,
    name: "Cairo Small",
    provider: "Cairo AI",
    speed: 5,
  },
  {
    description: "Not part of your plan.",
    icon: delta,
    id: "delta-one",
    isDisabled: true,
    name: "Delta One",
    provider: "Delta",
  },
];

const PRICES: Record<string, string> = {
  "cairo-large": "$3",
  "cairo-small": "$0.40",
  "delta-one": "$8",
  "nile-core": "$4",
  "nile-mini": "$1",
  "nile-pro": "$12",
};

function Default() {
  return (
    <div className="flex h-[28rem] w-full items-end justify-center">
      <ModelSelector defaultEffort="ultra" models={MODELS} />
    </div>
  );
}

function Search() {
  return (
    <div className="flex h-[30rem] w-full items-end justify-center">
      <ModelSelector defaultValue="cairo-large" models={MODELS}>
        <ModelSelector.Trigger />
        <ModelSelector.Popover>
          <ModelSelector.Search />
          <ModelSelector.List title={null}>
            {["Nile Labs", "Cairo AI", "Delta"].map((provider) => (
              <ModelSelector.Group key={provider} title={provider}>
                {MODELS.filter((model) => model.provider === provider).map((model) => (
                  <ModelSelector.Item key={model.id} model={model}>
                    {PRICES[model.id]}
                  </ModelSelector.Item>
                ))}
              </ModelSelector.Group>
            ))}
          </ModelSelector.List>
          <p className="px-2 pt-1.5 text-xs text-muted">Prices are for a million tokens.</p>
          <ModelSelector.Effort />
          <ModelSelector.Detail />
        </ModelSelector.Popover>
      </ModelSelector>
    </div>
  );
}

function Controlled() {
  const [value, setValue] = useState("nile-pro");
  const [effort, setEffort] = useState("max");
  const model = MODELS.find(({id}) => id === value);

  return (
    <div className="flex h-[28rem] w-full flex-col items-center justify-end gap-3">
      <ModelSelector
        effort={effort}
        models={MODELS}
        value={value}
        onChange={setValue}
        onEffortChange={setEffort}
      />
      <p className="text-sm text-muted">
        {model?.name}
        {model?.efforts ? ` · ${effort}` : ""}
      </p>
    </div>
  );
}

function InPrompt() {
  const [value, setValue] = useState("");

  return (
    <div className="flex h-[30rem] w-full max-w-xl items-end">
      <PromptInput value={value} onSubmit={() => setValue("")} onValueChange={setValue}>
        <PromptInput.Shell>
          <PromptInput.Content>
            <PromptInput.TextArea placeholder="Ask about matches, seats or orders" />
          </PromptInput.Content>
          <PromptInput.Toolbar>
            <PromptInput.ToolbarEnd>
              <ModelSelector defaultValue="nile-core" models={MODELS} />
              <PromptInput.Send />
            </PromptInput.ToolbarEnd>
          </PromptInput.Toolbar>
        </PromptInput.Shell>
      </PromptInput>
    </div>
  );
}

export const demos: Demo[] = [
  {component: Default, id: "default", title: "Default"},
  {component: Search, id: "search", title: "Search and prices"},
  {component: Controlled, id: "controlled", title: "Controlled"},
  {component: InPrompt, id: "in-prompt", title: "In a prompt input"},
];
