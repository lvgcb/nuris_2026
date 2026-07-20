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
  "historical-events.js",
  "gemini-choreography.js",
  "choreography-schema.js",
  "globe-renderer.js",
  "app.js",
  "vendor/three.module.min.js",
  "vendor/three.core.min.js",
  "assets/earth-day.jpg",
  "assets/earth-night.jpg",
];
for (const publicFile of requiredPublicFiles) {
  if (!isPublicFile(publicFile)) {
    throw new Error(
      `The server blocks required runtime file: ${publicFile}`,
    );
  }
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
