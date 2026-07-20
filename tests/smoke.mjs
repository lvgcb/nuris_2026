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
if (/uCloudTexture|earth-clouds\.jpg/.test(rendererSource)) {
  throw new Error("The WebGL renderer still contains the removed cloud layer.");
}
if (!/uniform float uStarOffset/.test(rendererSource)) {
  throw new Error("The WebGL renderer is missing the star-field drift uniform.");
}
if (!/uniform sampler2D uContinentAtlas/.test(rendererSource)) {
  throw new Error("The WebGL renderer is missing the continent formation atlas.");
}
const continentSource = fs.readFileSync(
  new URL("../continent-model.js", import.meta.url),
  "utf8",
);
vm.runInNewContext(continentSource, sandbox, { filename: "continent-model.js" });
vm.runInNewContext(rendererSource, sandbox, { filename: "globe-renderer.js" });

const source = fs.readFileSync(new URL("../app.js", import.meta.url), "utf8");
if (!/STAR_DRIFT_SPEED = 3/.test(source)) {
  throw new Error("The slow rightward star drift is not configured.");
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
scrubber.value = "635";
scrubber.listeners.get("input")();
if (!scrubber.attributes.get("aria-valuetext")?.includes("Pangaea splits")) {
  throw new Error("The timeline did not expose the continent-breakup stage.");
}

scrubber.value = "820";
scrubber.listeners.get("pointerdown")();
scrubber.listeners.get("input")();
scrubber.listeners.get("change")();
if (!scrubber.attributes.get("aria-valuetext")?.includes("Farming begins")) {
  throw new Error("The timeline scrubber did not update its educational label.");
}

console.log("World View Model smoke test passed.");
