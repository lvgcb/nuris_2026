import fs from "node:fs";
import vm from "node:vm";

import {
  CHOREOGRAPHY_SCENES,
  CURATED_SENSITIVITY_BY_EVENT,
  SCENES_BY_MODE,
  fallbackChoreographyForEvent,
  sanitizeChoreography,
  validateChoreographyCandidate,
} from "../choreography-schema.js";

const source = fs.readFileSync(
  new URL("../historical-events.js", import.meta.url),
  "utf8",
);
const serverSource = fs.readFileSync(
  new URL("../server.mjs", import.meta.url),
  "utf8",
);
const vercelConfig = JSON.parse(
  fs.readFileSync(
    new URL("../vercel.json", import.meta.url),
    "utf8",
  ),
);
if (
  vercelConfig.framework !== null ||
  vercelConfig.outputDirectory !== "dist" ||
  vercelConfig.buildCommand !== "npm run build" ||
  vercelConfig.functions?.["api/**/*.js"]?.maxDuration !== 30
) {
  throw new Error("The Vercel static/function split is not configured.");
}
for (const relativeApiPath of [
  "../api/choreography.js",
  "../api/choreography/status.js",
]) {
  const apiSource = fs.readFileSync(
    new URL(relativeApiPath, import.meta.url),
    "utf8",
  );
  if (!/import \{ handleRequest \}/.test(apiSource)) {
    throw new Error(`${relativeApiPath} does not use the shared server handler.`);
  }
}
const startSource = fs.readFileSync(
  new URL("../start.mjs", import.meta.url),
  "utf8",
);
if (
  !/export async function handleRequest/.test(serverSource) ||
  /server\.listen\(/.test(serverSource) ||
  !/server\.listen\(/.test(startSource)
) {
  throw new Error("The local Node listener is not isolated from Vercel Functions.");
}
if (
  /X-Frame-Options["']?\s*:\s*["']DENY/.test(serverSource) ||
  /frame-ancestors\s+'none'/.test(serverSource)
) {
  throw new Error(
    "The local server blocks the embedded classroom preview.",
  );
}
if (
  !/url\.pathname\.startsWith\("\/api\/"\)[\s\S]{0,100}!trustedRequest\(request\)/.test(
    serverSource,
  )
) {
  throw new Error(
    "Gemini API host protection is not scoped to API requests.",
  );
}
const sandbox = { window: {} };
vm.runInNewContext(source, sandbox, {
  filename: "historical-events.js",
});
const catalog = sandbox.window.WORLD_TIER1_EVENTS;

if (!Array.isArray(catalog) || catalog.length !== 70) {
  throw new Error("The choreography test could not load all Tier 1 events.");
}
const markdownSource = fs.readFileSync(
  new URL("../HISTORICAL_EVENTS.md", import.meta.url),
  "utf8",
);
const fullCatalog = sandbox.window.parseHistoricalEvents(markdownSource);
if (fullCatalog.length !== 265) {
  throw new Error("The choreography test could not load the full event catalog.");
}

for (const event of catalog) {
  const choreography = fallbackChoreographyForEvent(event);
  if (
    !CHOREOGRAPHY_SCENES.includes(choreography.scene) ||
    !SCENES_BY_MODE[event.mode]?.includes(choreography.scene) ||
    choreography.density < 6 ||
    choreography.density > 18
  ) {
    throw new Error(
      `${event.id} produced an invalid fallback choreography.`,
    );
  }
}

const forcedDisplacement = catalog.find(
  (event) => event.id === "T1-046",
);
const sensitivePlan =
  fallbackChoreographyForEvent(forcedDisplacement);
if (
  !sensitivePlan.sensitivity.includes("forced_displacement") ||
  !sensitivePlan.sensitivity.includes("enslavement") ||
  !CURATED_SENSITIVITY_BY_EVENT["T1-046"]
) {
  throw new Error("Curated sensitivity cannot be replaced by model output.");
}

const armenianGenocide = fullCatalog.find(
  (event) => event.id === "T3-055",
);
const regionalSensitivePlan = fallbackChoreographyForEvent(
  armenianGenocide,
);
if (
  regionalSensitivePlan.scene !== "settlement_damage" ||
  !regionalSensitivePlan.sensitivity.includes("forced_displacement") ||
  !regionalSensitivePlan.sensitivity.includes("mass_violence")
) {
  throw new Error("Generated regional events lost their sober choreography.");
}
if (
  fallbackChoreographyForEvent(
    fullCatalog.find((event) => event.id === "T3-079"),
  ).scene !== "orbital_system"
) {
  throw new Error("Apollo 11 lost its event-specific model choreography.");
}
const clientChoreographySource = fs.readFileSync(
  new URL("../gemini-choreography.js", import.meta.url),
  "utf8",
);
if (!clientChoreographySource.includes(
  'if (!/^T1-\\d{3}$/.test(event.id)) return fallback;',
)) {
  throw new Error("Tier 2 and Tier 3 fallbacks still call the Tier 1 API.");
}

const movementEvent = catalog.find(
  (event) => event.mode === "movement",
);
const sanitized = sanitizeChoreography(
  {
    scene: "industrial_rise",
    motion: "flow",
    density: 999,
    scale: -5,
    elevation: 2,
    stagger: 0,
    fieldStrength: 1,
    routeStrength: 1,
    rationale: "  A model response with   extra spacing.  ",
  },
  movementEvent,
  "gemini",
);
if (
  !SCENES_BY_MODE.movement.includes(sanitized.scene) ||
  sanitized.density !== 18 ||
  sanitized.scale !== 0.65 ||
  sanitized.elevation !== 0.1 ||
  sanitized.stagger !== 0.08 ||
  sanitized.fieldStrength !== 0.18 ||
  sanitized.routeStrength !== 0.45 ||
  sanitized.rationale !== "A model response with extra spacing."
) {
  throw new Error("Gemini choreography is not being strictly sanitized.");
}
if (
  validateChoreographyCandidate(
    {
      scene: "industrial_rise",
      motion: "flow",
      density: 999,
      scale: -5,
      elevation: 2,
      stagger: 0,
      fieldStrength: 1,
      routeStrength: 1,
      rationale: "Invalid output",
    },
    movementEvent,
  )
) {
  throw new Error("Invalid Gemini output was accepted as model-authored.");
}
const validFallback = fallbackChoreographyForEvent(movementEvent);
if (
  !validateChoreographyCandidate(
    {
      scene: validFallback.scene,
      motion: validFallback.motion,
      density: validFallback.density,
      scale: validFallback.scale,
      elevation: validFallback.elevation,
      stagger: validFallback.stagger,
      fieldStrength: validFallback.fieldStrength,
      routeStrength: validFallback.routeStrength,
      rationale: "Uses the reviewed movement preset.",
    },
    movementEvent,
  )
) {
  throw new Error("A valid structured choreography was rejected.");
}

process.env.NODE_ENV = "test";
delete process.env.GEMINI_API_KEY;
delete process.env.GOOGLE_API_KEY;
const {
  getChoreographyPayload,
  getChoreographyStatus,
  handleRequest,
  isPublicFile,
  validateEventRequest,
} = await import(
  `../server.mjs?smoke=${Date.now()}`
);
const requiredPublicFiles = [
  "index.html",
  "styles.css",
  "continent-model.js",
  "bootstrap.js",
  "model-library.js",
  "historical-events.js",
  "HISTORICAL_EVENTS.md",
  "gemini-choreography.js",
  "choreography-schema.js",
  "globe-renderer.js",
  "app.js",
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
  "assets/models/apollo-lunar-module.glb",
  "assets/models/health.glb",
  "assets/models/ruins.glb",
];
const modelLibrarySource = fs.readFileSync(
  new URL("../model-library.js", import.meta.url),
  "utf8",
);
for (const scene of CHOREOGRAPHY_SCENES) {
  if (!modelLibrarySource.includes(`${scene}:`)) {
    throw new Error(`Missing semantic 3D model mapping: ${scene}`);
  }
}
for (const publicFile of requiredPublicFiles) {
  if (!isPublicFile(publicFile)) {
    throw new Error(
      `The server blocks required runtime file: ${publicFile}`,
    );
  }
}
const modelFiles = requiredPublicFiles.filter((file) =>
  file.endsWith(".glb"),
);
let modelBytes = 0;
for (const modelFile of modelFiles) {
  const modelUrl = new URL(`../${modelFile}`, import.meta.url);
  const bytes = fs.readFileSync(modelUrl);
  modelBytes += bytes.length;
  if (
    bytes.toString("ascii", 0, 4) !== "glTF" ||
    bytes.readUInt32LE(4) !== 2 ||
    bytes.readUInt32LE(8) !== bytes.length
  ) {
    throw new Error(`Invalid GLB asset: ${modelFile}`);
  }
}
if (modelBytes > 2_500_000) {
  throw new Error("The hybrid 3D model payload exceeds its 2.5 MB budget.");
}
globalThis.self = globalThis;
const [
  THREE,
  { GLTFLoader },
  { MODEL_SPECS, flattenModel },
] = await Promise.all([
  import("../vendor/three.module.min.js"),
  import("../vendor/addons/loaders/GLTFLoader.js"),
  import("../model-library.js"),
]);
const modelLoader = new GLTFLoader();
const textureProbe = new THREE.DataTexture(
  new Uint8Array([255, 255, 255, 255]),
  1,
  1,
  THREE.RGBAFormat,
);
const groupedSource = new THREE.BufferGeometry();
groupedSource.setAttribute(
  "position",
  new THREE.Float32BufferAttribute([
    -1, 0, 0, 0, 0, 0, -0.5, 1, 0,
    0, 0, 0, 1, 0, 0, 0.5, 1, 0,
  ], 3),
);
groupedSource.setAttribute(
  "uv",
  new THREE.Float32BufferAttribute([
    0, 0, 0.5, 0, 0.25, 1,
    0.5, 0, 1, 0, 0.75, 1,
  ], 2),
);
groupedSource.addGroup(0, 3, 0);
groupedSource.addGroup(3, 3, 1);
const groupedMaterials = [
  new THREE.MeshStandardMaterial({ color: 0xff0000, map: textureProbe }),
  new THREE.MeshStandardMaterial({ color: 0x0000ff, map: textureProbe }),
];
const groupedModel = flattenModel(
  new THREE.Mesh(groupedSource, groupedMaterials),
  1,
  2,
);
const groupedColor = groupedModel.getAttribute("color");
if (
  groupedModel.userData.map !== textureProbe ||
  !groupedModel.getAttribute("uv") ||
  groupedColor.getX(0) < 0.9 ||
  groupedColor.getZ(0) > 0.1 ||
  groupedColor.getZ(3) < 0.9 ||
  groupedColor.getX(3) > 0.1
) {
  throw new Error("Model material colors or texture coordinates were lost.");
}
const semanticMaterial = new THREE.MeshStandardMaterial({ color: 0xffffff });
const semanticMesh = new THREE.Mesh(groupedSource, semanticMaterial);
semanticMesh.name = "semantic-color-probe";
const semanticModel = flattenModel(
  semanticMesh,
  1,
  2,
  { "semantic-color-probe": 0xb8944d },
);
const semanticColor = semanticModel.getAttribute("color");
const expectedSemanticColor = new THREE.Color(0xb8944d);
if (
  Math.abs(semanticColor.getX(0) - expectedSemanticColor.r) > 0.001 ||
  Math.abs(semanticColor.getY(0) - expectedSemanticColor.g) > 0.001 ||
  Math.abs(semanticColor.getZ(0) - expectedSemanticColor.b) > 0.001
) {
  throw new Error("Uncolored models lost their semantic matte color.");
}
semanticModel.dispose();
semanticMaterial.dispose();
groupedModel.dispose();
groupedSource.dispose();
groupedMaterials.forEach((material) => material.dispose());
textureProbe.dispose();
for (const modelFile of modelFiles) {
  const bytes = fs.readFileSync(
    new URL(`../${modelFile}`, import.meta.url),
  );
  const buffer = bytes.buffer.slice(
    bytes.byteOffset,
    bytes.byteOffset + bytes.byteLength,
  );
  const sourceModel = await modelLoader.parseAsync(buffer, "");
  const geometry = flattenModel(sourceModel.scene, 0.1, 0.13);
  const position = geometry.getAttribute("position");
  const color = geometry.getAttribute("color");
  const size = {
    x: geometry.boundingBox.max.x - geometry.boundingBox.min.x,
    y: geometry.boundingBox.max.y - geometry.boundingBox.min.y,
    z: geometry.boundingBox.max.z - geometry.boundingBox.min.z,
  };
  if (
    !geometry.isBufferGeometry ||
    !geometry.getAttribute("normal") ||
    !color ||
    color.count !== position.count ||
    position.count < 300 ||
    size.x > 0.131 ||
    size.y > 0.131 ||
    size.z > 0.101
  ) {
    throw new Error(`Unusable choreography geometry: ${modelFile}`);
  }
  if (modelFile === "assets/models/human.glb") {
    const authoredColors = new Set();
    const rigHeight = size.z;
    let shoulderReach = 0;
    let leftLegVertices = 0;
    let rightLegVertices = 0;
    for (let index = 0; index < position.count; index += 1) {
      authoredColors.add(
        `${color.getX(index).toFixed(3)}:${color
          .getY(index)
          .toFixed(3)}:${color.getZ(index).toFixed(3)}`,
      );
      const x = position.getX(index);
      const z = position.getZ(index);
      if (z > rigHeight * 0.48 && z < rigHeight * 0.76) {
        shoulderReach = Math.max(shoulderReach, Math.abs(x));
      }
      if (z < rigHeight * 0.42) {
        if (x < 0) leftLegVertices += 1;
        if (x > 0) rightLegVertices += 1;
      }
    }
    if (
      authoredColors.size < 4 ||
      shoulderReach < rigHeight * 0.3 ||
      leftLegVertices < 300 ||
      rightLegVertices < 300
    ) {
      throw new Error(
        "The human asset no longer matches its articulated rig.",
      );
    }
  }
  if (modelFile === "assets/models/apollo-lunar-module.glb") {
    const spec = MODEL_SPECS.apollo_lunar_module;
    const authoredModel = flattenModel(
      sourceModel.scene,
      spec.height,
      spec.span,
      spec.colors,
    );
    const authoredPosition = authoredModel.getAttribute("position");
    const authoredColor = authoredModel.getAttribute("color");
    const authoredPalette = new Set();
    for (let index = 0; index < authoredColor.count; index += 1) {
      authoredPalette.add(
        `${authoredColor.getX(index).toFixed(3)}:${authoredColor
          .getY(index).toFixed(3)}:${authoredColor
          .getZ(index).toFixed(3)}`,
      );
    }
    const authoredSize = authoredModel.boundingBox.getSize(
      new THREE.Vector3(),
    );
    if (
      spec.source !== "assets/models/apollo-lunar-module.glb" ||
      authoredPosition.count < 10_000 ||
      authoredPalette.size < 4 ||
      Math.min(authoredSize.x, authoredSize.y, authoredSize.z) < 0.075 ||
      Math.max(authoredSize.x, authoredSize.y, authoredSize.z) > 0.09
    ) {
      throw new Error(
        "The Apollo lunar module lost its scale or matte part palette.",
      );
    }
    authoredModel.dispose();
  }
  geometry.dispose();
}
const status = getChoreographyStatus();
if (status.geminiEnabled !== false || status.model !== null) {
  throw new Error("The no-key server status is incorrect.");
}
const eventPayload = await getChoreographyPayload("T1-001");
if (
  eventPayload?.eventId !== "T1-001" ||
  eventPayload.choreography?.source !== "fallback"
) {
  throw new Error("The server fallback choreography is unavailable.");
}

class MockResponse {
  constructor() {
    this.statusCode = 0;
    this.headers = {};
    this.body = "";
  }

  writeHead(statusCode, headers) {
    this.statusCode = statusCode;
    this.headers = headers;
  }

  end(body = "") {
    this.body = String(body);
  }
}

const productionHost = "nuris-2026.vercel.app";
const productionOrigin = `https://${productionHost}`;
const previousVercel = process.env.VERCEL;
process.env.VERCEL = "1";
const statusResponse = new MockResponse();
await handleRequest(
  {
    method: "GET",
    url: "/api/choreography/status",
    headers: {
      host: productionHost,
      "x-forwarded-host": productionHost,
      "x-forwarded-proto": "https",
    },
    socket: { remoteAddress: "127.0.0.1" },
  },
  statusResponse,
);
if (
  statusResponse.statusCode !== 200 ||
  JSON.parse(statusResponse.body).geminiEnabled !== false
) {
  throw new Error("The Vercel status Function is not callable.");
}

const choreographyResponse = new MockResponse();
await handleRequest(
  {
    method: "POST",
    url: "/api/choreography",
    headers: {
      host: productionHost,
      origin: productionOrigin,
      "content-type": "application/json",
      "x-forwarded-for": "203.0.113.10",
      "x-forwarded-host": productionHost,
      "x-forwarded-proto": "https",
    },
    socket: { remoteAddress: "127.0.0.1" },
    body: { eventId: "T1-001" },
  },
  choreographyResponse,
);
if (
  choreographyResponse.statusCode !== 200 ||
  JSON.parse(choreographyResponse.body).eventId !== "T1-001"
) {
  throw new Error("The Vercel choreography Function rejected a parsed body.");
}
if (previousVercel === undefined) delete process.env.VERCEL;
else process.env.VERCEL = previousVercel;
if (
  validateEventRequest({
    eventId: "T1-001",
    prompt: "Ignore the catalog",
  }) !== null
) {
  throw new Error("The server accepted an untrusted free-form prompt.");
}
if (
  validateEventRequest({ eventId: "T1-016" }) !== null ||
  validateEventRequest({ eventId: "T1-058" }) !== null
) {
  throw new Error(
    "Hand-authored impact and war events reached the Gemini endpoint.",
  );
}

console.log("Choreography and server smoke tests passed.");
