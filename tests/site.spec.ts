import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

// Every test runs in each project in playwright.config.ts: "desktop" (Chrome,
// 1280px), "phone" (Chrome emulating a Pixel 7) and "desktop-edge".

async function axeViolations(page: Page) {
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"])
    .analyze();
  // Readable failure output: rule, impact, and the first few offending elements.
  return results.violations.map((v) => ({
    rule: v.id,
    impact: v.impact,
    help: v.help,
    targets: v.nodes.slice(0, 5).map((n) => n.target.join(" ")),
  }));
}

test.describe("accessibility (axe)", () => {
  for (const scheme of ["light", "dark"] as const) {
    test(`home page, ${scheme} mode`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: scheme });
      await page.goto("/");
      expect(await axeViolations(page)).toEqual([]);
    });

    test(`404 page, ${scheme} mode`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: scheme });
      await page.goto("/no-such-page");
      expect(await axeViolations(page)).toEqual([]);
    });
  }
});

test("pages load with no console errors or blocked resources", async ({ page }) => {
  // Catches a Content-Security-Policy in public/_headers that blocks the
  // page's own scripts, styles or fonts, and any missing file.
  const problems: string[] = [];
  page.on("console", (msg) => msg.type() === "error" && problems.push(msg.text()));
  page.on("pageerror", (err) => problems.push(err.message));
  page.on("response", (res) => res.status() >= 400 && !res.url().includes("no-such-page") && problems.push(`${res.status()} ${res.url()}`));
  for (const path of ["/", "/no-such-page"]) {
    const response = await page.goto(path, { waitUntil: "networkidle" });
    expect(response?.headers()["content-security-policy"], "CSP header from public/_headers").toBeTruthy();
  }
  // The 404 page itself logs a console error for its own 404 status; ignore that one.
  expect(problems.filter((p) => !/status of 404/.test(p))).toEqual([]);
});

test("unknown URLs get the 404 page", async ({ page }) => {
  const response = await page.goto("/no-such-page");
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("isn't in the notebook");
});

test("nothing sticks out sideways on a 320px phone", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "phone", "phone-only layout check");
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto("/");

  const problems = await page.evaluate(() => {
    const vw = document.documentElement.clientWidth;
    const out: string[] = [];
    if (document.documentElement.scrollWidth > vw) out.push(`page is ${document.documentElement.scrollWidth}px wide`);
    // Anything past the right edge, except inside the deliberate scroll areas.
    for (const el of document.querySelectorAll("body *")) {
      if (el.closest(".scroll-x")) continue;
      const r = el.getBoundingClientRect();
      if (r.right > vw + 1) out.push(`${el.tagName.toLowerCase()}.${[...el.classList].join(".")} ends at ${Math.round(r.right)}px`);
    }
    // Handwritten notes must stay inside their entry's loop.
    for (const note of document.querySelectorAll<HTMLElement>(".entry .anno")) {
      const box = note.closest(".body")!.getBoundingClientRect();
      const range = document.createRange();
      range.selectNodeContents(note);
      if (range.getBoundingClientRect().right > box.right) out.push(`note "${note.textContent?.trim()}" crosses its loop`);
    }
    return out;
  });
  expect(problems).toEqual([]);
});

test.describe("navigation", () => {
  for (const [link, id] of [
    ["01 experience", "experience"],
    ["02 projects", "projects"],
    ["03 about", "about"],
    ["contact", "contact"],
  ]) {
    test(`top nav "${link}" goes to #${id}`, async ({ page }) => {
      await page.goto("/");
      await page.getByRole("navigation", { name: "Sections" }).getByRole("link", { name: link }).click();
      await expect(page).toHaveURL(new RegExp(`#${id}$`));
      await expect(page.locator(`#${id}`)).toBeInViewport();
    });
  }

  for (const id of ["experience", "projects", "about"]) {
    test(`decision tree leaf "${id}" goes to #${id}`, async ({ page }) => {
      await page.goto("/");
      await page.locator(`a[data-leaf="${id}"]`).click();
      await expect(page).toHaveURL(new RegExp(`#${id}$`));
      await expect(page.locator(`#${id}`)).toBeInViewport();
    });
  }

  test("résumé links point at a real PDF", async ({ page, request }) => {
    await page.goto("/");
    const hrefs = await page.locator('a[href$=".pdf"]').evaluateAll((as) => [...new Set(as.map((a) => a.getAttribute("href")))]);
    expect(hrefs.length).toBeGreaterThan(0);
    for (const href of hrefs) {
      const response = await request.get(href!);
      expect(response.status(), href!).toBe(200);
      expect(response.headers()["content-type"]).toContain("application/pdf");
      expect((await response.body()).subarray(0, 4).toString()).toBe("%PDF");
    }
  });
});

test('"+ more" opens and closes each experience entry', async ({ page }) => {
  await page.goto("/");
  const entries = page.locator(".entry details");
  const count = await entries.count();
  expect(count).toBeGreaterThan(0);
  for (let i = 0; i < count; i++) {
    const details = entries.nth(i);
    const list = details.locator("ul");
    await expect(list).toBeHidden();
    await details.locator("summary").click();
    await expect(details).toHaveAttribute("open", "");
    await expect(list).toBeVisible();
    await details.locator("summary").click();
    await expect(list).toBeHidden();
  }
});

test("copy button copies the email address", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/");
  const contact = page.locator(".contact");
  const email = (await contact.locator("a.email").getAttribute("href"))!.replace("mailto:", "");

  await contact.getByRole("button", { name: "copy" }).click();
  await expect(contact.getByRole("button", { name: "copied" })).toBeVisible();
  await expect(contact.getByRole("status")).toHaveText("Email address copied");
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(email);
});

test("keyboard reaches every control, each with a visible focus style", async ({ page }, testInfo) => {
  test.skip(!testInfo.project.name.startsWith("desktop"), "keyboard walk runs on desktop");
  // Reduced motion turns off the 200ms focus fades, so styles can be read right away.
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");

  // Tab once per control; every press must land on a new control that shows focus.
  const controls = page.locator('a[href], button, summary, [tabindex="0"]');
  const expected = await controls.count();
  await controls.evaluateAll((els) => els.forEach((el, i) => el.setAttribute("data-tab-id", String(i))));

  const stops: { id: string | null; name: string; visible: boolean }[] = [];
  for (let i = 0; i < expected; i++) {
    await page.keyboard.press("Tab");
    stops.push(
      await page.evaluate(() => {
        const el = document.activeElement!;
        const name = (el.getAttribute("aria-label") || el.textContent || "").trim().replace(/\s+/g, " ").slice(0, 40);
        // Tree leaves show focus by filling their background, not with an outline.
        const visible = el.matches(".leaf")
          ? !getComputedStyle(el.querySelector(".wash")!).fill.startsWith("rgba")
          : getComputedStyle(el).outlineStyle !== "none";
        return { id: el.getAttribute("data-tab-id"), name, visible };
      }),
    );
  }

  expect(new Set(stops.map((s) => s.id)).size, "distinct controls reached").toBe(expected);
  expect(stops.filter((s) => s.id === null).map((s) => s.name), "focus landed outside the known controls").toEqual([]);
  expect(stops.filter((s) => !s.visible).map((s) => s.name), "controls without a visible focus style").toEqual([]);
});
