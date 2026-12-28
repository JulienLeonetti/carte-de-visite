import { chromium, webkit } from "playwright-core";
import { createServer, preview } from "vite";
export async function run(production, action, args = []) {
  const server = await (production ? preview : createServer)({
    base: "/",
    server: { host: "127.0.0.1" },
    preview: { host: "127.0.0.1" },
  });
  if (!production) await server.listen();
  let browser;
  try {
    browser =
      process.env.BROWSER === "webkit"
        ? await webkit.launch()
        : await chromium.launch({
            channel: process.env.BROWSER || "chrome",
            args: ["--enable-unsafe-swiftshader", ...args],
          });
    const page = await browser.newPage({
      viewport: { width: 412, height: 860 },
    });
    page.on("pageerror", console.error);
    page.on("console", (m) => {
      if (m.type() === "error") console.error(m.text());
    });
    await action(page, server.resolvedUrls.local[0]);
  } finally {
    await browser?.close();
    await server.close();
  }
}
