import fs from "node:fs";
import vm from "node:vm";

class MockElement {
  constructor() {
    this.value = "0";
    this.textContent = "";
    this.attributes = new Map();
    this.listeners = new Map();
    this.style = { setProperty() {} };
    this.classList = { toggle() {} };
    this.dataset = {};
    this.tagName = "BUTTON";
  }

  addEventListener(type, listener) {
    this.listeners.set(type, listener);
  }

  setAttribute(name, value) {
    this.attributes.set(name, value);
  }

  getBoundingClientRect() {
    return { width: 1280, height: 800 };
  }

  getContext(type) {
    if (type === "webgl" || type === "experimental-webgl") return null;
    if (type !== "2d") return null;
    const gradient = { addColorStop() {} };
    return new Proxy(
      {
        createRadialGradient: () => gradient,
        createLinearGradient: () => gradient,
        measureText: () => ({ width: 0 }),
      },
      {
        get(target, property) {
          if (property in target) return target[property];
          return () => {};
        },
        set(target, property, value) {
          target[property] = value;
          return true;
        },
      },
    );
  }

  setPointerCapture() {}

  hasPointerCapture() {
    return false;
  }

  releasePointerCapture() {}
}

const elements = new Map(
  [
    "#world-canvas",
    "#play-button",
    "#speed-button",
    "#time-scrubber",
    "#time-value",
    "#era-value",
    "#history-status",
  ].map((selector) => [selector, new MockElement()]),
);

elements.get("#world-canvas").tagName = "CANVAS";
elements.get("#time-scrubber").tagName = "INPUT";
elements.get("#time-scrubber").max = "10000";

let frameCallback;
const windowListeners = new Map();
const mediaQuery = {
  matches: false,
  addEventListener() {},
};

const sandbox = {
  console,
  document: {
    activeElement: null,
    createElement() {
      return new MockElement();
    },
    querySelector(selector) {
      return elements.get(selector);
    },
  },
  window: {
    devicePixelRatio: 2,
    matchMedia: () => mediaQuery,
    addEventListener(type, listener) {
      windowListeners.set(type, listener);
    },
  },
  performance: {
    now: () => 0,
  },
  requestAnimationFrame(callback) {
    frameCallback = callback;
  },
  Math,
};

const rendererSource = fs.readFileSync(
  new URL("../globe-renderer.js", import.meta.url),
  "utf8",
);
if (
  !/new THREE\.WebGLRenderer/.test(rendererSource) ||
  !/new THREE\.SphereGeometry\(1, 160, 112\)/.test(rendererSource)
) {
  throw new Error("The primary globe is not using the Three.js sphere renderer.");
}
if (
  !/ATMOSPHERE_FRAGMENT_SHADER/.test(rendererSource) ||
  !/THREE\.AdditiveBlending/.test(rendererSource)
) {
  throw new Error("The Three.js globe is missing its atmospheric shell.");
}
if (/uCloudTexture|earth-clouds\.jpg/.test(rendererSource)) {
  throw new Error("The WebGL renderer still contains the removed cloud layer.");
}
if (!/uniform float uStarOffset/.test(rendererSource)) {
  throw new Error("The WebGL renderer is missing the star-field drift uniform.");
}
if (!/uniform sampler2D uContinentAtlas/.test(rendererSource)) {
  throw new Error("The WebGL renderer is missing the continent formation atlas.");
}
if (!/uniform vec4 uEventState/.test(rendererSource)) {
  throw new Error("The WebGL renderer is missing the historical-event state.");
}
if (
  !/uniform float uEventKind/.test(rendererSource) ||
  !/uniform vec4 uWarTheatersA/.test(rendererSource) ||
  !/createWarMissileCurve/.test(rendererSource) ||
  !/warMissileGroup/.test(rendererSource) ||
  !/scorchedLand/.test(rendererSource)
) {
  throw new Error("The WebGL renderer is missing the war-event treatment.");
}
if (
  !/createGenericEventOverlay/.test(rendererSource) ||
  !/updateGenericEvent/.test(rendererSource) ||
  !/GENERIC_EVENT_MARKER_LIMIT = 8/.test(rendererSource) ||
  !/GENERIC_EVENT_ROUTE_LIMIT = 6/.test(rendererSource)
) {
  throw new Error("The WebGL renderer is missing the reusable Tier 1 overlay.");
}
const modeMethodNames = [
  "Planetary",
  "Emergence",
  "Network",
  "Movement",
  "Crisis",
  "System",
];
for (const modeName of modeMethodNames) {
  if (!new RegExp(`update${modeName}Event`).test(rendererSource)) {
    throw new Error(`The WebGL renderer is missing its ${modeName} motion.`);
  }
}
if (
  !/reverseLine/.test(rendererSource) ||
  !/reverseRibbon/.test(rendererSource) ||
  !/GENERIC_EVENT_TUBE_SIDES = 6/.test(rendererSource) ||
  !/showGenericRouteTube/.test(rendererSource) ||
  !/new THREE\.MeshPhongMaterial/.test(rendererSource) ||
  !/new THREE\.TorusGeometry/.test(rendererSource) ||
  !/new THREE\.CylinderGeometry/.test(rendererSource) ||
  !/new THREE\.BoxGeometry/.test(rendererSource) ||
  !/new THREE\.OctahedronGeometry/.test(rendererSource) ||
  !/configureGenericRouteBrace/.test(rendererSource)
) {
  throw new Error("The WebGL event types lost their volumetric grammar.");
}
const bootstrapSource = fs.readFileSync(
  new URL("../bootstrap.js", import.meta.url),
  "utf8",
);
if (
  !/vendor\/three\.module\.min\.js/.test(bootstrapSource) ||
  !/await import\("\.\/historical-events\.js\?v=[^"]+"\)/.test(bootstrapSource) ||
  !/await import\("\.\/gemini-choreography\.js\?v=[^"]+"\)/.test(bootstrapSource) ||
  !/await import\("\.\/globe-renderer\.js\?v=[^"]+"\)/.test(bootstrapSource)
) {
  throw new Error("The application is not bootstrapping the vendored Three.js renderer.");
}
const appSource = fs.readFileSync(
  new URL("../app.js", import.meta.url),
  "utf8",
);
if (
  !/getEventChoreography/.test(appSource) ||
  !/primeEventChoreography/.test(appSource) ||
  !/world:choreography-ready/.test(appSource) ||
  !/choreography,/.test(appSource)
) {
  throw new Error("The app does not pass validated choreography into the globe frame.");
}
if (
  !fs.existsSync(new URL("../vendor/three.module.min.js", import.meta.url)) ||
  !fs.existsSync(new URL("../vendor/three.core.min.js", import.meta.url)) ||
  !fs.existsSync(new URL("../vendor/THREE-LICENSE.txt", import.meta.url))
) {
  throw new Error("The pinned Three.js modules or their license are missing.");
}
const continentSource = fs.readFileSync(
  new URL("../continent-model.js", import.meta.url),
  "utf8",
);
vm.runInNewContext(continentSource, sandbox, { filename: "continent-model.js" });
if (typeof sandbox.window.getHistoricalContinentPoint !== "function") {
  throw new Error("Historical events cannot follow reconstructed continents.");
}

const catalogSource = fs.readFileSync(
  new URL("../historical-events.js", import.meta.url),
  "utf8",
);
vm.runInNewContext(catalogSource, sandbox, {
  filename: "historical-events.js",
});
const catalog = sandbox.window.WORLD_TIER1_EVENTS;
if (!Array.isArray(catalog) || catalog.length !== 70) {
  throw new Error("The runtime catalog does not contain all 70 Tier 1 events.");
}
const catalogIds = catalog.map((event) => event.id);
if (new Set(catalogIds).size !== 70) {
  throw new Error("The runtime Tier 1 catalog contains duplicate IDs.");
}
const catalogModes = new Set(catalog.map((event) => event.mode));
const expectedModes = new Set([
  "planetary",
  "emergence",
  "network",
  "movement",
  "crisis",
  "system",
]);
if (
  catalogModes.size !== expectedModes.size ||
  [...expectedModes].some((mode) => !catalogModes.has(mode))
) {
  throw new Error("The runtime catalog does not cover all six event modes.");
}
if (
  catalog.find((event) => event.id === "T1-012")?.flow !== "converge" ||
  catalog.find((event) => event.id === "T1-014")?.flow !== "diverge"
) {
  throw new Error("The two Pangaea movements lost their distinct directions.");
}
const markdownSource = fs.readFileSync(
  new URL("../HISTORICAL_EVENTS.md", import.meta.url),
  "utf8",
);
const markdownRows = [
  ...markdownSource.matchAll(
    /^\|\s*(T1-\d{3})\s*\|\s*([^|]+?)\s*\|\s*\*\*([^*]+)\*\*/gm,
  ),
].map((match) => ({
  id: match[1],
  timeLabel: match[2].trim(),
  title: match[3].trim().replace(/\.$/, ""),
}));
const markdownIds = markdownRows.map((row) => row.id);
if (
  markdownIds.length !== 70 ||
  markdownIds.some((id) => !catalogIds.includes(id))
) {
  throw new Error("The runtime catalog does not match HISTORICAL_EVENTS.md.");
}
for (const event of catalog) {
  const sourceRow = markdownRows.find((row) => row.id === event.id);
  const catalogTitle = (
    event.accessibleTitle ||
    event.title
  ).replace(/\.$/, "");
  if (
    !Number.isFinite(event.spotlightYearsAgo) ||
    !event.timeLabel ||
    !event.title
  ) {
    throw new Error(`${event.id} is missing timeline metadata.`);
  }
  if (
    event.timeLabel !== sourceRow?.timeLabel ||
    catalogTitle !== sourceRow?.title
  ) {
    throw new Error(`${event.id} does not preserve its source label.`);
  }
  if ((event.sites?.length || 0) > 8 || (event.routes?.length || 0) > 6) {
    throw new Error(`${event.id} exceeds the reusable overlay pool.`);
  }
  for (const [longitude, latitude] of event.sites || []) {
    if (
      longitude < -180 ||
      longitude > 180 ||
      latitude < -90 ||
      latitude > 90
    ) {
      throw new Error(`${event.id} contains an invalid [longitude, latitude] site.`);
    }
  }
  for (const route of event.routes || []) {
    if (
      route.length !== 4 ||
      route[0] < -180 ||
      route[0] > 180 ||
      route[2] < -180 ||
      route[2] > 180 ||
      route[1] < -90 ||
      route[1] > 90 ||
      route[3] < -90 ||
      route[3] > 90
    ) {
      throw new Error(`${event.id} contains an invalid route.`);
    }
  }
}
vm.runInNewContext(rendererSource, sandbox, { filename: "globe-renderer.js" });

const source = fs.readFileSync(new URL("../app.js", import.meta.url), "utf8");
if (!/STAR_DRIFT_SPEED = 3/.test(source)) {
  throw new Error("The slow rightward star drift is not configured.");
}
if (
  !/MIN_ZOOM = 0\.72/.test(source) ||
  !/MAX_ZOOM = 2\.4/.test(source) ||
  !/KEYBOARD_ZOOM_STEP = 1\.18/.test(source)
) {
  throw new Error("The bounded multi-input globe zoom is not configured.");
}
if (
  !/HISTORY_DURATION_SECONDS = 300/.test(source) ||
  !/EVENT_TARGET_SECONDS = 3\.2/.test(source) ||
  !/smootherstep\(0\.3, 1, Math\.abs\(relative\)\)/.test(source) ||
  !/getPlaybackPace/.test(source) ||
  !/drawGenericEvent/.test(source)
) {
  throw new Error("The slower, event-aware Tier 1 recap is not configured.");
}
if (
  !/deriveRepresentativeEventFocus/.test(source) ||
  !/visibleCount \* 10/.test(source)
) {
  throw new Error("Event framing no longer keeps documented cues visible.");
}
for (const modeName of modeMethodNames) {
  if (!new RegExp(`draw${modeName}Event`).test(source)) {
    throw new Error(`The Canvas fallback is missing its ${modeName} motion.`);
  }
}
vm.runInNewContext(source, sandbox, { filename: "app.js" });

if (typeof frameCallback !== "function") {
  throw new Error("The animation loop did not start.");
}

for (const timestamp of [16, 32, 48, 64]) {
  const currentFrame = frameCallback;
  currentFrame(timestamp);
}

const canvas = elements.get("#world-canvas");
if (canvas.dataset.renderer !== "fallback") {
  throw new Error("The renderer did not select the 2D fallback without WebGL.");
}
canvas.listeners.get("pointerdown")({ clientX: 400, clientY: 300, pointerId: 1 });
canvas.listeners.get("pointermove")({ clientX: 440, clientY: 260, pointerId: 1 });
canvas.listeners.get("pointerup")({ pointerId: 1 });
frameCallback(80);

let wheelPrevented = false;
canvas.listeners.get("wheel")({
  deltaY: -120,
  deltaMode: 0,
  preventDefault() {
    wheelPrevented = true;
  },
});
if (!wheelPrevented) {
  throw new Error("Wheel zoom did not prevent the page gesture.");
}
frameCallback(88);

canvas.listeners.get("pointerdown")({
  clientX: 300,
  clientY: 300,
  pointerId: 2,
});
canvas.listeners.get("pointerdown")({
  clientX: 400,
  clientY: 300,
  pointerId: 3,
});
canvas.listeners.get("pointermove")({
  clientX: 440,
  clientY: 300,
  pointerId: 3,
});
canvas.listeners.get("pointerup")({ pointerId: 3 });
canvas.listeners.get("pointerup")({ pointerId: 2 });
frameCallback(96);

const keydown = windowListeners.get("keydown");
sandbox.document.activeElement = canvas;
let zoomKeyPrevented = false;
keydown({
  code: "Equal",
  key: "+",
  preventDefault() {
    zoomKeyPrevented = true;
  },
});
if (
  !zoomKeyPrevented ||
  !elements.get("#history-status").textContent.includes("Globe zoom:")
) {
  throw new Error("Keyboard zoom did not expose accessible feedback.");
}
sandbox.document.activeElement = null;

if (!elements.get("#time-value").textContent) {
  throw new Error("The time readout was not populated.");
}

if (!elements.get("#era-value").textContent) {
  throw new Error("The era readout was not populated.");
}

const playButton = elements.get("#play-button");
if (playButton.attributes.get("aria-pressed") !== "true") {
  throw new Error("The playback button did not initialize in the playing state.");
}
playButton.listeners.get("click")();
if (
  playButton.attributes.get("aria-pressed") !== "false" ||
  playButton.attributes.get("aria-label") !== "Play history"
) {
  throw new Error("The playback button did not expose its paused state.");
}

const speedButton = elements.get("#speed-button");
speedButton.listeners.get("click")();
if (
  speedButton.textContent !== "2×" ||
  speedButton.attributes.get("aria-label") !== "Playback speed: 2×"
) {
  throw new Error("The speed button did not advance to the next rate.");
}

const scrubber = elements.get("#time-scrubber");
const milestones = [
  [0, 4_540_000_000],
  [0.08, 4_200_000_000],
  [0.12, 4_100_000_000],
  [0.16, 4_000_000_000],
  [0.26, 3_500_000_000],
  [0.38, 2_400_000_000],
  [0.5, 600_000_000],
  [0.56, 300_000_000],
  [0.585, 252_000_000],
  [0.61, 230_000_000],
  [0.635, 200_000_000],
  [0.68, 50_000_000],
  [0.735, 5_000_000],
  [0.74, 2_800_000],
  [0.82, 12_000],
  [0.89, 3_000],
  [0.95, 226],
  [1, 0],
];
const progressForYearsAgo = (years) => {
  for (let index = 0; index < milestones.length - 1; index += 1) {
    const [startProgress, startYears] = milestones[index];
    const [endProgress, endYears] = milestones[index + 1];
    if (years <= startYears && years >= endYears) {
      const local = (startYears - years) / (startYears - endYears);
      return startProgress + (endProgress - startProgress) * local;
    }
  }
  return years <= 0 ? 1 : 0;
};

for (const event of catalog) {
  scrubber.value = String(
    Math.round(progressForYearsAgo(event.spotlightYearsAgo) * 10000),
  );
  scrubber.listeners.get("input")();
  const accessibleTitle = event.accessibleTitle || event.title;
  if (
    !scrubber.attributes.get("aria-valuetext")?.includes(event.timeLabel) ||
    !scrubber.attributes.get("aria-valuetext")?.includes(accessibleTitle)
  ) {
    throw new Error(`The timeline could not reach ${event.id}.`);
  }
}

const modeAnnouncementPhrases = {
  planetary: "globe-wide",
  emergence: "branches growing",
  network: "connecting from both ends",
  movement: "route fronts",
  crisis: "broken rings",
  system: "cross-braces",
};
for (const mode of expectedModes) {
  const representative = catalog.find(
    (event) => event.mode === mode && !event.kind,
  ) || catalog.find(
    (event) => event.mode === mode && event.kind === "generic",
  );
  scrubber.value = String(
    Math.round(
      progressForYearsAgo(representative.spotlightYearsAgo) * 10000,
    ),
  );
  scrubber.listeners.get("input")();
  if (
    !elements.get("#history-status").textContent.includes(
      modeAnnouncementPhrases[mode],
    )
  ) {
    throw new Error(`${mode} lost its accessible motion description.`);
  }
  frameCallback(88);
}

const impactEvent = catalog.find((event) => event.id === "T1-016");
scrubber.value = String(
  Math.round(progressForYearsAgo(impactEvent.spotlightYearsAgo) * 10000),
);
scrubber.listeners.get("input")();
if (
  !scrubber.attributes.get("aria-valuetext")?.includes("66.0 million years ago") ||
  !scrubber.attributes.get("aria-valuetext")?.includes("Cretaceous–Paleogene") ||
  !elements.get("#era-value").textContent.includes("Chicxulub")
) {
  throw new Error("The timeline did not expose the Chicxulub impact event.");
}
frameCallback(96);

const warEvent = catalog.find((event) => event.id === "T1-058");
scrubber.value = String(
  Math.round(progressForYearsAgo(warEvent.spotlightYearsAgo) * 10000),
);
scrubber.listeners.get("input")();
if (
  !elements.get("#history-status").textContent.includes("Holocaust") ||
  !elements.get("#history-status").textContent.includes("mass civilian violence") ||
  !elements.get("#history-status").textContent.includes("V-2") ||
  !elements.get("#history-status").textContent.includes("Schematic")
) {
  throw new Error("The war announcement lost the catalog's fuller framing.");
}
frameCallback(112);

scrubber.value = "6350";
scrubber.listeners.get("input")();
if (
  !scrubber.attributes.get("aria-valuetext")?.includes(
    "Breakup of Pangaea",
  )
) {
  throw new Error("The timeline did not expose the continent-breakup stage.");
}

scrubber.value = "8200";
scrubber.listeners.get("pointerdown")();
scrubber.listeners.get("input")();
scrubber.listeners.get("change")();
if (
  !scrubber.attributes.get("aria-valuetext")?.includes(
    "Peopling of the Americas",
  )
) {
  throw new Error("The timeline scrubber did not update its educational label.");
}

console.log("World View Model smoke test passed.");
