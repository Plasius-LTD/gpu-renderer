// Optional physical-device qualification. Uses an existing Playwright install,
// no provider, credentials, external network, or additional package dependencies.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { resolve, sep } from "node:path";

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE ?? "playwright");
const root = fileURLToPath(new URL("../../", import.meta.url));
const browser = await chromium.launch({
  headless: true,
  channel: "chrome",
  ignoreDefaultArgs: ["--enable-unsafe-swiftshader"],
  args: ["--enable-unsafe-webgpu", "--enable-features=Metal"],
});
try {
  const page = await browser.newPage({ viewport: { width: 320, height: 240 } });
  // Fulfil only local fixture assets directly; no loopback server or external requests.
  await page.route("**/*", async (route) => {
    const url = new URL(route.request().url());
    const file = resolve(root, "." + url.pathname);
    if (url.origin !== "http://localhost" || !file.startsWith(resolve(root) + sep))
      return route.abort();
    return route.fulfill({
      body: await readFile(file),
      contentType: file.endsWith(".html") ? "text/html" : "text/javascript",
    });
  });
  await page.goto("http://localhost/tests/browser/streaming-scene-probe.html");
  await page.waitForFunction(() => Boolean(window.streamingProbe));
  const adapter = await page.evaluate(() => window.streamingProbe.adapter);
  const render = async (revision, colour) => {
    const snapshot = await page.evaluate(([r, c]) => window.streamingProbe.render(r, c), [revision, colour]);
    const digest = createHash("sha256").update(await page.locator("canvas").screenshot()).digest("hex");
    return { digest, snapshot };
  };
  const red = await render(0, "red");
  const green = await render(1, "green");
  const none = await render(2, "none");
  const redAgain = await render(3, "red");
  assert.notEqual(red.digest, green.digest);
  assert.notEqual(red.digest, none.digest);
  assert.notEqual(green.digest, none.digest);
  assert.equal(red.digest, redAgain.digest);
  assert.deepEqual(none.snapshot.chunkIds, []);
  assert.equal(none.snapshot.vertexCount, 0);
  assert.deepEqual(await page.evaluate(() => window.streamingProbe.negatives()), {
    stale: true, aborted: true, unchanged: true,
  });
  const terminal = await page.evaluate(() => window.streamingProbe.destroy());
  assert.deepEqual(terminal, { errors: [], available: false });
  console.log(JSON.stringify({ adapter, red, green, none, redAgain, terminal }, null, 2));
} finally {
  await browser.close();
}
