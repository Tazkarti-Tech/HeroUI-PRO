import {act, renderHook} from "@testing-library/react";
import {describe, expect, it, vi} from "vitest";

import {buildSparkline} from "../src/components/kpi/sparkline.ts";
import {matchesShortcut} from "../src/utils/shortcut.ts";
import {useControllable} from "../src/utils/use-controllable.ts";

describe("matchesShortcut", () => {
  const press = (key: string, rest: object = {}) => ({
    altKey: false, ctrlKey: false, key, metaKey: false, shiftKey: false, ...rest,
  });

  it("reads mod as Cmd on Apple and Ctrl elsewhere", () => {
    expect(matchesShortcut(press("b", {metaKey: true}), "mod+b", true)).toBe(true);
    expect(matchesShortcut(press("b", {ctrlKey: true}), "mod+b", true)).toBe(false);
    expect(matchesShortcut(press("b", {ctrlKey: true}), "mod+b", false)).toBe(true);
  });

  it("needs exactly the modifiers it names", () => {
    expect(matchesShortcut(press("b", {ctrlKey: true, shiftKey: true}), "mod+b", false)).toBe(false);
    expect(matchesShortcut(press("b"), "mod+b", false)).toBe(false);
  });

  it("works on an Arabic layout", () => {
    expect(matchesShortcut(press("لا", {code: "KeyB", ctrlKey: true}), "mod+b", false)).toBe(true);
  });

  it("matches symbols", () => {
    expect(matchesShortcut(press("?", {shiftKey: true}), "?", false)).toBe(true);
    expect(matchesShortcut(press("+", {ctrlKey: true}), "mod++", false)).toBe(true);
  });
});

describe("useControllable", () => {
  it("keeps its own state and reports changes once", () => {
    const onChange = vi.fn();
    const {result} = renderHook(() => useControllable<string>(undefined, "a", onChange));

    act(() => result.current[1]("b"));
    act(() => result.current[1]("b"));
    expect(result.current[0]).toBe("b");
    expect(onChange).toHaveBeenCalledExactlyOnceWith("b");
  });

  it("follows a value from outside", () => {
    const onChange = vi.fn();
    const {rerender, result} = renderHook(({value}) => useControllable(value, "a", onChange), {
      initialProps: {value: "x"},
    });

    act(() => result.current[1]("y"));
    expect(result.current[0]).toBe("x");
    expect(onChange).toHaveBeenCalledWith("y");
    rerender({value: "y"});
    expect(result.current[0]).toBe("y");
  });
});

describe("buildSparkline", () => {
  it("spans the width, with the highest value on top", () => {
    const {points} = buildSparkline([1, 3, 2]);

    expect(points.map(({x}) => x)).toEqual([0, 50, 100]);
    expect(points[1]!.y).toBeLessThan(points[2]!.y);
    expect(points[2]!.y).toBeLessThan(points[0]!.y);
  });

  it("splits at gaps unless they are connected", () => {
    const count = (path: string) => path.match(/M/g)?.length;

    expect(count(buildSparkline([1, 2, null, 3, 4]).line)).toBe(2);
    expect(count(buildSparkline([1, 2, null, 3, 4], {connectNulls: true}).line)).toBe(1);
  });

  it("copes with flat, single and missing data", () => {
    expect(new Set(buildSparkline([5, 5, 5]).points.map(({y}) => y)).size).toBe(1);
    expect(buildSparkline([7]).points[0]!.x).toBe(50);
    expect(buildSparkline([null, NaN])).toEqual({area: "", line: "", points: []});
  });
});
