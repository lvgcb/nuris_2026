import { createHash } from "node:crypto";
import {
  mkdir,
  readFile,
  realpath,
  rename,
  stat,
  writeFile,
} from "node:fs/promises";
import { createServer } from "node:http";
import { dirname, extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

import {
  CHOREOGRAPHY_RESPONSE_SCHEMA,
  CHOREOGRAPHY_VERSION,
  CURATED_SENSITIVITY_BY_EVENT,
  SCENES_BY_MODE,
  fallbackChoreographyForEvent,
  sanitizeChoreography,
  validateChoreographyCandidate,
} from "./choreography-schema.js";

const ROOT = dirname(fileURLToPath(import.meta.url));
const HOST = process.env.HOST || "127.0.0.1";
const PORT = Number.parseInt(process.env.PORT || "4173", 10);
const PUBLIC_URL = process.env.PUBLIC_ORIGIN
  ? new URL(process.env.PUBLIC_ORIGIN)
  : null;
const PUBLIC_ORIGIN = PUBLIC_URL?.origin || null;
const API_KEY =
  process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || "";
const DEFAULT_MODEL = "gemini-3.5-flash";
const ALLOWED_MODELS = new Set([
  DEFAULT_MODEL,
  "gemini-3.1-flash-lite",
  "gemini-2.5-flash",
  "gemini-2.5-flash-lite",
]);
const requestedModel = process.env.GEMINI_MODEL || DEFAULT_MODEL;
const MODEL = ALLOWED_MODELS.has(requestedModel)
  ? requestedModel
  : DEFAULT_MODEL;
const PROMPT_VERSION = 1;
const MAX_BODY_BYTES = 1024;
const MAX_CONCURRENT_GEMINI = 3;
const MAX_GEMINI_QUEUE = 24;
const CACHE_PATH = join(
  ROOT,
  ".cache",
  `choreography-v${CHOREOGRAPHY_VERSION}.json`,
);
const rateWindows = new Map();
const inFlight = new Map();
const geminiQueue = [];
let activeGeminiCalls = 0;
let cacheWriteQueue = Promise.resolve();
const ROOT_REAL = await realpath(ROOT);
const PUBLIC_FILES = new Set([
  "index.html",
  "styles.css",
  "continent-model.js",
  "bootstrap.js",
  "model-library.js",
  "app.js",
  "historical-events.js",
  "HISTORICAL_EVENTS.md",
  "gemini-choreography.js",
  "choreography-schema.js",
  "globe-renderer.js",
  "vendor/three.module.min.js",
  "vendor/three.core.min.js",
  "vendor/addons/loaders/GLTFLoader.js",
  "vendor/addons/utils/BufferGeometryUtils.js",
  "vendor/addons/utils/SkeletonUtils.js",
  "assets/earth-day.jpg",
  "assets/earth-night.jpg",
  "assets/models/planet.glb",
  "assets/models/terrain.glb",
  "assets/models/wave.glb",
  "assets/models/iceberg.glb",
  "assets/models/cloud.glb",
  "assets/models/cell.glb",
  "assets/models/tree.glb",
  "assets/models/human.glb",
  "assets/models/tool.glb",
  "assets/models/cargo.glb",
  "assets/models/book.glb",
  "assets/models/settlement.glb",
  "assets/models/agriculture.glb",
  "assets/models/ship.glb",
  "assets/models/industry.glb",
  "assets/models/institution.glb",
  "assets/models/orbital.glb",
  "assets/models/health.glb",
  "assets/models/ruins.glb",
]);

const MIME_TYPES = Object.freeze({
  ".css": "text/css; charset=utf-8",
  ".glb": "model/gltf-binary",
  ".html": "text/html; charset=utf-8",
  ".jpg": "image/jpeg",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".md": "text/markdown; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
});

const SECURITY_HEADERS = Object.freeze({
  "Content-Security-Policy":
    "default-src 'self'; img-src 'self' data:; style-src 'self'; script-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'none'",
  "Referrer-Policy": "no-referrer",
  "X-Content-Type-Options": "nosniff",
});

async function loadCatalog() {
  const source = await readFile(
    join(ROOT, "historical-events.js"),
    "utf8",
  );
  const sandbox = { window: {} };
  vm.runInNewContext(source, sandbox, {
    filename: "historical-events.js",
    timeout: 1000,
  });
  return Object.freeze(
    [...(sandbox.window.WORLD_TIER1_EVENTS || [])],
  );
}

const catalog = await loadCatalog();
const eventsById = new Map(catalog.map((event) => [event.id, event]));

async function readCache() {
  try {
    const parsed = JSON.parse(await readFile(CACHE_PATH, "utf8"));
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

const diskCache = await readCache();

export function isPublicFile(relativePath) {
  return PUBLIC_FILES.has(relativePath);
}

function sendJson(response, status, payload, extraHeaders = {}) {
  response.writeHead(status, {
    ...SECURITY_HEADERS,
    "Cache-Control": "no-store",
    "Content-Type": "application/json; charset=utf-8",
    ...extraHeaders,
  });
  response.end(JSON.stringify(payload));
}

function expectedRequestOrigin(request) {
  const host = request.headers.host;
  if (!host) return null;
  if (PUBLIC_URL) {
    return host === PUBLIC_URL.host ? PUBLIC_ORIGIN : null;
  }
  try {
    const parsed = new URL(`http://${host}`);
    if (
      parsed.hostname !== "127.0.0.1" &&
      parsed.hostname !== "localhost" &&
      parsed.hostname !== "[::1]"
    ) {
      return null;
    }
    return parsed.origin;
  } catch {
    return null;
  }
}

function trustedRequest(request) {
  const expectedOrigin = expectedRequestOrigin(request);
  if (!expectedOrigin) return false;
  const origin = request.headers.origin;
  return !origin || origin === expectedOrigin;
}

function withinRateLimit(request) {
  const address = request.socket.remoteAddress || "local";
  const now = Date.now();
  const previous = rateWindows.get(address);
  if (!previous || now - previous.startedAt >= 60_000) {
    rateWindows.set(address, { count: 1, startedAt: now });
    return true;
  }
  previous.count += 1;
  return previous.count <= 30;
}

async function readJsonBody(request) {
  const chunks = [];
  let bytes = 0;
  for await (const chunk of request) {
    bytes += chunk.length;
    if (bytes > MAX_BODY_BYTES) {
      const error = new Error("Request body is too large.");
      error.statusCode = 413;
      throw error;
    }
    chunks.push(chunk);
  }
  try {
    return JSON.parse(Buffer.concat(chunks).toString("utf8") || "{}");
  } catch {
    const error = new Error("Request body must be valid JSON.");
    error.statusCode = 400;
    throw error;
  }
}

function eventProjection(event) {
  return {
    id: event.id,
    title: event.title,
    timeLabel: event.timeLabel,
    mode: event.mode,
    tone: event.tone,
    global: Boolean(event.global),
    flow: event.flow || null,
    siteCount: event.sites?.length || 0,
    routeCount: event.routes?.length || 0,
    sensitivity:
      CURATED_SENSITIVITY_BY_EVENT[event.id] || [],
  };
}

function cacheKeyFor(event) {
  return createHash("sha256")
    .update(
      JSON.stringify({
        choreographyVersion: CHOREOGRAPHY_VERSION,
        promptVersion: PROMPT_VERSION,
        model: MODEL,
        event: eventProjection(event),
      }),
    )
    .digest("hex");
}

async function persistCache() {
  const directory = dirname(CACHE_PATH);
  const temporary =
    `${CACHE_PATH}.${process.pid}.${Date.now()}.tmp`;
  await mkdir(directory, { recursive: true });
  await writeFile(
    temporary,
    `${JSON.stringify(diskCache, null, 2)}\n`,
    { mode: 0o600 },
  );
  await rename(temporary, CACHE_PATH);
}

function queueCachePersist() {
  cacheWriteQueue = cacheWriteQueue
    .catch(() => {})
    .then(() => persistCache());
  return cacheWriteQueue;
}

function makePrompt(event) {
  const projection = eventProjection(event);
  const allowedScenes =
    SCENES_BY_MODE[event.mode] || SCENES_BY_MODE.system;
  return [
    "You direct one restrained 3D scene for a school-level digital history museum.",
    "Choose only values allowed by the response schema.",
    `The scene must be compatible with mode "${event.mode}". Allowed scenes: ${allowedScenes.join(", ")}.`,
    "Use only the trusted catalog metadata below.",
    "Do not invent locations, borders, people, causal claims, weapons, casualty imagery, text, code, URLs, colors, shaders, or assets.",
    "Coordinates and routes are supplied separately by the application and cannot be changed.",
    "For war, enslavement, colonialism, forced displacement, or disease, remain sober and non-spectacular. Prefer aftermath, interruption, response, or subdued movement.",
    "The rationale is editorial metadata, not text shown to students. Keep it under 24 words.",
    JSON.stringify(projection),
  ].join("\n");
}

async function withGeminiSlot(task) {
  if (activeGeminiCalls >= MAX_CONCURRENT_GEMINI) {
    if (geminiQueue.length >= MAX_GEMINI_QUEUE) {
      throw new Error("Gemini request queue is full.");
    }
    await new Promise((resolve) => geminiQueue.push(resolve));
  }
  activeGeminiCalls += 1;
  try {
    return await task();
  } finally {
    activeGeminiCalls -= 1;
    geminiQueue.shift()?.();
  }
}

async function callGemini(event) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10_000);
  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": API_KEY,
        },
        body: JSON.stringify({
          contents: [
            {
              role: "user",
              parts: [{ text: makePrompt(event) }],
            },
          ],
          generationConfig: {
            temperature: 0.2,
            responseMimeType: "application/json",
            responseSchema: CHOREOGRAPHY_RESPONSE_SCHEMA,
          },
        }),
        signal: controller.signal,
      },
    );
    if (!response.ok) throw new Error("Gemini request failed.");
    const payload = await response.json();
    const text = payload?.candidates?.[0]?.content?.parts
      ?.map((part) => part.text || "")
      .join("")
      .trim();
    if (!text) throw new Error("Gemini returned no choreography.");
    const candidate = JSON.parse(text);
    if (!validateChoreographyCandidate(candidate, event)) {
      throw new Error("Gemini returned invalid choreography.");
    }
    return candidate;
  } finally {
    clearTimeout(timeout);
  }
}

async function choreographyFor(event) {
  const fallback = fallbackChoreographyForEvent(event);
  if (!API_KEY) return fallback;
  const cacheKey = cacheKeyFor(event);
  const cached = diskCache[cacheKey]?.candidate;
  if (validateChoreographyCandidate(cached, event)) {
    return sanitizeChoreography(cached, event, "gemini");
  }
  if (inFlight.has(cacheKey)) return inFlight.get(cacheKey);

  const request = withGeminiSlot(() => callGemini(event))
    .then(async (candidate) => {
      const choreography = sanitizeChoreography(
        candidate,
        event,
        "gemini",
      );
      diskCache[cacheKey] = {
        eventId: event.id,
        model: MODEL,
        promptVersion: PROMPT_VERSION,
        generatedAt: new Date().toISOString(),
        validation: "passed",
        review: "pending",
        candidate,
      };
      await queueCachePersist().catch(() => {});
      return choreography;
    })
    .catch(() => fallback)
    .finally(() => inFlight.delete(cacheKey));
  inFlight.set(cacheKey, request);
  return request;
}

export function getChoreographyStatus() {
  return Object.freeze({
    geminiEnabled: Boolean(API_KEY),
    model: API_KEY ? MODEL : null,
    choreographyVersion: CHOREOGRAPHY_VERSION,
  });
}

export function validateEventRequest(body) {
  if (
    !body ||
    typeof body !== "object" ||
    Array.isArray(body) ||
    Object.keys(body).length !== 1 ||
    !/^T1-\d{3}$/.test(String(body.eventId || ""))
  ) {
    return null;
  }
  const event = eventsById.get(body.eventId);
  return event && !event.kind ? event : null;
}

export async function getChoreographyPayload(eventId) {
  const event = eventsById.get(eventId);
  if (!event || event.kind) return null;
  return Object.freeze({
    eventId: event.id,
    geminiEnabled: Boolean(API_KEY),
    model: API_KEY ? MODEL : null,
    choreography: await choreographyFor(event),
  });
}

async function handleChoreography(request, response) {
  if (!trustedRequest(request)) {
    sendJson(response, 403, { error: "Origin is not allowed." });
    return;
  }
  if (!withinRateLimit(request)) {
    sendJson(
      response,
      429,
      { error: "Too many choreography requests." },
      { "Retry-After": "60" },
    );
    return;
  }
  if (
    String(request.headers["content-type"] || "")
      .split(";", 1)[0]
      .trim()
      .toLowerCase() !== "application/json"
  ) {
    sendJson(response, 415, { error: "JSON is required." });
    return;
  }

  let body;
  try {
    body = await readJsonBody(request);
  } catch (error) {
    sendJson(response, error.statusCode || 400, {
      error: error.message,
    });
    return;
  }

  const event = validateEventRequest(body);
  if (!event) {
    sendJson(response, 400, {
      error: "Provide one valid eventId.",
    });
    return;
  }

  const payload = await getChoreographyPayload(event.id);
  sendJson(response, 200, {
    ...payload,
    generated: payload.choreography.source === "gemini",
    retryable:
      Boolean(API_KEY) &&
      payload.choreography.source !== "gemini",
  });
}

async function serveStatic(request, response, url) {
  let decoded;
  try {
    decoded = decodeURIComponent(url.pathname);
  } catch {
    sendJson(response, 404, { error: "Not found." });
    return;
  }
  const relative = decoded === "/" ? "index.html" : decoded.slice(1);
  if (
    !isPublicFile(relative) ||
    relative.startsWith(".") ||
    relative.includes("/.") ||
    relative === "server.mjs" ||
    relative.includes("\0")
  ) {
    sendJson(response, 404, { error: "Not found." });
    return;
  }
  const resolved = normalize(join(ROOT, relative));
  if (!resolved.startsWith(`${ROOT}/`)) {
    sendJson(response, 404, { error: "Not found." });
    return;
  }
  const contentType = MIME_TYPES[extname(resolved).toLowerCase()];
  if (!contentType) {
    sendJson(response, 404, { error: "Not found." });
    return;
  }
  try {
    const realPath = await realpath(resolved);
    if (
      realPath !== ROOT_REAL &&
      !realPath.startsWith(`${ROOT_REAL}/`)
    ) {
      throw new Error("File is outside the public root.");
    }
    const info = await stat(realPath);
    if (!info.isFile()) throw new Error("Not a file.");
    const content = await readFile(realPath);
    response.writeHead(200, {
      ...SECURITY_HEADERS,
      "Cache-Control": "no-cache",
      "Content-Type": contentType,
    });
    if (request.method === "HEAD") response.end();
    else response.end(content);
  } catch {
    sendJson(response, 404, { error: "Not found." });
  }
}

export const server = createServer(async (request, response) => {
  try {
    const url = new URL(
      request.url || "/",
      `http://${request.headers.host || `${HOST}:${PORT}`}`,
    );
    if (
      url.pathname.startsWith("/api/") &&
      !trustedRequest(request)
    ) {
      sendJson(response, 421, {
        error: "Request host is not allowed.",
      });
      return;
    }
    if (
      request.method === "GET" &&
      url.pathname === "/api/choreography/status"
    ) {
      sendJson(response, 200, getChoreographyStatus());
      return;
    }
    if (
      request.method === "POST" &&
      url.pathname === "/api/choreography"
    ) {
      await handleChoreography(request, response);
      return;
    }
    if (
      (request.method === "GET" || request.method === "HEAD") &&
      !url.pathname.startsWith("/api/")
    ) {
      await serveStatic(request, response, url);
      return;
    }
    sendJson(response, 404, { error: "Not found." });
  } catch {
    sendJson(response, 500, { error: "Request failed." });
  }
});

if (process.env.NODE_ENV !== "test") {
  server.listen(PORT, HOST, () => {
    const address = server.address();
    const port =
      address && typeof address === "object" ? address.port : PORT;
    console.log(`World View Model: http://${HOST}:${port}`);
    console.log(
      API_KEY
        ? `Gemini choreography: ${MODEL}`
        : "Gemini choreography: deterministic fallback (set GEMINI_API_KEY to enable)",
    );
  });
}
