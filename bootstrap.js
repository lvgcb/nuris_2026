import * as THREE from "./vendor/three.module.min.js";

window.THREE = THREE;
const modelLibraryPromise = import(
  "./model-library.js?v=20260721-21"
)
  .then(({ loadWorldModels }) => loadWorldModels())
  .catch(() => Object.freeze({}));

await import("./historical-events.js?v=20260721-20");

window.WORLD_EVENT_SUMMARIES = Object.freeze({});
window.WORLD_HISTORY_EVENTS = window.WORLD_TIER1_EVENTS;
try {
  const response = await fetch("./HISTORICAL_EVENTS.md");
  if (response.ok) {
    const markdown = await response.text();
    window.WORLD_EVENT_SUMMARIES =
      window.parseHistoricalEventSummaries(markdown);
    window.WORLD_HISTORY_EVENTS =
      window.parseHistoricalEvents(markdown);
  }
} catch {
  window.WORLD_EVENT_SUMMARIES = Object.freeze({});
  window.WORLD_HISTORY_EVENTS = window.WORLD_TIER1_EVENTS;
}

window.WORLD_MODEL_LIBRARY = await modelLibraryPromise;
await import("./gemini-choreography.js?v=20260721-20");
await import("./globe-renderer.js?v=20260721-25");
await import("./app.js?v=20260721-25");
