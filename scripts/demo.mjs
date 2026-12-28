import { run } from "./browser.mjs";
import { writeFile } from "node:fs/promises";
import { spawn } from "node:child_process";
import { once } from "node:events";
await run(false, async (page, url) => {
  await page.goto(url + "carte-visite.jpg");
  const bytes = await page.evaluate(async () => {
    const T = await import("/node_modules/three/build/three.module.js");
    const { GLTFExporter } = await import(
      "/node_modules/three/examples/jsm/exporters/GLTFExporter.js"
    );
    const { RoundedBoxGeometry } = await import(
      "/node_modules/three/examples/jsm/geometries/RoundedBoxGeometry.js"
    );
    const g = new T.Group(),
      gold = 0xffcf56,
      green = 0x143d31,
      blue = 0xa7dded;
    function part(geometry, color, x, y, z) {
      const m = new T.Mesh(
        geometry,
        new T.MeshStandardMaterial({ color, roughness: 0.36, metalness: 0.18 }),
      );
      m.position.set(x, y, z);
      g.add(m);
    }
    part(new RoundedBoxGeometry(3, 1.9, 1, 2, 0.19), green, 0, 0, 0);
    part(new RoundedBoxGeometry(3.02, 0.52, 1.02, 2, 0.1), gold, 0, 0.62, 0);
    part(new RoundedBoxGeometry(1, 0.5, 0.75, 2, 0.1), green, 0, 1, 0);
    part(new RoundedBoxGeometry(0.45, 0.22, 0.46, 2, 0.06), gold, -1, 1, 0);
    part(new RoundedBoxGeometry(0.52, 0.25, 0.1, 1, 0.04), blue, 1, 0.61, 0.52);
    for (const [i, r] of [0.86, 0.78, 0.69, 0.58, 0.48, 0.37].entries())
      part(
        new T.CylinderGeometry(r, r, 0.16, 40).rotateX(Math.PI / 2),
        [gold, green, blue, green, 0x071921, 0x164254][i],
        0,
        -0.06,
        0.56 + i * 0.13,
      );
    part(new T.SphereGeometry(0.11), blue, -0.14, 0.08, 1.29);
    return Array.from(
      new Uint8Array(await new GLTFExporter().parseAsync(g, { binary: true })),
    );
  });
  await writeFile("public/modele.glb", Buffer.from(bytes));
  const ff = spawn(
    process.env.FFMPEG || "ffmpeg",
    [
      "-y",
      "-loglevel",
      "error",
      "-f",
      "image2pipe",
      "-framerate",
      "24",
      "-i",
      "-",
      "-pix_fmt",
      "yuv420p",
      "-movflags",
      "+faststart",
      "public/projets.mp4",
    ],
    { stdio: ["pipe", "inherit", "inherit"] },
  );
  for (let i = 0; i < 216; i++) {
    const frame = await page.evaluate((i) => {
      const c = document.createElement("canvas");
      c.width = 640;
      c.height = 360;
      const ctx = c.getContext("2d"),
        n = Math.floor(i / 72),
        a = (i * Math.PI) / 36;
      const palette = ["#16392a", "#ffd367", "#add8e6"];
      ctx.fillStyle = palette[n];
      ctx.fillRect(0, 0, 640, 360);
      ctx.fillStyle = palette[(n + 1) % 3];
      ctx.font = "bold 20px Arial";
      ctx.fillText("JL    /    ÉTUDE   0" + (n + 1), 32, 48);
      ctx.font = "italic 65px Georgia";
      ctx.fillText(["Éclosion", "Orbites", "Vagues"][n], 30, 300);
      ctx.translate(465, 171);
      for (let j = 0; j < 12; j++) {
        ctx.beginPath();
        if (n === 0) {
          ctx.rotate(Math.PI / 6);
          ctx.ellipse(
            82 + 14 * Math.sin(a),
            0,
            74,
            20,
            0.25 * Math.cos(a),
            0,
            7,
          );
          ctx.fill();
        }
        if (n === 1) {
          ctx.rotate(0.26);
          ctx.ellipse(0, 0, 145, 55 + 30 * Math.cos(a + j * 0.2), a, 0, 7);
          ctx.lineWidth = 4;
          ctx.strokeStyle = "#193a28";
          ctx.stroke();
        }
        if (n === 2) {
          ctx.lineWidth = 12;
          ctx.strokeStyle = j % 2 ? "#193a28" : "#ffce57";
          ctx.moveTo(-145, j * 24 - 115);
          ctx.bezierCurveTo(
            -40,
            j * 24 - 215 + 60 * Math.sin(a),
            30,
            j * 24 - 25,
            171,
            j * 24 - 135,
          );
          ctx.stroke();
        }
      }
      return c.toDataURL().split(",")[1];
    }, i);
    if (!ff.stdin.write(Buffer.from(frame, "base64")))
      await once(ff.stdin, "drain");
  }
  ff.stdin.end();
  if ((await once(ff, "close"))[0]) throw Error("Encodage");
});
