/**
 * Renders the project pictures: node tools/mockups/render.mjs [name ...]
 *
 * To change a picture, replace its 16:10 screenshot in tools/mockups/screens
 * and run this again. Needs Google Chrome; set CHROME_PATH if it is not found.
 * The sharp package comes with Next.js. Set DRAFT=1 for a quick, rough version.
 */
import { spawn } from "node:child_process";
import { createReadStream, existsSync, mkdtempSync } from "node:fs";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { extname, join, normalize, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = resolve(fileURLToPath(import.meta.url), "../../..");
const output = process.env.MOCKUP_OUT ?? join(root, "public/projects");
const draft = Boolean(process.env.DRAFT);
const quality = draft
  ? { width: 960, height: 600, passes: 24 }
  : { width: 1920, height: 1200, passes: 220 };

const screen = (file) => `/tools/mockups/screens/${file}`;
const mockups = {
  "nedzo-duo": {
    laptops: [
      { screen: screen("nedzo-integrations.webp"), brightness: 2.2, yaw: 16, x: -1.15, z: 0.5 },
      { screen: screen("nedzo-dashboard.webp"), brightness: 2.2, yaw: -26, x: 1.5, z: -1.5 },
    ],
    camera: { position: [-0.1, 2.8, 9.9], target: [0.1, 0.78, -0.2] },
  },
  "joojooz-duo": {
    laptops: [
      { screen: screen("joojooz-vendor-form.webp"), yaw: 30, x: -1.45, z: -1.5 },
      { screen: screen("joojooz-dashboard.webp"), yaw: -14, x: 1.05, z: 0.55 },
    ],
    camera: { position: [0.35, 2.8, 9.9], target: [0.12, 0.78, -0.2] },
  },
  myrep: { laptops: [{ screen: screen("myrep.webp"), yaw: -22, x: 0.1 }] },
  "grantrack-duo": {
    laptops: [
      { screen: screen("grantrack-dashboard.webp"), yaw: 30, x: -1.45, z: -1.5 },
      { screen: screen("grantrack-data.webp"), yaw: -14, x: 1.05, z: 0.55 },
    ],
    camera: { position: [0.35, 2.8, 9.9], target: [0.12, 0.78, -0.2] },
  },
};

const chromePath = [
  process.env.CHROME_PATH,
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome",
].find((path) => path && existsSync(path));
if (!chromePath) throw new Error("Google Chrome not found; set CHROME_PATH");

const types = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".webp": "image/webp", ".png": "image/png" };
const server = createServer((request, response) => {
  const path = normalize(join(root, decodeURIComponent(request.url.split("?")[0])));
  if (!path.startsWith(root) || !existsSync(path)) return response.writeHead(404).end();
  response.setHeader("content-type", types[extname(path)] ?? "application/octet-stream");
  createReadStream(path).pipe(response);
});
await new Promise((done) => server.listen(0, "127.0.0.1", done));

const page = `http://127.0.0.1:${server.address().port}/tools/mockups/index.html`;
const chrome = spawn(chromePath, ["--headless=new", "--remote-debugging-port=0", `--user-data-dir=${mkdtempSync(join(tmpdir(), "mockups-"))}`, "--no-first-run", page]);
const debugPort = await new Promise((done, fail) => {
  let log = "";
  chrome.stderr.on("data", (chunk) => {
    log += chunk;
    const match = /ws:\/\/127\.0\.0\.1:(\d+)/.exec(log);
    if (match) done(match[1]);
  });
  chrome.on("exit", () => fail(new Error(`Chrome closed early\n${log}`)));
});

try {
  const wait = (ms) => new Promise((done) => setTimeout(done, ms));
  let target;
  while (!target) {
    const tabs = await (await fetch(`http://127.0.0.1:${debugPort}/json`)).json();
    target = tabs.find((tab) => tab.url === page);
    if (!target) await wait(100);
  }
  const socket = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((done) => (socket.onopen = done));
  const pending = new Map();
  let id = 0;
  socket.onmessage = ({ data }) => {
    const message = JSON.parse(data);
    pending.get(message.id)?.(message.result);
    pending.delete(message.id);
  };
  const evaluate = async (expression) => {
    const { result, exceptionDetails } = await new Promise((done) => {
      pending.set(++id, done);
      socket.send(JSON.stringify({ id, method: "Runtime.evaluate", params: { expression, awaitPromise: true, returnByValue: true } }));
    });
    if (exceptionDetails) throw new Error(exceptionDetails.exception?.description ?? exceptionDetails.text);
    return result.value;
  };
  for (let i = 0; !(await evaluate("typeof renderMockup === 'function'")); i++) {
    if (i > 100) throw new Error("The scene did not load");
    await wait(100);
  }

  const names = process.argv.length > 2 ? process.argv.slice(2) : Object.keys(mockups);
  for (const name of names) {
    if (!mockups[name]) throw new Error(`Unknown mockup: ${name}`);
    const started = Date.now();
    const data = await evaluate(`renderMockup(${JSON.stringify({ ...mockups[name], ...quality })})`);
    const file = join(output, `${name}-laptop.webp`);
    const { size } = await sharp(Buffer.from(data.split(",")[1], "base64")).webp({ quality: 86 }).toFile(file);
    console.log(`${file}  ${Math.round(size / 1024)} KB  ${((Date.now() - started) / 1000).toFixed(1)} s`);
  }
} finally {
  chrome.removeAllListeners("exit");
  chrome.kill();
  server.closeAllConnections();
  server.close();
}
