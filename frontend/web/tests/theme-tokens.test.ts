import { expect, test } from "vitest";

declare global {
  interface ImportMeta {
    glob(
      pattern: string,
      options: { query: "?raw"; import: "default"; eager: true },
    ): Record<string, string>;
  }
}

const sources = import.meta.glob("../src/**/*.ts", {
  query: "?raw",
  import: "default",
  eager: true,
});

// Colors, text sizes and weights come from the theme, so screens stay
// consistent in light and dark mode as the client grows.
const literal =
  /#[0-9a-f]{3,8}\b|\brgba?\(|\bhsla?\(|font-size:\s*[\d.]|font-weight:\s*\d/i;

test("only the theme sets literal colors and text sizes", () => {
  const files = Object.keys(sources);
  expect(files.length).toBeGreaterThan(10);
  const offending = Object.entries(sources)
    .filter(([path]) => !path.endsWith("/resources/theme.ts"))
    .flatMap(([path, text]) =>
      text
        .split("\n")
        .map((line, index) => ({ line: line.trim(), number: index + 1 }))
        .filter(({ line }) => literal.test(line))
        .map(({ line, number }) => `${path}:${number}: ${line}`),
    );
  expect(offending).toEqual([]);
});

const themeSource = Object.entries(sources).find(([path]) =>
  path.endsWith("/resources/theme.ts"),
)?.[1];

/** A theme color's light and dark values, from `light-dark(#light, #dark)`. */
function themeColor(name: string): [string, string] {
  const match = themeSource?.match(
    new RegExp(
      `--axis-color-${name}:\\s*light-dark\\((#[0-9a-f]{6}),\\s*(#[0-9a-f]{6})\\)`,
      "i",
    ),
  );
  if (!match) throw new Error(`No light and dark value for ${name}`);
  return [match[1], match[2]];
}

function luminance(hex: string): number {
  const [red, green, blue] = [1, 3, 5].map((start) => {
    const channel = parseInt(hex.slice(start, start + 2), 16) / 255;
    return channel <= 0.03928
      ? channel / 12.92
      : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

function contrast(first: string, second: string): number {
  const [lighter, darker] = [luminance(first), luminance(second)].sort(
    (a, b) => b - a,
  );
  return (lighter + 0.05) / (darker + 0.05);
}

const backgrounds = ["background", "surface", "surface-muted"];

// WCAG AA: text needs 4.5:1 and the edges of controls 3:1 against every
// background they are drawn on, in light and dark mode.
test.each([
  ...["text", "primary", "danger", "success", "warning", "pending"].map(
    (color) => [color, 4.5] as const,
  ),
  ["control-border", 3] as const,
])("theme color %s has at least %d:1 contrast", (color, minimum) => {
  const failures = [0, 1].flatMap((mode) =>
    backgrounds
      .map((background) => ({
        background,
        ratio: contrast(themeColor(color)[mode], themeColor(background)[mode]),
      }))
      .filter(({ ratio }) => ratio < minimum)
      .map(
        ({ background, ratio }) =>
          `${mode ? "dark" : "light"} on ${background}: ${ratio.toFixed(2)}:1`,
      ),
  );
  expect(failures).toEqual([]);
});
