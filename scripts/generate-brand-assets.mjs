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
  <div class="hero" style="box-sizing:border-box;width:1200px;height:630px;padding:60px 72px;align-items:flex-start;background:var(--background)">
    <div>
      <div style="display:flex;align-items:center;gap:18px;font-weight:700;font-size:32px;letter-spacing:-0.03em">
        <div style="width:66px;height:46px">${icon.replace("0 -8 52 52", "0 0 52 36")}</div>mhaitana.dev
      </div>
      <div class="display-type" style="margin-top:42px;font-size:138px">Matt Haitana<span style="color:var(--primary)">.</span></div>
      <div style="margin-top:26px;font-weight:500;font-size:38px;line-height:1.35;letter-spacing:-0.025em">
        Senior Software Engineer<div style="color:var(--muted-foreground)">Melbourne, Australia</div>
      </div>
    </div>
    <div class="hero-art" style="width:850px"></div>
  </div>`;

const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage({ colorScheme: "light" });

  const renderIcon = async (size) => {
    await page.setViewportSize({ width: size, height: size });
    await page.setContent(`<style>body{margin:0}svg{display:block;width:${size}px;height:${size}px}</style>${icon}`);
    return page.screenshot({ type: "png", omitBackground: true });
  };
  await writeFile("app/icon1.png", await renderIcon(512));
  const images = [];
  for (const size of [16, 32, 48]) images.push({ size, png: await renderIcon(size) });
  await writeFile("app/favicon.ico", encodeIco(images));

  // Home Screen icons can't be transparent, so this one is white on green.
  await page.setViewportSize({ width: 180, height: 180 });
  await page.setContent(`<style>body{margin:0;background:#00783f}svg{display:block;box-sizing:border-box;width:180px;height:180px;padding:32px}svg path{fill:#fff!important}</style>${icon}`);
  await writeFile("app/apple-icon.png", await page.screenshot({ type: "png" }));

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
