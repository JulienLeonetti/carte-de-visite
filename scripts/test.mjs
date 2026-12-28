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
        if (!window.blank) ctx.drawImage(img, 135, 116, 370, 248);
      }
      paint();
      setInterval(paint, 50);
      return canvas.captureStream(25);
    };
  });
  await page.goto(process.env.SITE_URL || url);
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: ".local/mobile.png" });
  await page.setViewportSize({ width: 1250, height: 800 });
  await page.screenshot({ path: ".local/desktop.png" });
  await page.click("#demo");
  await page.waitForSelector("canvas");
  await page.waitForTimeout(10200);
  await page.screenshot({ path: ".local/demo.png" });
  assert(
    await page.evaluate(() =>
      window.videos.some((v) => !v.paused && v.currentTime > 0),
    ),
  );
  console.log("Aperçu + vidéo OK");
  await page.click("#exit");
  await page.setViewportSize({ width: 640, height: 480 });
  await page.click("#start");
  const found = page.getByText("Carte détectée");
  await found.waitFor({ timeout: 60000 });
  await page.waitForFunction(() => window.context?.state === "running");
  console.log("Cible reconnue");
  await page.waitForTimeout(9800);
  await page.screenshot({ path: ".local/scan.png" });
  await page.evaluate(() => (window.blank = true));
  await page.getByText("Cadrez la carte de Julien").waitFor({ timeout: 45000 });
  assert(
    await page.evaluate(
      () => window.videos.find((v) => v.src.endsWith(".mp4")).paused,
    ),
  );
  await page.waitForFunction(() => window.context?.state === "suspended");
  await page.evaluate(() => (window.blank = false));
  await found.waitFor({ timeout: 45000 });
  await page.waitForFunction(() =>
    window.videos.some((v) => v.src.endsWith(".mp4") && !v.paused),
  );
  assert.deepEqual(errors, []);
  console.log("Perte et reprise OK");
});
