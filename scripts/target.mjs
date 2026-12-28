import { run } from "./browser.mjs";
import { writeFile } from "node:fs/promises";
await run(false, async (page, url) => {
  await page.goto(url + "carte-visite.jpg");
  const data = await page.evaluate(async () => {
    const { Compiler } = await import(
      "/node_modules/mind-ar/dist/mindar-image.prod.js"
    );
    const img = document.images[0];
    await img.decode();
    const canvas = document.createElement("canvas");
    canvas.width = 774;
    canvas.height = Math.round((774 * img.naturalHeight) / img.naturalWidth);
    canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
    const c = new Compiler();
    await c.compileImageTargets([canvas], () => {});
    return Array.from(c.exportData());
  });
  if (!data.length) throw Error("Cible vide");
  await writeFile("public/carte.mind", Buffer.from(data));
  console.log(data.length, "octets");
});
