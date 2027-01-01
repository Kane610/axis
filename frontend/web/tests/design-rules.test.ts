import { expect, test } from "vitest";

const sources: Record<string, string> = import.meta.glob("../src/**/*.ts", {
  query: "?raw",
  import: "default",
  eager: true,
});

const [design] = Object.values(
  import.meta.glob("../FRONTEND_DESIGN.md", {
    query: "?raw",
    import: "default",
    eager: true,
  }),
);

/** Lines of the matching files that break a rule, as "file:line: text". */
function breaking(files: RegExp, rule: RegExp): string[] {
  return Object.entries(sources)
    .filter(([path]) => files.test(path))
    .flatMap(([path, text]) =>
      text
        .split("\n")
        .map((line, index) => ({ line: line.trim(), number: index + 1 }))
        .filter(({ line }) => rule.test(line) && !/^(\/\/|\*|\/\*)/.test(line))
        .map(({ line, number }) => `${path}:${number}: ${line}`),
    );
}

const everything = /\.ts$/;
const features = /\/features\//;
/** Files whose text is shown as it is written, not built into a sentence. */
const views = /(-views?|-renderers)\.ts$|\/components\/|\/app\.ts$/;

// FRONTEND_DESIGN.md states these rules; these tests keep every view to them.
test("the rules look at real files", () => {
  expect(
    Object.keys(sources).filter((path) => views.test(path)).length,
  ).toBeGreaterThan(15);
});

test("every button is an axis-button", () => {
  expect(breaking(everything, /<button\b/)).toEqual([]);
});

test("every select is a selector, or a named field that its form reads", () => {
  const native = Object.entries(sources)
    .filter(([, text]) => /<select\b(?!\s+name=)/.test(text))
    .map(([path]) => path);
  expect(native).toEqual(["../src/components/selector.ts"]);
});

test("every message is shown with message()", () => {
  expect(breaking(everything, /<p\b[^>]*\brole="/)).toEqual([]);
});

test("every alert is an error", () => {
  const other = /^(?!.*class="[^"]*\berror\b).*role="alert"/;
  expect(breaking(everything, other)).toEqual([]);
});

test("facts on one line are joined with a middle dot, not a dash", () => {
  expect(breaking(views, / — |— \$|^—|—$/)).toEqual([]);
});

test("no style selects every sibling, which slows down live events", () => {
  expect(breaking(everything, /\*\s*[+~]\s*\*/)).toEqual([]);
});

test("containers space their content, so features set no margins", () => {
  expect(breaking(features, /^margin(-[a-z-]+)?:/)).toEqual([]);
});

test("text may always wrap, so features never turn that off", () => {
  expect(breaking(features, /white-space:\s*nowrap/)).toEqual([]);
});

test("FRONTEND_DESIGN.md says what every shared component is for", () => {
  const parts = Object.entries(sources)
    .filter(([path]) => path.includes("/components/"))
    .flatMap(([, text]) => [
      ...text.matchAll(/^export (?:function|const) (\w+)(?!.*css`)/gm),
      ...text.matchAll(/^customElements\.define\("([\w-]+)"/gm),
    ])
    .map(([, name]) => name);
  expect(parts.length).toBeGreaterThan(15);
  expect(parts.filter((name) => !design.includes(name))).toEqual([]);
});
