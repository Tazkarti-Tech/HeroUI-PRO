import type {DropItem} from "react-aria-components";

import {render, screen, waitFor} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {
  DropZone,
  formatFileSize,
  getDroppedFiles,
  isAcceptedFile,
  Stepper,
  useStepperStep,
} from "@tazkarti-tech/ui";
import {useState} from "react";
import {describe, expect, it, vi} from "vitest";

const file = (name: string, type = "") => new File(["x"], name, {type});

describe("drop zone files", () => {
  it("checks names and types like an accept attribute", () => {
    expect(isAcceptedFile(file("A.PDF"), "image/*, .pdf")).toBe(true);
    expect(isAcceptedFile(file("a.png", "image/png"), "image/*,.pdf")).toBe(true);
    expect(isAcceptedFile(file("a.png", "image/png"), "image/jpeg")).toBe(false);
    expect(isAcceptedFile(file("a.exe"), "image/*,.pdf")).toBe(false);
    expect(isAcceptedFile(file("a.exe"), undefined)).toBe(true);
    expect(isAcceptedFile(file("a.exe"), " ")).toBe(true);
  });

  it("reads the files of folders and skips dropped text", async () => {
    const item = (name: string) => ({getFile: async () => file(name), kind: "file"}) as DropItem;
    const folder = {
      async *getEntries() {
        yield item("b.pdf");
        yield {
          async *getEntries() {
            yield item("c.pdf");
          },
          kind: "directory",
        };
      },
      kind: "directory",
    } as unknown as DropItem;
    const files = await getDroppedFiles({items: [item("a.pdf"), {kind: "text"} as DropItem, folder]});

    expect(files.map(({name}) => name)).toEqual(["a.pdf", "b.pdf", "c.pdf"]);
  });

  it("formats sizes", () => {
    const sizes = [0, 1, 999, 1000, 2_240_000, 999_999, 3_500_000_000];

    expect(sizes.map((size) => formatFileSize(size, "en"))).toEqual([
      "0 bytes", "1 byte", "999 bytes", "1 kB", "2.2 MB", "1 MB", "3.5 GB",
    ]);
  });
});

describe("DropZone", () => {
  function Uploads({onSelect}: {onSelect?: (names: string[]) => void}) {
    const [names, setNames] = useState(["a.pdf", "b.pdf", "c.pdf"]);

    return (
      <DropZone>
        <DropZone.Area>
          <DropZone.Label>Drop files here</DropZone.Label>
          <DropZone.Trigger />
        </DropZone.Area>
        <DropZone.Input
          multiple
          onSelect={(files) => onSelect?.([...files].map(({name}) => name))}
        />
        <DropZone.FileList>
          {names.map((name) => (
            <DropZone.FileItem key={name} status="failed">
              <DropZone.FileName>{name}</DropZone.FileName>
              <DropZone.FileRetryTrigger />
              <DropZone.FileRemoveTrigger
                onPress={() => setNames(names.filter((other) => other !== name))}
              />
            </DropZone.FileItem>
          ))}
        </DropZone.FileList>
      </DropZone>
    );
  }

  it("opens the picker from the button and the area, once each", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();

    render(<Uploads onSelect={onSelect} />);
    const input = document.querySelector<HTMLInputElement>("input[type=file]")!;
    const click = vi.spyOn(input, "click").mockImplementation(() => {});

    await user.click(screen.getByRole("button", {name: "Select files"}));
    expect(click).toHaveBeenCalledTimes(1);
    await user.click(screen.getByText("Drop files here"));
    expect(click).toHaveBeenCalledTimes(2);
    await user.upload(input, [file("one.pdf"), file("two.pdf")]);
    expect(onSelect).toHaveBeenCalledExactlyOnceWith(["one.pdf", "two.pdf"]);
  });

  it("names the actions after their file, and keeps the focus in the list", async () => {
    const user = userEvent.setup();

    render(<Uploads />);
    expect(screen.getByRole("button", {name: "Retry b.pdf"})).toBeTruthy();
    screen.getByRole("button", {name: "Remove b.pdf"}).focus();
    await user.keyboard("{Enter}");
    await waitFor(() => expect(screen.getAllByRole("listitem")).toHaveLength(2));
    expect(document.activeElement).toBe(screen.getByRole("button", {name: "Remove c.pdf"}));
    await user.keyboard("{Enter}");
    expect(document.activeElement).toBe(screen.getByRole("button", {name: "Remove a.pdf"}));
    await user.keyboard("{Enter}");
    await waitFor(() => expect(screen.queryAllByRole("listitem")).toHaveLength(0));
    expect(document.activeElement).toBe(screen.getByRole("button", {name: "Select files"}));
  });
});

describe("Stepper", () => {
  const State = () => <Stepper.Description>{useStepperStep().status}</Stepper.Description>;
  const Steps = (props: React.ComponentProps<typeof Stepper>) => (
    <Stepper {...props}>
      {["Seats", "Payment", "Ticket"].map((title) => (
        <Stepper.Step key={title}>
          <Stepper.Indicator />
          <Stepper.Content>
            <Stepper.Title>{title}</Stepper.Title>
            <State />
          </Stepper.Content>
          <Stepper.Separator />
        </Stepper.Step>
      ))}
    </Stepper>
  );
  const states = () => screen.getAllByRole("listitem").map((step) => step.dataset.status);

  it("moves to a clicked step, and marks it as the current one", async () => {
    const user = userEvent.setup();
    const onStepChange = vi.fn();

    render(<Steps defaultStep={1} onStepChange={onStepChange} />);
    expect(states()).toEqual(["complete", "active", "inactive"]);
    await user.click(screen.getByRole("button", {name: /Ticket/}));
    expect(onStepChange).toHaveBeenCalledExactlyOnceWith(2);
    expect(states()).toEqual(["complete", "complete", "active"]);
    expect(screen.getByRole("button", {current: "step"}).textContent).toContain("Ticket");
  });

  it("follows a controlled step, and is not clickable without a handler", () => {
    const {rerender} = render(<Steps currentStep={0} />);

    expect(screen.queryAllByRole("button")).toHaveLength(0);
    expect(screen.getAllByText("inactive")).toHaveLength(2);
    rerender(<Steps currentStep={3} />);
    expect(states()).toEqual(["complete", "complete", "complete"]);
    expect(screen.getAllByRole("img", {name: "Completed"})).toHaveLength(3);
  });
});
