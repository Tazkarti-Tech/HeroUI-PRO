import {render, screen} from "@testing-library/react";
import {describe, expect, it} from "vitest";

import {Markdown, repairMarkdown, StreamMarkdown} from "../src/components/markdown/index.ts";

describe("repairMarkdown", () => {
  it.each([
    ["Row **12", "Row **12**"],
    ["Row **12*", "Row **12**"],
    ["Row **12 ", "Row **12**"],
    ["Row **12** and *13", "Row **12** and *13*"],
    ["Row ***12", "Row ***12***"],
    ["**a *b* c", "**a *b* c**"],
    ["**a *b", "**a *b***"],
    ["Row **", "Row "],
    ["Not ~~free", "Not ~~free~~"],
    ["Run `npm i", "Run `npm i`"],
    ["Run `", "Run "],
    ["Run **`npm i", "Run **`npm i`**"],
    ["See [seats", "See seats"],
    ["See [seats](https://exa", "See seats"],
    ["See [seats](https://example.com)", "See [seats](https://example.com)"],
    ["See ![plan](https://exa", "See "],
    ["- [", "- "],
    ["- [x", "- "],
    ["- [x] done", "- [x] done"],
    ["Title\n-", "Title"],
    ["* one\n* two", "* one\n* two"],
    ["seat_plan and 2*3 and ~5", "seat_plan and 2*3 and ~5"],
    ["a \\*b", "a \\*b"],
    ["Prices\n| Block | Pri", "Prices\n"],
    ["| A | B |\n|---|", ""],
    ["`a*b` ok", "`a*b` ok"],
    ["Plain text.", "Plain text."],
    ["***", "***"],
  ])("completes %j", (source, expected) => {
    expect(repairMarkdown(source)).toBe(expected);
  });
});

describe("Markdown", () => {
  it("draws the common elements", () => {
    const {container} = render(
      <Markdown>
        {"# Seats\n\nIn **block B**, see [the plan][1] or `row 12`.\n\n- [x] Shade\n- Quiet\n\n| A | B |\n|---|---|\n| 1 | 2 |\n\n[1]: https://example.com/plan"}
      </Markdown>,
    );

    expect(screen.getByRole("heading", {level: 1, name: "Seats"})).toBeTruthy();
    const link = screen.getByRole("link", {name: "the plan"});

    expect(link.getAttribute("href")).toBe("https://example.com/plan");
    expect(link.getAttribute("rel")).toBe("noopener noreferrer");
    expect(container.querySelector(".markdown__inline-code")?.textContent).toBe("row 12");
    expect(screen.getByRole("table")).toBeTruthy();
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
  });

  it("shows code with its language and a copy button", () => {
    const {container} = render(<Markdown>{"```ts\nconst a = 1;\n```"}</Markdown>);

    expect(container.querySelector(".markdown__code-language")?.textContent).toBe("ts");
    expect(container.querySelector("pre")?.textContent).toBe("const a = 1;");
    expect(screen.getByRole("button", {name: "Copy code"})).toBeTruthy();
  });

  it("does not run scripts or HTML from the text", () => {
    const {container} = render(
      <Markdown>{'<img src=x onerror="alert(1)">\n\n[a](javascript:alert(1))'}</Markdown>,
    );

    expect(container.querySelector("img")).toBeNull();
    expect(container.querySelector("a")?.getAttribute("href")).toBe("");
  });

  it("keeps the footnotes of two answers apart", () => {
    const text = "Free.[^1]\n\n[^1]: For children.";
    const {container} = render(
      <>
        <Markdown id="first">{text}</Markdown>
        <Markdown id="second">{text}</Markdown>
      </>,
    );
    const ids = [...container.querySelectorAll("li[id]")].map(({id}) => id);

    expect(ids).toEqual(["first-fn-1", "second-fn-1"]);
    expect(container.querySelectorAll("#second sup a")[0]?.getAttribute("href")).toBe(
      "#second-fn-1",
    );
  });

  it("only draws the block again that changed", () => {
    let draws = 0;
    const components = {
      h1: ({children}: {children?: React.ReactNode}) => {
        draws++;

        return <h1>{children}</h1>;
      },
    };
    const {rerender} = render(<Markdown components={components}>{"# A\n\nOne"}</Markdown>);

    rerender(<Markdown components={components}>{"# A\n\nOne two"}</Markdown>);
    expect(draws).toBe(1);
    expect(screen.getByText("One two")).toBeTruthy();
  });

  it("gives code blocks to a custom code element", () => {
    render(
      <Markdown components={{code: ({children}) => <kbd>{children}</kbd>}}>
        {"```ts\nconst a = 1;\n```"}
      </Markdown>,
    );
    expect(screen.getByText("const a = 1;").tagName).toBe("KBD");
  });
});

describe("StreamMarkdown", () => {
  it("completes the text and shows a caret while it is being written", () => {
    const {container, rerender} = render(
      <StreamMarkdown isAnimating>{"- one\n- **two"}</StreamMarkdown>,
    );

    expect(container.querySelector("strong")?.textContent).toBe("two");
    expect(container.querySelector("li:last-child .markdown__caret")).not.toBeNull();
    rerender(<StreamMarkdown>{"- one\n- **two**"}</StreamMarkdown>);
    expect(container.querySelector(".markdown__caret")).toBeNull();
  });

  it("shows only the caret before the first word", () => {
    const {container} = render(<StreamMarkdown isAnimating>{""}</StreamMarkdown>);

    expect(container.querySelectorAll(".markdown__caret")).toHaveLength(1);
  });

  it("puts new words in their own elements", () => {
    const {container} = render(
      <StreamMarkdown animated isAnimating>
        {"Row **12** is free"}
      </StreamMarkdown>,
    );

    expect([...container.querySelectorAll(".markdown__word")].map((n) => n.textContent)).toEqual([
      "Row",
      "12",
      "is",
      "free",
    ]);
  });
});
