let canvas: CanvasRenderingContext2D | null = null;

/**
 * Turns any CSS color, including `var()` and `oklch()`, into the `rgba()` that map layers take.
 * Variables are read from `element`.
 */
export function resolveColor(element: Element, color: string): string {
  const probe = document.createElement("span");

  probe.style.color = color;
  probe.style.display = "none";
  element.append(probe);
  const computed = getComputedStyle(probe).color;

  probe.remove();
  canvas ??= Object.assign(document.createElement("canvas"), {height: 1, width: 1}).getContext(
    "2d",
    {willReadFrequently: true},
  );
  if (!canvas) return computed;
  canvas.clearRect(0, 0, 1, 1);
  canvas.fillStyle = computed;
  canvas.fillRect(0, 0, 1, 1);
  const [red, green, blue, alpha] = canvas.getImageData(0, 0, 1, 1).data;

  return `rgba(${red}, ${green}, ${blue}, ${Math.round((alpha! / 255) * 1000) / 1000})`;
}

/** A number from a CSS variable of `element`. */
export function readNumber(element: Element, variable: string, fallback: number): number {
  const value = parseFloat(getComputedStyle(element).getPropertyValue(variable));

  return Number.isNaN(value) ? fallback : value;
}
