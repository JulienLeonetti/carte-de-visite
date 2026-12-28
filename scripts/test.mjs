import { run } from "./browser.mjs";
import { mkdir } from "node:fs/promises";
import assert from "node:assert/strict";
await mkdir(".local", { recursive: true });
await run(true, async (page, url) => {
  const errors = [];
  page.on("pageerror", (err) => errors.push(err.message));
  await page.addInitScript(() => {
    if (window.AudioContext) {
      window.AudioContext = class extends AudioContext {
        constructor(...args) {
          super(...args);
          window.context = this;
        }
      };
    }
    const make = document.createElement.bind(document);
    document.createElement = (tag, ...args) => {
      const el = make(tag, ...args);
      if (tag === "video") (window.videos ??= []).push(el);
      return el;
    };
    if (!navigator.mediaDevices) return;
    navigator.mediaDevices.getUserMedia = async () => {
      const canvas = make("canvas");
      canvas.width = 640;
      canvas.height = 480;
      const ctx = canvas.getContext("2d");
      const img = new Image();
      img.src = "./carte-visite.jpg";
      await img.decode();
      function paint() {
        ctx.fillStyle = "#ccc";
        ctx.fillRect(0, 0, 640, 480);
        if (!window.blank) ctx.drawImage(img, 198, 197, 244, 164);
      }
      paint();
      setInterval(paint, 50);
      return canvas.captureStream(25);
    };
  });
  const site = process.env.SITE_URL || url;
  await page.goto(site + "?demo");
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: ".local/mobile.png" });
  await page.waitForSelector("body.active", { state: "attached" });
  await page.waitForTimeout(550);
  await page.screenshot({ path: ".local/origins.png" });
  await page.waitForTimeout(2150);
  await page.screenshot({ path: ".local/bloom.png" });
  await page.waitForTimeout(1580);
  const opaque = () =>
    page.evaluate(() => {
      const c = document.querySelector("#invasion");
      return c
        .getContext("2d")
        .getImageData(0, 0, c.width, c.height)
        .data.every((v, i) => i % 4 !== 3 || v === 255);
    });
  assert(await opaque(), "Couverture portrait incomplète");
  await page.screenshot({ path: ".local/full.png" });
  await page.setViewportSize({ width: 900, height: 600 });
  await page.waitForTimeout(180);
  assert(await opaque(), "Couverture paysage incomplète");
  await page.screenshot({ path: ".local/desktop.png" });

  await page.waitForSelector("canvas");
  await page.waitForTimeout(1070);
  await page.screenshot({ path: ".local/retreat.png" });
  await page.waitForSelector("#invasion", { state: "hidden" });
  await page.screenshot({ path: ".local/film.png" });
  await page.waitForTimeout(2550);
  await page.screenshot({ path: ".local/demo.png" });
  assert(await page.evaluate(() => window.videos.some((v) => v.currentTime > 0)));
  console.log("Aperçu + vidéo OK");

  await page.setViewportSize({ width: 640, height: 480 });
  await page.goto(site);
  const found = page.locator("body.active");
  await found.waitFor({ state: "attached", timeout: 60000 });
  await page.click("#sound");
  await page.waitForFunction(() => window.context?.state === "running");
  console.log("Cible reconnue");
  await page.waitForTimeout(7300);
  await page.screenshot({ path: ".local/scan.png" });
  await page.evaluate(() => (window.blank = true));
  await found.waitFor({ state: "detached", timeout: 45000 });
  assert(await page.evaluate(() => window.videos.find((v) => v.src.endsWith(".mp4")).paused));
  await page.waitForFunction(() => window.context?.state === "suspended");
  await page.evaluate(() => (window.blank = false));
  await found.waitFor({ state: "attached", timeout: 45000 });
  await page.waitForFunction(() => window.videos.some((v) => v.src.endsWith(".mp4") && !v.paused));
  assert(await page.locator("#invasion").isHidden(), "Relecture après perte brève");
  await page.evaluate(() => (window.blank = true));
  await found.waitFor({ state: "detached", timeout: 45000 });
  await page.waitForTimeout(3200);
  await page.evaluate(() => (window.blank = false));
  await found.waitFor({ state: "attached", timeout: 45000 });
  await page.waitForSelector("#invasion", { state: "visible", timeout: 2500 });
  console.log("Nouveau scan OK");
  assert.deepEqual(errors, []);
  console.log("Perte et reprise OK");
});
