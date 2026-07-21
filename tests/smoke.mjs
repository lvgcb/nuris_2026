import fs from "node:fs";
import vm from "node:vm";

class MockElement {
  constructor() {
    this.value = "0";
    this.textContent = "";
    this.children = [];
    this.attributes = new Map();
    this.listeners = new Map();
    this.style = { setProperty() {} };
    this.classList = { toggle() {} };
    this.dataset = {};
    this.tagName = "BUTTON";
    this.hidden = false;
    this.id = "";
    this.className = "";
    this.animationCalls = [];
  }

  addEventListener(type, listener) {
    this.listeners.set(type, listener);
  }

  setAttribute(name, value) {
    this.attributes.set(name, value);
  }

  removeAttribute(name) {
    this.attributes.delete(name);
  }

  append(...children) {
    this.children.push(...children);
  }

  replaceChildren(...children) {
    this.children = [...children];
  }

  focus() {}

  scrollIntoView() {}

  animate(keyframes, options) {
    const animation = {
      canceled: false,
      cancel() {
        this.canceled = true;
      },
      set onfinish(callback) {
        this.finishCallback = callback;
        callback();
      },
      get onfinish() {
        return this.finishCallback;
      },
    };
    this.animationCalls.push({ keyframes, options, animation });
    return animation;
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
    "#time-scrubber",
    "#speed-scrubber",
    "#speed-value",
    "#time-value",
    "#era-value",
    "#active-event",
    "#active-event-title",
    "#active-event-meta",
    "#history-status",
    "#event-search",
    "#event-search-input",
    "#event-search-results",
    "#event-search-clear",
    "#event-panel",
    "#event-panel-close",
    "#event-panel-time",
    "#event-panel-title",
    "#event-panel-summary",
    "#event-panel-scope",
    "#event-panel-type",
    "#event-panel-map",
  ].map((selector) => [selector, new MockElement()]),
);

elements.get("#world-canvas").tagName = "CANVAS";
elements.get("#time-scrubber").tagName = "INPUT";
elements.get("#time-scrubber").max = "10000";
elements.get("#speed-scrubber").tagName = "INPUT";
elements.get("#speed-scrubber").max = "1000";
elements.get("#speed-value").tagName = "OUTPUT";
elements.get("#event-search-input").tagName = "INPUT";
elements.get("#event-search-input").value = "";
elements.get("#event-panel").tagName = "ASIDE";
elements.get("#event-panel").hidden = true;
elements.get("#active-event").hidden = true;
elements.get("#event-search-results").hidden = true;
elements.get("#event-search-clear").hidden = true;

let frameCallback;
const windowListeners = new Map();
let mediaQueryChange;
const mediaQuery = {
  matches: false,
  addEventListener(type, listener) {
    if (type === "change") mediaQueryChange = listener;
  },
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
  !/import\(\s*"\.\/model-library\.js\?v=[^"]+"\s*\)/.test(bootstrapSource) ||
  !/await import\("\.\/historical-events\.js\?v=[^"]+"\)/.test(bootstrapSource) ||
  !/await import\("\.\/gemini-choreography\.js\?v=[^"]+"\)/.test(bootstrapSource) ||
  !/await import\("\.\/globe-renderer\.js\?v=[^"]+"\)/.test(bootstrapSource) ||
  !/parseHistoricalEvents\(markdown\)/.test(bootstrapSource)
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
  !/WORLD_HISTORY_EVENTS/.test(appSource) ||
  !/pickHistoricalEvent/.test(appSource) ||
  !/choreography,/.test(appSource)
) {
  throw new Error("The app does not pass validated choreography into the globe frame.");
}
if (
  !fs.existsSync(new URL("../vendor/three.module.min.js", import.meta.url)) ||
  !fs.existsSync(new URL("../vendor/three.core.min.js", import.meta.url)) ||
  !fs.existsSync(new URL("../vendor/THREE-LICENSE.txt", import.meta.url)) ||
  !fs.existsSync(new URL("../model-library.js", import.meta.url)) ||
  !fs.existsSync(new URL("../vendor/addons/loaders/GLTFLoader.js", import.meta.url)) ||
  !fs.existsSync(new URL("../vendor/addons/utils/BufferGeometryUtils.js", import.meta.url)) ||
  !fs.existsSync(new URL("../vendor/addons/utils/SkeletonUtils.js", import.meta.url))
) {
  throw new Error("The pinned Three.js model runtime or its license is missing.");
}
const { GLTFLoader } = await import(
  "../vendor/addons/loaders/GLTFLoader.js"
);
const { mergeGeometries } = await import(
  "../vendor/addons/utils/BufferGeometryUtils.js"
);
if (typeof GLTFLoader !== "function" || typeof mergeGeometries !== "function") {
  throw new Error("The local Three.js GLB loader cannot be imported.");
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
const allMarkdownIds = [
  ...markdownSource.matchAll(/^\|\s*(T[123]-\d{3})\s*\|/gm),
].map((match) => match[1]);
const fullCatalog = sandbox.window.parseHistoricalEvents(markdownSource);
const fullCatalogIds = fullCatalog.map((event) => event.id);
const tierCounts = fullCatalog.reduce((counts, event) => {
  const tier = event.id.slice(0, 2);
  counts[tier] = (counts[tier] || 0) + 1;
  return counts;
}, {});
if (
  fullCatalog.length !== 265 ||
  new Set(fullCatalogIds).size !== 265 ||
  allMarkdownIds.length !== 265 ||
  allMarkdownIds.some((id) => !fullCatalogIds.includes(id)) ||
  tierCounts.T1 !== 70 ||
  tierCounts.T2 !== 95 ||
  tierCounts.T3 !== 100 ||
  fullCatalog.find((event) => event.id === "T1-016") !==
    catalog.find((event) => event.id === "T1-016")
) {
  throw new Error("The full runtime catalog does not contain all Markdown events.");
}
const eventSummaries = sandbox.window.parseHistoricalEventSummaries(
  markdownSource,
);
if (
  Object.keys(eventSummaries).length !== 265 ||
  !eventSummaries["T1-016"]?.includes("global environmental disruption") ||
  !eventSummaries["T3-100"]?.includes("widespread destruction")
) {
  throw new Error("The searchable event panels lost their historical summaries.");
}
sandbox.window.WORLD_EVENT_SUMMARIES = eventSummaries;
sandbox.window.WORLD_HISTORY_EVENTS = fullCatalog;
for (const event of fullCatalog) {
  if (
    !Number.isFinite(event.spotlightYearsAgo) ||
    !Number.isFinite(event.startYearsAgo) ||
    !Number.isFinite(event.endYearsAgo) ||
    event.startYearsAgo < event.spotlightYearsAgo ||
    event.spotlightYearsAgo < event.endYearsAgo ||
    event.endYearsAgo < 0 ||
    !expectedModes.has(event.mode) ||
    !event.timeLabel ||
    !event.title ||
    (event.sites?.length || 0) > 8 ||
    (event.routes?.length || 0) > 6
  ) {
    throw new Error(`${event.id} is invalid in the full catalog.`);
  }
}
for (const event of catalog) {
  const sourceRow = markdownRows.find((row) => row.id === event.id);
  const catalogTitle = (
    event.accessibleTitle ||
    event.title
  ).replace(/\.$/, "");
  if (
    !Number.isFinite(event.spotlightYearsAgo) ||
    !Number.isFinite(event.startYearsAgo) ||
    !Number.isFinite(event.endYearsAgo) ||
    event.startYearsAgo < event.spotlightYearsAgo ||
    event.spotlightYearsAgo < event.endYearsAgo ||
    event.endYearsAgo < 0 ||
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
const spanSentinels = new Map([
  ["T1-016", [66_000_000, 66_000_000]],
  ["T1-058", [87, 81]],
  ["T1-059", [81, 35]],
  ["T1-060", [81, 35]],
  ["T1-062", [78, 0]],
  ["T2-001", [74_000, 74_000]],
  ["T2-003", [16_525, 7_625]],
  ["T2-026", [2_231, 1_806]],
  ["T2-093", [15, 0]],
  ["T3-015", [1_485, 1_276]],
  ["T3-097", [10, 6]],
]);
for (const [eventId, expectedSpan] of spanSentinels) {
  const event = fullCatalog.find((candidate) => candidate.id === eventId);
  if (
    event?.startYearsAgo !== expectedSpan[0] ||
    event?.endYearsAgo !== expectedSpan[1]
  ) {
    throw new Error(`${eventId} lost its documented event span.`);
  }
}
vm.runInNewContext(rendererSource, sandbox, { filename: "globe-renderer.js" });
const canvas = elements.get("#world-canvas");
if (
  sandbox.window.createWorldRenderer(canvas) !== null ||
  canvas.dataset.renderer !== "fallback"
) {
  throw new Error("The renderer fallback check did not initialize.");
}
let rendererPickEventId = null;
let rendererPickCallCount = 0;
sandbox.window.createWorldRenderer = () => ({
  resize() {},
  render() {},
  pickHistoricalEvent() {
    rendererPickCallCount += 1;
    return rendererPickEventId;
  },
});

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
  !/HISTORY_DURATION_SECONDS = 1200/.test(source) ||
  !/MIN_PRESENT_YEARS_PER_SECOND = 0\.5/.test(source) ||
  !/MAX_PLAYBACK_MULTIPLIER = 100/.test(source) ||
  !/MIN_PLAYBACK_MULTIPLIER/.test(source) ||
  !/speedForSliderValue/.test(source) ||
  !/POINT_EVENT_VISIBILITY_SECONDS = 1\.4/.test(source) ||
  !/getActiveHistoricalEvents/.test(source) ||
  !/advanceTimeline/.test(source) ||
  !/startProgress/.test(source) ||
  !/endProgress/.test(source) ||
  !/historicalEvents,/.test(source) ||
  !/drawGenericEvent/.test(source)
) {
  throw new Error("Full-span background event playback is not configured.");
}
if (
  /EVENT_TARGET_SECONDS/.test(source) ||
  /getPlaybackPace/.test(source) ||
  /playbackPace/.test(source) ||
  /slowScale/.test(source) ||
  /prerollWindow/.test(source)
) {
  throw new Error("Historical events still alter timeline speed.");
}
if (
  /syncHistoricalEventFocus/.test(source) ||
  /deriveRepresentativeEventFocus/.test(source) ||
  /focusUntil/.test(source) ||
  /longitudeVelocity/.test(source) ||
  /latitudeVelocity/.test(source) ||
  /state\.longitude\s*\+=\s*delta/.test(source)
) {
  throw new Error(
    "The globe still contains automatic camera movement.",
  );
}
for (const modeName of modeMethodNames) {
  if (!new RegExp(`draw${modeName}Event`).test(source)) {
    throw new Error(`The Canvas fallback is missing its ${modeName} motion.`);
  }
}
const instrumentedSource = source.replace(
  /  requestAnimationFrame\(tick\);\n\}\)\(\);\s*$/,
  `  window.inspectWorldViewState = () => {
    const activeEvents = getActiveHistoricalEvents(state.progress);
    return {
      longitude: state.longitude,
      latitude: state.latitude,
      zoom: state.zoom,
      targetZoom: state.targetZoom,
      progress: state.progress,
      targetProgress: state.targetProgress,
      playing: state.playing,
      direction: state.direction,
      speed: state.speed,
      selectedEventId: state.selectedEventId,
      activeEvents: activeEvents.map(({ event, timing }) => ({
        id: event.id,
        presence: timing.presence,
        phase: timing.phase,
      })),
    };
  };
  window.inspectWorldViewMotion = (eventId, progress) => {
    const event = historicalEvents.find(
      (candidate) => candidate.id === eventId,
    );
    return {
      continentPhase: continentPhaseForProgress(progress),
      frame: event
        ? createHistoricalEventFrame(
          event,
          getEventTiming(event, progress),
          progress,
        )
        : null,
    };
  };
  requestAnimationFrame(tick);
})();`,
);
if (instrumentedSource === source) {
  throw new Error("The camera-state smoke instrumentation failed.");
}
vm.runInNewContext(instrumentedSource, sandbox, {
  filename: "app.js",
});

if (
  typeof frameCallback !== "function" ||
  typeof sandbox.window.inspectWorldViewState !== "function"
) {
  throw new Error("The animation loop did not start.");
}
if (
  elements.get("#event-search-input").placeholder !==
    "Search 265 historical events"
) {
  throw new Error("The event search does not expose the full catalog size.");
}

const cameraIsEqual = (first, second) =>
  Math.abs(first.longitude - second.longitude) < 1e-12 &&
  Math.abs(first.latitude - second.latitude) < 1e-12 &&
  Math.abs(first.zoom - second.zoom) < 1e-12;
const initialCamera = sandbox.window.inspectWorldViewState();
for (const timestamp of [16, 32, 48, 64]) {
  const currentFrame = frameCallback;
  currentFrame(timestamp);
}
if (
  !cameraIsEqual(
    initialCamera,
    sandbox.window.inspectWorldViewState(),
  )
) {
  throw new Error("The globe moved without learner input.");
}
const stateAfterIdleFrames = sandbox.window.inspectWorldViewState();
if (
  Math.abs(
    stateAfterIdleFrames.targetProgress - 0.064 / 1200,
  ) > 1e-12
) {
  throw new Error(
    "The history timeline did not advance at its steady base rate.",
  );
}

if (canvas.dataset.renderer !== "fallback") {
  throw new Error("The renderer did not select the 2D fallback without WebGL.");
}
rendererPickEventId = "T1-001";
canvas.listeners.get("pointerdown")({ clientX: 400, clientY: 300, pointerId: 1 });
canvas.listeners.get("pointermove")({ clientX: 440, clientY: 260, pointerId: 1 });
canvas.listeners.get("pointerup")({ pointerId: 1 });
const cameraAfterDrag = sandbox.window.inspectWorldViewState();
if (cameraIsEqual(initialCamera, cameraAfterDrag)) {
  throw new Error("Direct globe dragging no longer rotates the model.");
}
if (rendererPickCallCount !== 0) {
  throw new Error("Dragging the globe was mistaken for an event press.");
}
frameCallback(80);
if (
  !cameraIsEqual(
    cameraAfterDrag,
    sandbox.window.inspectWorldViewState(),
  )
) {
  throw new Error("The globe kept moving after pointer release.");
}

let wheelPrevented = false;
const zoomBeforeWheel =
  sandbox.window.inspectWorldViewState().zoom;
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
const cameraAfterWheel = sandbox.window.inspectWorldViewState();
if (
  cameraAfterWheel.zoom === zoomBeforeWheel ||
  cameraAfterWheel.zoom !== cameraAfterWheel.targetZoom
) {
  throw new Error("Wheel zoom was not applied directly from input.");
}
frameCallback(88);
if (
  !cameraIsEqual(
    cameraAfterWheel,
    sandbox.window.inspectWorldViewState(),
  )
) {
  throw new Error("Zoom continued after the wheel input stopped.");
}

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
if (rendererPickCallCount !== 0) {
  throw new Error("Pinching the globe was mistaken for an event press.");
}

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

canvas.listeners.get("pointerdown")({
  clientX: 520,
  clientY: 320,
  pointerId: 4,
});
canvas.listeners.get("pointerup")({
  clientX: 520,
  clientY: 320,
  pointerId: 4,
});
const pressedEvent = fullCatalog.find((event) => event.id === "T1-001");
if (
  rendererPickCallCount !== 1 ||
  sandbox.window.inspectWorldViewState().selectedEventId !== "T1-001" ||
  elements.get("#event-panel").hidden ||
  elements.get("#active-event").hidden ||
  elements.get("#active-event-title").textContent !== pressedEvent.title
) {
  throw new Error("Pressing a globe model did not reveal its event name.");
}
elements.get("#event-panel-close").listeners.get("click")();
elements.get("#event-panel").animationCalls.length = 0;

const speedScrubber = elements.get("#speed-scrubber");
const speedValue = elements.get("#speed-value");
if (
  speedValue.textContent !== "1×" ||
  speedScrubber.attributes.get("aria-valuetext") !==
    "1× normal timeline speed"
) {
  throw new Error("The speed slider did not initialize at the normal rate.");
}
const minimumSpeed = 0.5 / (226 / (0.05 * 1200));
const speedSliderValueFor = (speed) =>
  1000 * Math.log(speed / minimumSpeed) / Math.log(100 / minimumSpeed);
speedScrubber.value = String(speedSliderValueFor(2));
speedScrubber.listeners.get("input")();
if (
  Math.abs(sandbox.window.inspectWorldViewState().speed - 2) > 1e-12 ||
  speedValue.textContent !== "2×" ||
  speedScrubber.attributes.get("aria-valuetext") !==
    "2× normal timeline speed"
) {
  throw new Error("The speed slider did not set a continuous playback rate.");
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

const phaseEvent = catalog.find((event) => event.id === "T1-024");
const phaseStart = progressForYearsAgo(phaseEvent.startYearsAgo);
const phaseEnd = progressForYearsAgo(phaseEvent.endYearsAgo);
const quarterPhase = sandbox.window.inspectWorldViewMotion(
  phaseEvent.id,
  phaseStart + (phaseEnd - phaseStart) * 0.25,
).frame.phase;
const quarterContinentPhase =
  sandbox.window.inspectWorldViewMotion(null, 0.1275).continentPhase;
if (
  Math.abs(quarterPhase - 0.25) > 1e-12 ||
  Math.abs(quarterContinentPhase - 0.25) > 1e-12
) {
  throw new Error("Timeline phases are being eased before their renderers.");
}

const cameraBeforeSearch = sandbox.window.inspectWorldViewState();
const searchInput = elements.get("#event-search-input");
searchInput.value = "Chicxulub";
searchInput.listeners.get("input")();
if (
  searchInput.attributes.get("aria-expanded") !== "true" ||
  elements.get("#event-search-results").children.length !== 1
) {
  throw new Error("Event search did not expose the expected result.");
}
let searchKeyPrevented = false;
searchInput.listeners.get("keydown")({
  key: "ArrowDown",
  preventDefault() {
    searchKeyPrevented = true;
  },
});
searchInput.listeners.get("keydown")({
  key: "Enter",
  preventDefault() {
    searchKeyPrevented = true;
  },
});
const searchedState = sandbox.window.inspectWorldViewState();
const chicxulub = catalog.find((event) => event.id === "T1-016");
if (
  !searchKeyPrevented ||
  searchedState.selectedEventId !== "T1-016" ||
  Math.abs(
    searchedState.targetProgress -
      progressForYearsAgo(chicxulub.spotlightYearsAgo),
  ) > 1e-12 ||
  elements.get("#event-panel").hidden ||
  elements.get("#active-event").hidden ||
  elements.get("#active-event-title").textContent !== chicxulub.title ||
  !elements.get("#event-panel-title").textContent.includes("mass extinction") ||
  !elements.get("#event-panel-summary").textContent.includes(
    "global environmental disruption",
  )
) {
  throw new Error("Selecting a search result did not jump to and explain the event.");
}
if (!cameraIsEqual(cameraBeforeSearch, searchedState)) {
  throw new Error("Event search unexpectedly took control of the globe camera.");
}
elements.get("#event-panel-close").listeners.get("click")();
if (
  !elements.get("#event-panel").hidden ||
  !elements.get("#active-event").hidden
) {
  throw new Error("Closing an event did not hide its information.");
}
const panelAnimationDurations = elements.get("#event-panel")
  .animationCalls.map(({ options }) => options.duration);
if (
  panelAnimationDurations.length !== 2 ||
  panelAnimationDurations[0] !== 220 ||
  panelAnimationDurations[1] !== 150
) {
  throw new Error("The event panel lost its enter or exit animation.");
}

searchInput.value = "T3-100";
searchInput.listeners.get("input")();
elements.get("#event-search-results").children[0].listeners.get("click")();
const regionalEventState = sandbox.window.inspectWorldViewState();
if (
  regionalEventState.selectedEventId !== "T3-100" ||
  !elements.get("#event-panel-title").textContent.includes(
    "Türkiye–Syria earthquakes",
  ) ||
  !elements.get("#event-panel-summary").textContent.includes(
    "widespread destruction",
  )
) {
  throw new Error("Tier 2 and Tier 3 events are not searchable in the app.");
}
elements.get("#event-panel-close").listeners.get("click")();

const decolonization = catalog.find((event) => event.id === "T1-059");
searchInput.value = decolonization.id;
searchInput.listeners.get("input")();
elements.get("#event-search-results").children[0].listeners.get("click")();
const decolonizationState = sandbox.window.inspectWorldViewState();
if (
  decolonizationState.selectedEventId !== decolonization.id ||
  decolonizationState.activeEvents[0]?.id !== decolonization.id ||
  Math.abs(
    decolonizationState.targetProgress -
      progressForYearsAgo(decolonization.spotlightYearsAgo),
  ) > 1e-12
) {
  throw new Error("Event search did not emphasize the selected event's model.");
}
elements.get("#event-panel-close").listeners.get("click")();

for (const event of catalog) {
  scrubber.value = String(
    Math.round(progressForYearsAgo(event.spotlightYearsAgo) * 10000),
  );
  scrubber.listeners.get("input")();
  const activeIds =
    sandbox.window.inspectWorldViewState().activeEvents
      .map((activeEvent) => activeEvent.id);
  if (!activeIds.includes(event.id)) {
    throw new Error(`${event.id} is absent at its documented spotlight.`);
  }
}
if (
  scrubber.attributes.get("aria-valuetext")?.includes(
    catalog.at(-1).title,
  )
) {
  throw new Error("An event still takes over the timeline readout.");
}

let rateTimestamp = 146;
const measuredAdvances = [];
for (const progress of [0.3, 0.91, 0.985]) {
  scrubber.value = String(Math.round(progress * 10000));
  scrubber.listeners.get("input")();
  playButton.listeners.get("click")();
  const before = sandbox.window.inspectWorldViewState().targetProgress;
  frameCallback(rateTimestamp);
  const after = sandbox.window.inspectWorldViewState().targetProgress;
  measuredAdvances.push(after - before);
  playButton.listeners.get("click")();
  rateTimestamp += 50;
}
const expectedAdvance = 0.05 * 2 / 1200;
if (
  measuredAdvances.some(
    (advance) => Math.abs(advance - expectedAdvance) > 1e-12,
  )
) {
  throw new Error(
    "Event density still changes the master timeline rate.",
  );
}

scrubber.value = "4000";
scrubber.listeners.get("input")();
playButton.listeners.get("click")();
const beforeSlowFrame =
  sandbox.window.inspectWorldViewState().targetProgress;
frameCallback(rateTimestamp + 50);
const slowFrameAdvance =
  sandbox.window.inspectWorldViewState().targetProgress -
  beforeSlowFrame;
playButton.listeners.get("click")();
rateTimestamp += 66;
if (Math.abs(slowFrameAdvance - 0.1 * 2 / 1200) > 1e-12) {
  throw new Error(
    "A slower render frame changed the timeline's wall-clock rate.",
  );
}

speedScrubber.value = "0";
speedScrubber.listeners.get("input")();
speedScrubber.listeners.get("change")();
if (
  Math.abs(
    sandbox.window.inspectWorldViewState().speed - minimumSpeed,
  ) > 1e-12 ||
  speedValue.textContent !== "½ yr/s" ||
  speedScrubber.attributes.get("aria-valuetext") !==
    "1 historical year every 2 seconds near the present" ||
  !elements.get("#history-status").textContent.includes(
    "1 historical year every 2 seconds",
  )
) {
  throw new Error("The speed slider lost its one-year-per-two-seconds minimum.");
}

speedScrubber.value = "1000";
speedScrubber.listeners.get("input")();
if (
  Math.abs(sandbox.window.inspectWorldViewState().speed - 100) > 1e-12 ||
  speedValue.textContent !== "100×" ||
  speedScrubber.attributes.get("aria-valuetext") !==
    "100× normal timeline speed"
) {
  throw new Error("The speed slider lost its 100× maximum.");
}

const sampleEventSpan = (event, fractions) => {
  let previousPhase = -1;
  for (const fraction of fractions) {
    const years =
      event.startYearsAgo +
      (event.endYearsAgo - event.startYearsAgo) * fraction;
    scrubber.value = String(
      Math.round(progressForYearsAgo(years) * 10000),
    );
    scrubber.listeners.get("input")();
    const activeEvent =
      sandbox.window.inspectWorldViewState().activeEvents
        .find((candidate) => candidate.id === event.id);
    if (!activeEvent || activeEvent.presence <= 0) {
      throw new Error(
        `${event.id} disappeared inside its documented span.`,
      );
    }
    if (activeEvent.phase + 1e-9 < previousPhase) {
      throw new Error(`${event.id} no longer progresses monotonically.`);
    }
    previousPhase = activeEvent.phase;
  }
};
for (const event of catalog) {
  sampleEventSpan(
    event,
    event.startYearsAgo === event.endYearsAgo
      ? [0]
      : [0, 0.25, 0.5, 0.75, 1],
  );
}

scrubber.value = String(
  Math.round(progressForYearsAgo(57) * 10000),
);
scrubber.listeners.get("input")();
const eventsActiveIn1969 = new Set(
  sandbox.window.inspectWorldViewState().activeEvents
    .map((event) => event.id),
);
if (!elements.get("#active-event").hidden) {
  throw new Error("Timeline playback showed an event banner without selection.");
}
for (
  const eventId of [
    "T1-059",
    "T1-060",
    "T1-061",
    "T1-062",
    "T1-063",
    "T1-064",
    "T1-065",
    "T1-066",
  ]
) {
  if (!eventsActiveIn1969.has(eventId)) {
    throw new Error(`${eventId} is missing from the 1969 overlap.`);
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
  frameCallback(rateTimestamp);
  rateTimestamp += 16;
}

const impactEvent = catalog.find((event) => event.id === "T1-016");
scrubber.value = String(
  Math.round(progressForYearsAgo(impactEvent.spotlightYearsAgo) * 10000),
);
scrubber.listeners.get("input")();
if (
  !sandbox.window.inspectWorldViewState().activeEvents.some(
    (event) => event.id === "T1-016",
  ) ||
  !elements.get("#active-event").hidden ||
  elements.get("#era-value").textContent.includes("Chicxulub")
) {
  throw new Error(
    "Automatic events changed the timeline context or exposed the banner.",
  );
}
frameCallback(rateTimestamp);
rateTimestamp += 16;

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
frameCallback(rateTimestamp);

scrubber.value = "6350";
scrubber.listeners.get("input")();
if (
  !sandbox.window.inspectWorldViewState().activeEvents.some(
    (event) => event.id === "T1-014",
  )
) {
  throw new Error("The timeline did not expose the continent-breakup stage.");
}

const peoplingEvent = catalog.find((event) => event.id === "T1-024");
scrubber.value = String(
  Math.round(
    progressForYearsAgo(
      (
        peoplingEvent.startYearsAgo +
        peoplingEvent.endYearsAgo
      ) / 2,
    ) * 10000,
  ),
);
scrubber.listeners.get("pointerdown")();
scrubber.listeners.get("input")();
scrubber.listeners.get("change")();
if (
  !sandbox.window.inspectWorldViewState().activeEvents.some(
    (event) => event.id === "T1-024",
  )
) {
  throw new Error("The timeline scrubber lost a documented event span.");
}

if (typeof mediaQueryChange !== "function") {
  throw new Error("Reduced-motion changes are not observed.");
}
if (!sandbox.window.inspectWorldViewState().playing) {
  playButton.listeners.get("click")();
}
frameCallback(rateTimestamp + 100);
mediaQuery.matches = true;
mediaQueryChange({ matches: true });
const reducedState = sandbox.window.inspectWorldViewState();
if (
  reducedState.playing ||
  Math.abs(reducedState.progress - reducedState.targetProgress) > 1e-12 ||
  !elements.get("#history-status").textContent.includes("reduced motion")
) {
  throw new Error("Reduced motion did not stop playback and settle the timeline.");
}
const reducedImpact = sandbox.window.inspectWorldViewMotion(
  "T1-016",
  progressForYearsAgo(chicxulub.spotlightYearsAgo),
).frame;
const war = catalog.find((event) => event.id === "T1-058");
const reducedWar = sandbox.window.inspectWorldViewMotion(
  war.id,
  progressForYearsAgo(war.spotlightYearsAgo),
).frame;
if (
  reducedImpact.flash !== 0 ||
  reducedImpact.shockPhase !== 1 ||
  reducedImpact.aftermath !== 0 ||
  reducedWar.phase !== 1
) {
  throw new Error("Dedicated event motion is not static under reduced motion.");
}
const reducedPanelAnimationCount =
  elements.get("#event-panel").animationCalls.length;
searchInput.value = "T1-058";
searchInput.listeners.get("input")();
searchInput.listeners.get("keydown")({
  key: "Enter",
  preventDefault() {},
});
if (
  elements.get("#event-panel").animationCalls.length !==
    reducedPanelAnimationCount
) {
  throw new Error("The event panel still animates under reduced motion.");
}

console.log("World View Model smoke test passed.");
