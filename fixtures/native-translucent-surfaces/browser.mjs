import { chromium, webkit } from 'playwright-core';
import { build } from 'esbuild';
import { createServer } from 'node:http';
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';

const directory = dirname(fileURLToPath(import.meta.url)), engine = process.env.BROWSER_ENGINE ?? 'chromium';
assert(['chromium', 'webkit'].includes(engine));
writeFileSync(join(directory, 'entry.mjs'), 'import {createNativeSceneRenderer} from "@plasius/gpu-renderer";import {createNativeSceneRenderer as createLegacy} from "@plasius/gpu-renderer-legacy";import {qualifyNativeTranslucentSurfaces} from "./probe.mjs";globalThis.nativeBlendProbe=qualifyNativeTranslucentSurfaces({createNativeSceneRenderer,createLegacy},document.querySelector("canvas"));globalThis.nativeBlendProbe.catch(()=>{});');
const bundle = await build({ entryPoints: [join(directory, 'entry.mjs')], bundle: true, splitting: true, format: 'esm', platform: 'browser', target: 'es2022', outdir: join(directory, 'bundle'), metafile: true });
const routes = new Map(Object.keys(bundle.metafile.outputs).map(path => ['/' + relative(join(directory, 'bundle'), path).replaceAll('\\', '/'), readFileSync(path)]));
const requests = [], external = [];
const server = createServer((request, response) => {
  requests.push(request.url);response.setHeader('Content-Security-Policy', "default-src 'none'; script-src 'self'; connect-src 'none'; base-uri 'none'; frame-ancestors 'none'");
  if (request.method !== 'GET') { response.writeHead(405).end();return; }
  if (request.url === '/') { response.setHeader('Content-Type', 'text/html');response.end('<!doctype html><title>Native translucent surface qualification</title><canvas width="320" height="240"></canvas><script type="module" src="/entry.js"></script>'); }
  else if (routes.has(request.url)) { response.setHeader('Content-Type', 'text/javascript');response.end(routes.get(request.url)); }
  else response.writeHead(404).end();
});
server.maxConnections = 8;server.requestTimeout = 5000;server.headersTimeout = 5000;
let browser;
try {
  await new Promise((resolve, reject) => { server.once('error', reject);server.listen(0, '127.0.0.1', resolve); });
  browser = await (engine === 'webkit' ? webkit : chromium).launch(engine === 'webkit' ? { headless: true } : { executablePath: process.env.CHROMIUM ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true, chromiumSandbox: true, ignoreDefaultArgs:['--enable-unsafe-swiftshader'] });
  const page = await browser.newPage({ viewport: { width: 640, height: 480 }, deviceScaleFactor: 1 });
  const origin = 'http://127.0.0.1:' + server.address().port;
  page.on('request', request => { if (!request.url().startsWith(origin + '/')) external.push(request.url()); });
  await page.goto(origin);await page.waitForFunction(() => Boolean(globalThis.nativeBlendProbe), {}, { timeout: 10000 });
  const result = await page.evaluate(() => globalThis.nativeBlendProbe);
  assert.equal(external.length, 0);assert(requests.every(path => path === '/' || path === '/favicon.ico' || routes.has(path)));
  for(const [name,data] of Object.entries(result.images??{}))writeFileSync(join(directory,name+'.png'),Buffer.from(data.split(',')[1],'base64'));
  delete result.images;
  console.log(JSON.stringify({ browser: engine, ...result, externalRequests: 0, bundledBytes: Object.values(bundle.metafile.outputs).reduce((sum, value) => sum + value.bytes, 0) }));
} finally { await browser?.close();server.closeAllConnections();await new Promise(resolve => server.close(resolve)); }
