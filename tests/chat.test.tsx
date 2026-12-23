import type {ModelSelectorModel} from "../src/index.ts";

import {fireEvent, render, screen} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {useState} from "react";
import {describe, expect, it, vi} from "vitest";

import {
  ApprovalCard,
  formatChatAttachmentSize,
  inferChatAttachmentFileKind,
  ModelSelector,
  PromptInput,
  TokenFieldValue,
} from "../src/index.ts";
import {findTrigger} from "../src/components/prompt-input/prompt-input-tokens.tsx";

describe("chat attachments", () => {
  it("finds the kind of a file", () => {
    expect(inferChatAttachmentFileKind(undefined, "plan.pdf")).toBe("pdf");
    expect(inferChatAttachmentFileKind("image/png", "photo")).toBe("image");
    expect(inferChatAttachmentFileKind("", "seats.XLSX")).toBe("spreadsheet");
    expect(inferChatAttachmentFileKind(undefined, "unknown.zzz")).toBe("unknown");
  });

  it("writes sizes in short", () => {
    expect(formatChatAttachmentSize(undefined)).toBe("");
    expect(formatChatAttachmentSize(900)).toBe("900 B");
    expect(formatChatAttachmentSize(824_120)).toBe("804.8 KB");
  });
});

describe("PromptInput", () => {
  function Composer({onSubmit}: {onSubmit: (value: string) => void}) {
    const [value, setValue] = useState("");

    return (
      <PromptInput
        value={value}
        onSubmit={() => {
          onSubmit(value);
          setValue("");
        }}
        onValueChange={setValue}
      >
        <PromptInput.Shell>
          <PromptInput.Content>
            <PromptInput.TextArea />
          </PromptInput.Content>
          <PromptInput.Toolbar>
            <PromptInput.ToolbarEnd>
              <PromptInput.Send />
            </PromptInput.ToolbarEnd>
          </PromptInput.Toolbar>
        </PromptInput.Shell>
      </PromptInput>
    );
  }

  it("sends on Enter and starts a new line on Shift+Enter", async () => {
    const onSubmit = vi.fn();

    render(<Composer onSubmit={onSubmit} />);
    await userEvent.type(screen.getByRole("textbox"), "one{Shift>}{Enter}{/Shift}two{Enter}");
    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(onSubmit).toHaveBeenCalledWith("one\ntwo");
  });

  it("does not send nothing, or half a word of an input method", async () => {
    const onSubmit = vi.fn();

    render(<Composer onSubmit={onSubmit} />);
    const field = screen.getByRole("textbox");

    await userEvent.type(field, "  {Enter}");
    expect(onSubmit).not.toHaveBeenCalled();
    await userEvent.type(field, "text");
    fireEvent.keyDown(field, {isComposing: true, key: "Enter"});
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("moves queued prompts with the arrow keys", async () => {
    function Queue() {
      const [items, setItems] = useState(["a", "b", "c"]);

      return (
        <PromptInput>
          <PromptInput.Queue>
            <PromptInput.Queue.List values={items} onReorder={setItems}>
              {items.map((item) => (
                <PromptInput.Queue.Item key={item} value={item}>
                  <PromptInput.Queue.Item.Handle />
                  <PromptInput.Queue.Item.Content>{item}</PromptInput.Queue.Item.Content>
                </PromptInput.Queue.Item>
              ))}
            </PromptInput.Queue.List>
          </PromptInput.Queue>
        </PromptInput>
      );
    }
    render(<Queue />);
    screen.getAllByRole("button", {name: "Reorder queue item"})[0]!.focus();
    await userEvent.keyboard("{ArrowDown}{ArrowDown}{ArrowDown}");
    expect(screen.getAllByRole("listitem").map((item) => item.textContent)).toEqual([
      "b",
      "c",
      "a",
    ]);
  });

  it("finds the word that opens a menu", () => {
    const find = (text: string) => {
      const value = new TokenFieldValue([{text, type: "text"}]);

      return findTrigger(
        value.withCaretPosition({index: 0, offset: text.length}),
        ["@", "/"],
        false,
      );
    };

    expect(find("Ask @mo")).toMatchObject({query: "mo", trigger: "@"});
    expect(find("/")).toMatchObject({query: "", trigger: "/"});
    expect(find("mail me@home")).toBeNull();
    expect(find("Ask @mo now")).toBeNull();
  });
});

describe("ModelSelector", () => {
  const models: ModelSelectorModel[] = [
    {
      defaultEffort: "high",
      efforts: [
        {id: "low", label: "Low"},
        {id: "high", label: "High"},
        {description: "Costs more.", id: "max", label: "Max", tone: "max"},
      ],
      id: "large",
      name: "Large",
    },
    {
      defaultEffort: "low",
      efforts: [
        {id: "low", label: "Low"},
        {id: "high", label: "High"},
      ],
      id: "small",
      name: "Small",
    },
  ];

  it("uses another level while a model lacks the picked one", () => {
    const onEffortChange = vi.fn();
    const selector = (value: string) => (
      <ModelSelector
        defaultOpen
        defaultEffort="max"
        models={models}
        value={value}
        onEffortChange={onEffortChange}
      />
    );
    const {rerender} = render(selector("large"));
    const level = () => screen.getByRole("slider", {hidden: true}).getAttribute("aria-valuetext");

    expect(level()).toBe("Max, Costs more.");
    rerender(selector("small"));
    expect(level()).toBe("Low");
    rerender(selector("large"));
    expect(level()).toBe("Max, Costs more.");
    expect(onEffortChange.mock.calls).toEqual([["low"], ["max"]]);
  });

  it("keeps a level that both models have", () => {
    const onEffortChange = vi.fn();
    const {rerender} = render(
      <ModelSelector models={models} value="large" onEffortChange={onEffortChange} />,
    );

    rerender(<ModelSelector models={models} value="small" onEffortChange={onEffortChange} />);
    expect(onEffortChange).not.toHaveBeenCalled();
  });

  it("names the trigger with the full name of the model", () => {
    render(<ModelSelector aria-label="Assistant" models={models} />);
    expect(screen.getByRole("button", {name: "Assistant, Large"})).toBeTruthy();
  });
});

describe("ApprovalCard", () => {
  it("collects the answers of all questions", async () => {
    const onSubmit = vi.fn();

    render(
      <ApprovalCard
        questions={[
          {
            id: "seats",
            options: [
              {id: "b", label: "Block B"},
              {id: "c", label: "Block C"},
            ],
            title: "Which seats?",
          },
          {id: "extras", options: [{id: "food", label: "Food"}], title: "Extras?"},
        ]}
        onSubmit={onSubmit}
      />,
    );
    await userEvent.click(screen.getByRole("radio", {name: /Block C/}));
    const next = screen.queryByRole("button", {name: /continue|next/i});

    if (next) await userEvent.click(next);
    await userEvent.click(await screen.findByRole("button", {name: /skip/i}));
    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(onSubmit.mock.calls[0]![0]).toMatchObject({
      answers: {seats: {selected: ["c"]}},
      skipped: ["extras"],
    });
  });
});
