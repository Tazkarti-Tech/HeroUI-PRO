import type {DropItem} from "react-aria-components";

/** Whether a file fits an `accept` list such as `"image/*,.pdf"`. The browser only checks picked files. */
export function isAcceptedFile(file: File, accept: string | undefined): boolean {
  const rules = (accept ?? "")
    .toLowerCase()
    .split(",")
    .map((rule) => rule.trim())
    .filter(Boolean);
  const name = file.name.toLowerCase();
  const type = file.type.toLowerCase();

  return (
    rules.length === 0 ||
    rules.some((rule) => {
      if (rule.startsWith(".")) return name.endsWith(rule);
      if (rule.endsWith("/*")) return type.startsWith(rule.slice(0, -1));

      return type === rule;
    })
  );
}

/** Reads the files of a drop, also those inside dropped folders. */
export async function getDroppedFiles({items}: {items: readonly DropItem[]}): Promise<File[]> {
  const files = await Promise.all(
    items.map(async (item) => {
      if (item.kind === "file") return [await item.getFile()];
      if (item.kind !== "directory") return [];
      const entries: DropItem[] = [];

      for await (const entry of item.getEntries()) entries.push(entry);

      return getDroppedFiles({items: entries});
    }),
  );

  return files.flat();
}

const UNITS = ["byte", "kilobyte", "megabyte", "gigabyte", "terabyte"];

/** Formats a size such as "2.4 MB", in the language of the browser unless a locale is given. */
export function formatFileSize(bytes: number, locale?: string): string {
  // Rounds first, so that 1,023,999 bytes are 1 MB instead of 1,000 kB.
  const rounded = Number(Math.max(0, bytes).toPrecision(3));
  const step = Math.min(UNITS.length - 1, Math.floor(Math.log10(Math.max(1, rounded)) / 3));

  return new Intl.NumberFormat(locale, {
    maximumFractionDigits: 1,
    style: "unit",
    unit: UNITS[step],
    unitDisplay: step === 0 ? "long" : "short",
  }).format(rounded / 1000 ** step);
}
