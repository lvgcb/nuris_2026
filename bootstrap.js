import * as THREE from "./vendor/three.module.min.js";

window.THREE = THREE;
const modelLibraryPromise = import(
  "./model-library.js?v=20260721-21"
)
  .then(({ loadWorldModels }) => loadWorldModels())
  .catch(() => Object.freeze({}));

await import("./historical-events.js?v=20260721-19");

window.WORLD_EVENT_SUMMARIES = Object.freeze({});
try {
  const response = await fetch("./HISTORICAL_EVENTS.md");
  if (response.ok) {
    window.WORLD_EVENT_SUMMARIES =
      window.parseHistoricalEventSummaries(await response.text());
  }
} catch {
  window.WORLD_EVENT_SUMMARIES = Object.freeze({});
}

window.WORLD_MODEL_LIBRARY = await modelLibraryPromise;
await import("./gemini-choreography.js?v=20260721-19");
await import("./globe-renderer.js?v=20260721-21");
await import("./app.js?v=20260721-20");
