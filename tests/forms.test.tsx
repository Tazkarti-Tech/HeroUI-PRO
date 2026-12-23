import {Description, FieldError, Label, ListBox} from "@heroui/react";
import {act, fireEvent, render, screen} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {
  CellSelect,
  CellSlider,
  CellSwitch,
  CheckboxButtonGroup,
  EmojiReactionButton,
  NativeSelect,
  NumberStepper,
  PressableFeedback,
  RadioButtonGroup,
  Rating,
} from "@tazkarti-tech/ui";
import {afterEach, describe, expect, it, vi} from "vitest";

describe("cells", () => {
  it("names the controls after their labels", () => {
    render(
      <>
        <CellSelect defaultValue="inter">
          <CellSelect.Trigger>
            <CellSelect.Label>Font</CellSelect.Label>
            <CellSelect.Value />
            <CellSelect.Indicator />
          </CellSelect.Trigger>
          <CellSelect.Popover>
            <ListBox>
              <ListBox.Item id="inter">Inter</ListBox.Item>
            </ListBox>
          </CellSelect.Popover>
        </CellSelect>
        <CellSlider defaultValue={30}>
          <CellSlider.Track>
            <CellSlider.Fill data-testid="fill" />
            <CellSlider.Thumb />
            <CellSlider.Label>Volume</CellSlider.Label>
            <CellSlider.Output />
          </CellSlider.Track>
        </CellSlider>
        <CellSwitch>
          <CellSwitch.Trigger>
            <CellSwitch.Label>Sound</CellSwitch.Label>
            <CellSwitch.Control />
          </CellSwitch.Trigger>
        </CellSwitch>
      </>,
    );

    expect(screen.getByRole("button", {name: "Inter Font"})).toBeTruthy();
    expect(screen.getByRole("slider", {name: "Volume"})).toBeTruthy();
    expect(screen.getByTestId("fill").style.width).toBe("30%");
    expect(screen.getByRole("switch", {name: "Sound"})).toBeTruthy();
  });
});

describe("button groups", () => {
  it("selects several checkboxes but one radio", async () => {
    const onChecks = vi.fn();
    const onRadio = vi.fn();

    render(
      <>
        <CheckboxButtonGroup aria-label="Extras" onChange={onChecks}>
          {["a", "b"].map((id) => (
            <CheckboxButtonGroup.Item key={id} value={id}>
              <CheckboxButtonGroup.ItemContent>Extra {id}</CheckboxButtonGroup.ItemContent>
              <CheckboxButtonGroup.Indicator />
            </CheckboxButtonGroup.Item>
          ))}
        </CheckboxButtonGroup>
        <RadioButtonGroup aria-label="Plan" onChange={onRadio}>
          {["a", "b"].map((id) => (
            <RadioButtonGroup.Item key={id} value={id}>
              {({isSelected}) => (
                <RadioButtonGroup.ItemContent>
                  Plan {id} {isSelected ? "yes" : "no"}
                </RadioButtonGroup.ItemContent>
              )}
            </RadioButtonGroup.Item>
          ))}
        </RadioButtonGroup>
      </>,
    );
    await userEvent.click(screen.getByRole("checkbox", {name: "Extra a"}));
    await userEvent.click(screen.getByRole("checkbox", {name: "Extra b"}));
    expect(onChecks).toHaveBeenLastCalledWith(["a", "b"]);

    await userEvent.click(screen.getByRole("radio", {name: "Plan a no"}));
    await userEvent.click(screen.getByRole("radio", {name: "Plan b no"}));
    expect(onRadio).toHaveBeenLastCalledWith("b");
    expect(screen.getByRole("radio", {name: "Plan b yes"})).toBeTruthy();
  });
});

describe("NativeSelect", () => {
  const City = ({isInvalid}: {isInvalid?: boolean}) => (
    <NativeSelect isInvalid={isInvalid} validationErrors={["Pick a city"]}>
      <Label>City</Label>
      <NativeSelect.Trigger defaultValue="">
        <NativeSelect.Option value="">None</NativeSelect.Option>
        <NativeSelect.Option value="cairo">Cairo</NativeSelect.Option>
        <NativeSelect.Indicator data-testid="indicator" />
      </NativeSelect.Trigger>
      <Description>Near you</Description>
      <FieldError />
    </NativeSelect>
  );

  it("connects the label, description and error", async () => {
    const {rerender} = render(<City />);
    const select = screen.getByRole("combobox", {description: "Near you", name: "City"});

    expect(select.contains(screen.getByTestId("indicator"))).toBe(false);
    await userEvent.selectOptions(select, "cairo");
    expect((select as HTMLSelectElement).value).toBe("cairo");

    rerender(<City isInvalid />);
    expect(select.getAttribute("aria-invalid")).toBe("true");
    expect(screen.getByRole("combobox", {description: /Pick a city/})).toBe(select);
  });
});

describe("NumberStepper", () => {
  const shown = (element: HTMLElement) =>
    [...element.querySelectorAll("[data-current]")].map(({textContent}) => textContent).join("");

  it("steps inside its limits and shows the number", async () => {
    const onChange = vi.fn();
    const {container} = render(
      <NumberStepper aria-label="Tickets" defaultValue={99} maxValue={100} onChange={onChange}>
        <NumberStepper.Group>
          <NumberStepper.DecrementButton />
          <NumberStepper.Value />
          <NumberStepper.IncrementButton />
        </NumberStepper.Group>
      </NumberStepper>,
    );

    expect(shown(container)).toBe("99");
    await userEvent.click(screen.getByRole("button", {name: /Increase/}));
    expect(onChange).toHaveBeenLastCalledWith(100);
    expect(shown(container)).toBe("100");
    expect(screen.getByRole("button", {name: /Increase/})).toHaveProperty("disabled", true);
  });
});

describe("Rating", () => {
  it("reports numbers", async () => {
    const onValueChange = vi.fn();

    render(<Rating aria-label="Match" onValueChange={onValueChange} />);
    await userEvent.click(screen.getByRole("radio", {name: "4"}));
    expect(onValueChange).toHaveBeenLastCalledWith(4);
    expect(document.querySelectorAll(".rating__item[data-active]")).toHaveLength(4);
  });

  it("fills a read-only item partly", async () => {
    render(<Rating isReadOnly aria-label="Average" value={3.7} />);
    expect(document.querySelectorAll(".rating__item[data-active]")).toHaveLength(3);
    const partial = document.querySelector<HTMLElement>(".rating__icon-partial")!;

    expect(partial.style.getPropertyValue("--rating-partial")).toBe("70%");
    expect(screen.getByRole("radio", {name: "3.7"})).toHaveProperty("checked", true);
    await userEvent.click(screen.getByRole("radio", {name: "1"}));
    expect(screen.getByRole("radio", {name: "3.7"})).toHaveProperty("checked", true);
  });
});

describe("EmojiReactionButton", () => {
  it("does not change when it is read-only", async () => {
    const onChange = vi.fn();
    const button = (isReadOnly: boolean) => (
      <EmojiReactionButton aria-label="Like" isReadOnly={isReadOnly} onChange={onChange}>
        <EmojiReactionButton.Emoji>👍</EmojiReactionButton.Emoji>
        <EmojiReactionButton.Count>3</EmojiReactionButton.Count>
      </EmojiReactionButton>
    );
    const {rerender} = render(button(true));

    await userEvent.click(screen.getByRole("button"));
    expect(onChange).not.toHaveBeenCalled();
    rerender(button(false));
    await userEvent.click(screen.getByRole("button"));
    expect(onChange).toHaveBeenCalledWith(true);
  });
});

describe("PressableFeedback", () => {
  afterEach(() => vi.useRealTimers());

  it("confirms after a full hold only", () => {
    vi.useFakeTimers();
    const onComplete = vi.fn();

    render(
      <PressableFeedback>
        Delete
        <PressableFeedback.HoldConfirm duration={1000} onComplete={onComplete} />
      </PressableFeedback>,
    );
    const button = screen.getByRole("button");
    const wait = (time: number) => act(() => vi.advanceTimersByTime(time));

    fireEvent.pointerDown(button, {button: 0});
    wait(900);
    fireEvent.pointerUp(button);
    fireEvent.click(button);
    wait(2000);
    expect(onComplete).not.toHaveBeenCalled();

    fireEvent.pointerDown(button, {button: 0});
    wait(1000);
    fireEvent.pointerUp(button);
    fireEvent.click(button);
    wait(2000);
    expect(onComplete).toHaveBeenCalledTimes(1);

    // A screen reader clicks without a press.
    fireEvent.click(button);
    wait(1000);
    expect(onComplete).toHaveBeenCalledTimes(2);
  });

  it("runs once per click and resets", () => {
    vi.useFakeTimers();
    const onComplete = vi.fn();
    const onReset = vi.fn();

    render(
      <PressableFeedback>
        Pay
        <PressableFeedback.ProgressFeedback
          duration={500}
          resetDelay={100}
          onComplete={onComplete}
          onReset={onReset}
        />
      </PressableFeedback>,
    );
    fireEvent.click(screen.getByRole("button"));
    fireEvent.click(screen.getByRole("button"));
    act(() => vi.advanceTimersByTime(500));
    expect(onComplete).toHaveBeenCalledTimes(1);
    expect(onReset).not.toHaveBeenCalled();
    act(() => vi.advanceTimersByTime(100));
    expect(onReset).toHaveBeenCalledTimes(1);
  });
});
