import { expect, test } from "@playwright/test";

const routes = ["/", "/about", "/github", "/contact", "/resume"];

test("the name stays on one line inside its column at every width", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
  for (const width of [320, 390, 768, 1023, 1024, 1280, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    const name = await page.locator("h1").evaluate((heading) => {
      const { fontSize, lineHeight } = getComputedStyle(heading);
      const range = document.createRange();
      range.selectNodeContents(heading);
      return {
        lines: Math.round(heading.getBoundingClientRect().height / parseFloat(lineHeight)),
        spare: heading.parentElement!.getBoundingClientRect().right - parseFloat(getComputedStyle(heading.parentElement!).paddingRight) - range.getBoundingClientRect().right,
        size: parseFloat(fontSize),
      };
    });
    expect(name.lines, `Lines at ${width}px`).toBe(1);
    expect(name.spare, `Overflow at ${width}px`).toBeGreaterThanOrEqual(0);
    expect(name.size, `Size at ${width}px`).toBeGreaterThan(44);
  }
});

test("the homepage illustration loads, stays decorative and changes with the theme", async ({ page, request }) => {
  expect((await request.get("/landscape.webp")).headers()["content-type"]).toBe("image/webp");
  const colours = new Set<string>();
  for (const theme of ["light", "dark"]) {
    await page.addInitScript((value) => localStorage.setItem("theme", value), theme);
    await page.goto("/");
    const art = page.locator(".hero-art");
    await expect(art).toHaveAttribute("aria-hidden", "true");
    const style = await art.evaluate((element) => {
      const { backgroundColor, maskImage } = getComputedStyle(element);
      return { backgroundColor, maskImage };
    });
    expect(style.maskImage).toContain("/landscape.webp");
    colours.add(style.backgroundColor);
  }
  expect(colours.size).toBe(2);
});

test("the main links and Contact are visible from tablet width up", async ({ page }) => {
  await page.setViewportSize({ width: 768, height: 900 });
  await page.goto("/");
  const navigation = page.getByRole("navigation", { name: "Main navigation" });
  for (const name of ["About", "Projects", "Résumé", "Contact"]) {
    await expect(navigation.getByRole("link", { name, exact: true })).toBeVisible();
  }
  await expect(navigation.locator("summary")).toBeHidden();
});

test("accent borders keep their colour instead of falling back to grey", async ({ page }) => {
  await page.goto("/");
  const colours = await page.locator("main .border-primary").evaluateAll((elements) => elements.map((element) => {
    const { borderLeftColor, borderColor } = getComputedStyle(element);
    const accent = document.createElement("i");
    accent.style.color = "var(--primary)";
    element.append(accent);
    const expected = getComputedStyle(accent).color;
    accent.remove();
    return borderLeftColor === expected || borderColor === expected;
  }));
  expect(colours.length).toBeGreaterThan(0);
  expect(colours.every(Boolean)).toBe(true);
});

test("no visible text is smaller than 13px", async ({ page }) => {
  for (const width of [390, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    for (const route of routes) {
      await page.goto(route);
      const small = await page.evaluate(() => {
        const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
        const found: string[] = [];
        while (walker.nextNode()) {
          const text = walker.currentNode.textContent?.trim();
          const element = walker.currentNode.parentElement;
          if (!text || !element?.checkVisibility() || element.closest("script, style, noscript, svg")) continue;
          if (parseFloat(getComputedStyle(element).fontSize) < 13) found.push(text);
        }
        return found;
      });
      expect(small, `${route} at ${width}px`).toEqual([]);
    }
  }
});

test("linked sections land just below the sticky header", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.getByRole("main").getByRole("link", { name: /^Domain/ }).click();
  await expect(page).toHaveURL(/\/about#experience-domain$/);
  const header = (await page.locator("header.sticky").boundingBox())!;
  await expect.poll(async () => {
    const role = (await page.locator("#experience-domain").boundingBox())!;
    return Math.round(role.y - (header.y + header.height));
  }).toBeLessThanOrEqual(24);
  expect((await page.locator("#experience-domain").boundingBox())!.y).toBeGreaterThanOrEqual(header.height);
});

test("every page shares its own title, address and a real image", async ({ page, request }) => {
  const titles = new Set<string>();
  for (const route of routes) {
    await page.goto(route);
    const meta = (property: string) => page.locator(`meta[property="${property}"]`).getAttribute("content");
    const address = `https://mhaitana.dev${route === "/" ? "" : route}`;
    titles.add((await meta("og:title"))!);
    expect(await meta("og:title")).toBe(await page.title());
    expect(await meta("og:url")).toBe(address);
    expect(await meta("og:image")).toBe("https://mhaitana.dev/og.png");
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", address);
  }
  expect(titles.size).toBe(routes.length);
  const image = await request.get("/og.png");
  expect(image.headers()["content-type"]).toBe("image/png");
  // Search engines read this from the HTML, before any JavaScript runs.
  const home = await (await request.get("/")).text();
  const json = /<script type="application\/ld\+json">([^<]*)</.exec(home)?.[1];
  expect(JSON.parse(json!)["@graph"][0]).toMatchObject({ "@type": "Person", name: "Matt Haitana" });
});

test("Labs is gone and its old address leads to Projects", async ({ page, request }) => {
  const response = await request.get("/labs", { maxRedirects: 0 });
  expect(response.status()).toBe(308);
  expect(response.headers().location).toBe("/github");
  for (const route of routes) {
    await page.goto(route);
    await expect(page.locator("body")).not.toContainText(/haitech|\blabs\b/i);
    await expect(page.locator('a[href^="/labs"], a[href*="haitech" i]')).toHaveCount(0);
  }
  expect(await (await request.get("/sitemap.xml")).text()).not.toContain("/labs");
});

test("a missing page explains itself, offers a way back and stays out of search", async ({ page }) => {
  const response = await page.goto("/no-such-page");
  expect(response?.status()).toBe(404);
  await expect(page.locator("h1")).toHaveText("Page not found");
  await expect(page.locator('meta[name="robots"][content*="index, follow"]')).toHaveCount(0);
  await expect(page.locator('link[rel="canonical"]')).toHaveCount(0);
  await page.getByRole("main").getByRole("link", { name: "Back to home" }).click();
  await expect(page).toHaveURL(/\/$/);
});
