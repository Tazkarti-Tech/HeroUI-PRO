import {render, screen, within} from "@testing-library/react";
import {ChartTooltip} from "@tazkarti-tech/ui";
import {AreaChart} from "@tazkarti-tech/ui/area-chart";
import {BarChart} from "@tazkarti-tech/ui/bar-chart";
import {PieChart} from "@tazkarti-tech/ui/pie-chart";
import {RadialChart} from "@tazkarti-tech/ui/radial-chart";
import {describe, expect, it} from "vitest";

const rows = [
  {gate: "A", visitors: 40},
  {gate: "B", visitors: 70},
  {gate: "C", visitors: 55},
];
const size = {height: 200, width: 400};
const all = (selector: string) => [...document.querySelectorAll(selector)];

describe("charts", () => {
  it("gives the options to the plot and everything else to the root", () => {
    const {container} = render(
      <BarChart {...size} aria-label="Visitors" className="mine" data={rows} id="visitors">
        <BarChart.Bar dataKey="visitors" isAnimationActive={false} />
      </BarChart>,
    );
    const root = container.firstElementChild!;

    expect(root.className).toBe("chart-base bar-chart mine");
    expect(root.id).toBe("visitors");
    expect(root.hasAttribute("aria-label")).toBe(false);
    expect(root.hasAttribute("data")).toBe(false);
    expect(screen.getByRole("application", {name: "Visitors"}).tagName).toBe("svg");
  });

  it("uses the theme colors in a fixed order, and a given color before them", () => {
    render(
      <BarChart {...size} data={rows}>
        <BarChart.Bar dataKey="visitors" isAnimationActive={false} />
      </BarChart>,
    );
    expect(all(".recharts-bar-rectangle path").map((bar) => bar.getAttribute("fill"))).toEqual(
      Array(3).fill("var(--chart-3)"),
    );
    document.body.replaceChildren();
    render(
      <BarChart {...size} data={rows}>
        <BarChart.Bar dataKey="visitors" fill="red" isAnimationActive={false} />
      </BarChart>,
    );
    expect(all(".recharts-bar-rectangle path")[0]!.getAttribute("fill")).toBe("red");
  });

  it("swaps the axes of a vertical layout", () => {
    render(
      <BarChart {...size} data={rows} layout="vertical">
        <BarChart.Grid />
        <BarChart.XAxis />
        <BarChart.YAxis dataKey="gate" width={40} />
        <BarChart.Bar dataKey="visitors" isAnimationActive={false} />
      </BarChart>,
    );
    expect(all(".recharts-yAxis-tick-labels text").map((label) => label.textContent)).toEqual(
      ["A", "B", "C"],
    );
    expect(all(".recharts-bar-rectangle path")).toHaveLength(3);
    expect(all(".recharts-cartesian-grid-vertical line").length).toBeGreaterThan(0);
    expect(all(".recharts-cartesian-grid-horizontal line")).toHaveLength(0);
  });

  it("fades an area in its own color", () => {
    render(
      <AreaChart {...size} data={rows}>
        <AreaChart.Area dataKey="visitors" isAnimationActive={false} stroke="var(--danger)" />
      </AreaChart>,
    );
    expect(all("linearGradient stop").map((stop) => stop.getAttribute("stop-color"))).toEqual([
      "var(--danger)",
      "var(--danger)",
    ]);
    expect(document.querySelector(".recharts-area-area")!.getAttribute("fill")).toMatch(/^url\(#/);
  });

  it("writes pie labels in a text color, unless the label sets one", () => {
    const Labels = ({label}: {label: React.ComponentProps<typeof PieChart.Pie>["label"]}) => (
      <PieChart {...size}>
        <PieChart.Pie
          data={rows}
          dataKey="visitors"
          isAnimationActive={false}
          label={label}
          nameKey="gate"
        />
      </PieChart>
    );
    const labels = () =>
      all(".recharts-pie-label-text").map((text) => `${text.textContent} ${text.getAttribute("fill")}`);
    const {rerender} = render(<Labels label />);

    expect(labels()).toEqual(["40 var(--muted)", "70 var(--muted)", "55 var(--muted)"]);
    rerender(<Labels label={({name}) => `Gate ${name}`} />);
    expect(labels()[0]).toBe("Gate A var(--muted)");
    rerender(<Labels label={{fill: "red"}} />);
    expect(labels()[0]).toBe("40 red");
  });
});

describe("ChartTooltip.Content", () => {
  const payload = [
    {color: "url(#fade)", name: "App", stroke: "blue", value: 1200},
    {color: "green", hide: true, name: "Hidden", value: 1},
    {color: "green", name: "Range", value: [5, 9]},
    {color: "green", dataKey: "web", unit: "k", value: 8},
  ];

  it("lists the visible series with plain colors", () => {
    render(<ChartTooltip.Content active label="March" payload={payload} />);
    const tooltip = screen.getByRole("status");

    expect(within(tooltip).getByText("March")).toBeTruthy();
    expect(all(".chart-tooltip__label").map((label) => label.textContent)).toEqual([
      "App",
      "Range",
      "web",
    ]);
    expect(all(".chart-tooltip__value").map((value) => value.textContent)).toEqual([
      (1200).toLocaleString(),
      "5 – 9",
      "8k",
    ]);
    expect((all(".chart-tooltip__indicator")[0] as HTMLElement).style.backgroundColor).toBe("blue");
  });

  it("formats, hides the header, and stays away without a point", () => {
    const {container, rerender} = render(
      <ChartTooltip.Content active hideHeader label="March" payload={payload} valueFormatter={(v) => `$${v}`} />,
    );

    expect(container.textContent).not.toContain("March");
    expect(container.textContent).toContain("$1200");
    rerender(<ChartTooltip.Content active={false} label="March" payload={payload} />);
    expect(container.innerHTML).toBe("");
    rerender(<ChartTooltip.Content active label="March" payload={[]} />);
    expect(container.innerHTML).toBe("");
  });

  it("names a ring after its row", () => {
    const ring = {color: "blue", name: "value", payload: {name: "East stand"}, value: 42};
    const {container, rerender} = render(
      <RadialChart.TooltipContent active label={0} payload={[ring]} />,
    );

    expect(container.textContent).toBe("East stand42");
    rerender(<RadialChart.TooltipContent active label={0} payload={[ring, {...ring, name: "last"}]} />);
    expect(container.textContent).toBe("East standvalue42last42");
  });
});
