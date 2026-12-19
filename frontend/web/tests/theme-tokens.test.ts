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
