/**
 * Render the share image, icons and favicon from app/icon.svg and the site's own fonts.
 * Start a production server before running.
 */
import { chromium } from "@playwright/test";
import { readFile, writeFile } from "node:fs/promises";

const baseURL = process.env.TEST_BASE_URL || "http://127.0.0.1:3100";
const icon = await readFile("app/icon.svg", "utf8");

/** An .ico file is a small directory followed by ordinary PNGs. */
function encodeIco(images) {
  const header = Buffer.alloc(6 + images.length * 16);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(images.length, 4);
  let offset = header.length;
  images.forEach(({ size, png }, index) => {
    const entry = 6 + index * 16;
    header.writeUInt8(size, entry);
    header.writeUInt8(size, entry + 1);
    header.writeUInt16LE(1, entry + 4);
    header.writeUInt16LE(32, entry + 6);
    header.writeUInt32LE(png.length, entry + 8);
    header.writeUInt32LE(offset, entry + 12);
    offset += png.length;
  });
  return Buffer.concat([header, ...images.map(({ png }) => png)]);
}

const card = `
  <div class="grid-texture" style="box-sizing:border-box;width:1200px;height:630px;padding:64px 72px;display:flex;flex-direction:column;background:var(--background)">
    <div style="display:flex;align-items:center;gap:20px">
      <div style="width:64px;height:64px">${icon}</div>
      <span style="font:700 30px var(--font-archivo);letter-spacing:-0.02em">mhaitana.dev</span>
    </div>
    <div class="display-type" style="margin-top:auto;font-size:176px;text-transform:uppercase">
      <div>Matt</div><div style="color:var(--primary)">Haitana</div>
    </div>
    <div style="margin-top:36px;padding-top:26px;border-top:2px solid var(--foreground);display:flex;justify-content:space-between;font:500 30px var(--font-space-grotesk)">
      <span>Senior Software Engineer</span><span style="color:var(--muted-foreground)">Melbourne, Australia</span>
    </div>
  </div>`;

const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage({ colorScheme: "light" });

  const renderIcon = async (size) => {
    await page.setViewportSize({ width: size, height: size });
    await page.setContent(`<style>body{margin:0}svg{display:block;width:${size}px;height:${size}px}</style>${icon}`);
    return page.screenshot({ type: "png" });
  };
  await writeFile("app/icon1.png", await renderIcon(512));
  await writeFile("app/apple-icon.png", await renderIcon(180));
  const images = [];
  for (const size of [16, 32, 48]) images.push({ size, png: await renderIcon(size) });
  await writeFile("app/favicon.ico", encodeIco(images));

  // Load the site for its stylesheet and fonts, then swap in the card.
  await page.setViewportSize({ width: 1200, height: 630 });
  const response = await page.goto(baseURL, { waitUntil: "networkidle" });
  if (!response?.ok()) throw new Error("The site could not be loaded.");
  await page.evaluate((html) => { document.body.innerHTML = html; }, card);
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: "public/og.png" });
  console.log("Updated public/og.png, app/icon1.png, app/apple-icon.png and app/favicon.ico");
} finally {
  await browser.close();
}
