/* global view */
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { openSample, SCREENS } from "./screens.js";

// Save a picture of every screen: SCREENSHOTS=/some/folder pnpm exec
// playwright test tests/e2e/screens.spec.js --trace off
const folder = process.env.SCREENSHOTS;
const WCAG = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];
const VARIANTS = [
  { name: "light", colorScheme: "light", width: 1100 },
  { name: "dark", colorScheme: "dark", width: 1100 },
  { name: "phone", colorScheme: "light", width: 390 },
];

/**
 * Give the checks below `view`, which finds what is shown on the topmost dialog,
 * or on the page. Some views draw their content in a component of their own,
 * such as axis-device-list, so it looks inside those as well.
 */
function addView() {
  const inside = function* (parent) {
    for (const element of parent.children) {
      yield element;
      // These two only draw a frame around content that belongs to the view.
      if (element.shadowRoot && !element.matches("axis-button, axis-card"))
        yield* inside(element.shadowRoot);
      yield* inside(element);
    }
  };
  window.view = {
    dialogs: () => [
      ...document
        .querySelector("axis-app")
        .shadowRoot.querySelectorAll("dialog[open]"),
    ],
    root: () =>
      view.dialogs().at(-1) ??
      document.querySelector("axis-app").shadowRoot.querySelector("main"),
    find: (selector, parent = view.root()) =>
      [...inside(parent)].filter(
        (element) => element.matches(selector) && element.checkVisibility(),
      ),
  };
}

/** Buttons, fields and boxes that touch the one above them. */
function touching() {
  const boxes = view.find(
    'axis-button, input:not([type="checkbox"], [type="radio"], [type="file"]), select, textarea, .group',
  );
  const name = (element) =>
    (element.getAttribute("aria-label") || element.innerText || element.type)
      .replace(/\s+/g, " ")
      .slice(0, 40);
  return boxes.flatMap((above) =>
    boxes
      .filter((below) => {
        if (above.contains(below) || below.contains(above)) return false;
        const a = above.getBoundingClientRect();
        const b = below.getBoundingClientRect();
        const gap = b.top - a.bottom;
        return (
          Math.min(a.right, b.right) - Math.max(a.left, b.left) > 8 &&
          gap > -2 &&
          gap < 4
        );
      })
      .map((below) => `"${name(above)}" touches "${name(below)}"`),
  );
}

/** Buttons directly in a card, box or section belong in .actions; a row does not. */
function loose() {
  return view
    .find(
      ":is(axis-card, section, form, fieldset, details, .stack, .dialog-content, .group:not(.split, .choice, .row-text)) > axis-button",
    )
    .filter((button) => !button.parentElement.matches("li"))
    .map((button) => button.innerText);
}

/** What breaks the rules in FRONTEND_DESIGN.md about buttons, fields and headings. */
function brokenRules() {
  const dialogs = view.dialogs();
  const all = view.find;
  const words = (text) => (text ?? "").replace(/\s+/g, " ").trim();
  const text = (element) => words(element?.innerText);
  const broken = [];

  for (const button of all("axis-button")) {
    // Symbols, as in "▾ 1 older", are not part of a name.
    const shown = text(button).replace(/^[^\p{L}\p{N}]+/u, "");
    const name = words(button.getAttribute("aria-label")) || shown;
    if (!shown || !name.toLowerCase().includes(shown.toLowerCase()))
      broken.push(`"${shown}" is named "${name}"`);
  }
  for (const field of all('input:not([type="file"]), select, textarea'))
    if (!field.closest("label, li, .actions"))
      broken.push(`no visible label: ${field.getAttribute("aria-label")}`);
  for (const field of all('input:not([type="file"]), select, textarea')) {
    // The browser's own look has a font size of its own.
    const [own, around] = [field, field.parentElement].map(
      (element) => getComputedStyle(element).fontSize,
    );
    if (own !== around)
      broken.push(`unstyled: ${text(field.closest("label"))}`);
  }
  for (const select of all("select")) {
    // As wide as what it shows, and without the space it was given.
    const copy = document.createElement("select");
    copy.append(new Option(text(select.selectedOptions[0])));
    copy.style = "position: absolute; inline-size: max-content";
    select.after(copy);
    if (copy.offsetWidth > select.offsetWidth)
      broken.push(`cut off: ${copy.options[0].text}`);
    copy.remove();
  }
  for (const form of all("form, axis-confirmation"))
    if (all('axis-button[variant="brand"]', form).length > 1)
      broken.push("several brand buttons in one form or question");
  for (const question of all("axis-confirmation"))
    if (!text(question.querySelector(".actions axis-button")).match(/^Confirm/))
      broken.push(`the answer to "${text(question).slice(0, 40)}"`);
  for (const actions of all(".actions")) {
    const labels = all("axis-button", actions).map(text);
    if (labels.includes("Cancel") && labels.at(-1) !== "Cancel")
      broken.push(`Cancel is not last: ${labels.join(", ")}`);
  }

  const headings = all("h1, h2, h3, h4, h5, h6");
  const levels = headings.map((heading) => Number(heading.localName[1]));
  headings.forEach((heading, index) => {
    if (levels[index] > (levels[index - 1] ?? 1) + 1)
      broken.push(`"${text(heading)}" skips a heading level`);
  });
  if (dialogs.length) {
    if (levels.filter((level) => level === 2).length !== 1)
      broken.push("a dialog has one h2, its title");
    const controls = all(".dialog-controls axis-button").map(text);
    const order = ["Refresh", "Settings", "Close"];
    if (`${controls}` !== `${order.filter((name) => controls.includes(name))}`)
      broken.push(`dialog controls: ${controls.join(", ")}`);
    const titles = dialogs.map((dialog) => text(dialog.querySelector("h2")));
    if (new Set(titles).size < titles.length)
      broken.push(`two open dialogs are called ${titles.at(-1)}`);
  }
  // A question lists everything it is about, and a log is read from the top.
  const rows = all("li").filter((row) => !row.closest(".log, .group .group"));
  if (
    rows.length >= 10 &&
    !all("axis-confirmation").length &&
    !all('input[type="search"]').length
  )
    broken.push(`${rows.length} rows without a search field`);
  return broken;
}

/**
 * Make every value that the app fills in long, and list what then goes outside
 * its box or is left with almost no room. Lit puts a comment before each value.
 */
function brokenByLongValues() {
  const content = view.find(".dialog-content")[0] ?? view.root();
  const values = view
    .find("*", content)
    .filter(
      (element) =>
        !element.closest("option, svg, pre") &&
        // What a button says is short, unless it is a row in a list.
        (!element.closest("axis-button") || element.closest(".button-list")),
    )
    .flatMap((element) => [...element.childNodes])
    .filter(
      (node) =>
        node.nodeType === Node.TEXT_NODE &&
        node.data.trim() &&
        node.previousSibling?.nodeType === Node.COMMENT_NODE,
    );
  for (const value of values)
    value.data = `${value.data.trimEnd()}-2024.12.24.release_candidate15+build.2024`;

  const broken = content.scrollWidth > content.clientWidth ? ["content"] : [];
  for (const element of view.find("*", content)) {
    if (element.closest("svg, option, pre")) continue;
    const box = element.getBoundingClientRect();
    const frame = (
      element.parentElement?.closest(".group, axis-card") ?? content
    ).getBoundingClientRect();
    const text = [...element.childNodes].some(
      (node) => node.nodeType === Node.TEXT_NODE && node.data.trim(),
    );
    if (
      (box.width && box.right > frame.right + 1) ||
      (text && box.width < 48 && box.height > 80)
    )
      broken.push(`${element.localName}.${element.className}`);
  }
  return broken;
}

/** Where a dialog's controls stand, counted from its upper end corner. */
function corner(dialog) {
  const edge = dialog.querySelector(".dialog-header").getBoundingClientRect();
  const box = dialog.querySelector(".dialog-controls").getBoundingClientRect();
  return {
    top: Math.round(box.top - edge.top),
    end: Math.round(edge.right - box.right),
  };
}

for (const variant of VARIANTS)
  test.describe(variant.name, () => {
    test.use({
      colorScheme: variant.colorScheme,
      reducedMotion: "reduce",
      viewport: { width: variant.width, height: 900 },
    });
    for (const [name, open, answers] of SCREENS)
      test(name, async ({ page }) => {
        await page.addInitScript(addView);
        await openSample(page, answers);
        await open(page);
        await page.mouse.move(0, 0);
        await page.waitForTimeout(100);

        const top = page.locator("dialog[open]").last();
        const content = (await top.count())
          ? top.locator(".dialog-content")
          : page.locator("main");
        // Grow the window until the whole dialog shows, so that nothing lies
        // scrolled behind a header or a bar that stays in place.
        const hidden = await content.evaluate(
          (element) => element.scrollHeight - element.clientHeight,
        );
        await page.setViewportSize({
          width: variant.width,
          height: 900 + Math.max(0, hidden),
        });

        if (folder) {
          const target = (await top.count()) ? top : page.locator("main");
          await target.screenshot({
            path: `${folder}/${name.replaceAll(/[^\w]+/g, "-")}.${variant.name}.png`,
          });
        }

        expect(
          await content.evaluate(
            (element) => element.scrollWidth - element.clientWidth,
          ),
          "content wider than the screen",
        ).toBeLessThanOrEqual(0);
        expect(await page.evaluate(touching)).toEqual([]);
        expect(await page.evaluate(loose)).toEqual([]);
        expect(await page.evaluate(brokenRules)).toEqual([]);
        // On a phone, a long name may take the whole row above the controls.
        if ((await top.count()) && variant.width > 600)
          expect(await top.evaluate(corner)).toEqual({ top: 16, end: 16 });

        // A dialog under another one cannot be used, only seen.
        const { violations } = await new AxeBuilder({ page })
          .withTags(WCAG)
          .exclude([["axis-app", "dialog[data-covered]"]])
          .analyze();
        expect(
          violations.map(
            (violation) =>
              `${violation.id} at ${violation.nodes.map((node) => node.target.join(" ")).join(", ")}`,
          ),
        ).toEqual([]);
        expect(
          await page.evaluate(brokenByLongValues),
          "long values that do not wrap",
        ).toEqual([]);
      });
  });
