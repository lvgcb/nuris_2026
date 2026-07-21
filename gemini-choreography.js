import {
  fallbackChoreographyForEvent,
  sanitizeChoreography,
} from "./choreography-schema.js?v=20260721-19";

const choreographyCache = new Map();
const requestStates = new Map();
const MAX_REQUEST_ATTEMPTS = 3;
const REQUEST_TIMEOUT_MS = 12_000;

function canDirect(event) {
  return Boolean(
    event?.id &&
    (!event.kind || event.kind === "generic") &&
    event.mode,
  );
}

export function getEventChoreography(event) {
  if (!canDirect(event)) return null;
  if (!choreographyCache.has(event.id)) {
    choreographyCache.set(
      event.id,
      fallbackChoreographyForEvent(event),
    );
  }
  return choreographyCache.get(event.id);
}

export async function primeEventChoreography(event) {
  if (!canDirect(event)) {
    return getEventChoreography(event);
  }
  const fallback = getEventChoreography(event);
  if (!/^T1-\d{3}$/.test(event.id)) return fallback;
  const now = Date.now();
  const state = requestStates.get(event.id) || {
    attempts: 0,
    nextAttemptAt: 0,
    inFlight: null,
    resolved: false,
  };
  requestStates.set(event.id, state);
  if (state.resolved) return getEventChoreography(event);
  if (state.inFlight) {
    return state.inFlight.catch(() => fallback);
  }
  if (
    state.attempts >= MAX_REQUEST_ATTEMPTS ||
    now < state.nextAttemptAt
  ) {
    return fallback;
  }
  state.attempts += 1;
  const controller = new AbortController();
  const timeout = window.setTimeout(
    () => controller.abort(),
    REQUEST_TIMEOUT_MS,
  );

  const request = (async () => {
    const response = await fetch("/api/choreography", {
      method: "POST",
      credentials: "same-origin",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ eventId: event.id }),
      signal: controller.signal,
    });
    if (!response.ok) {
      const error = new Error("Choreography request failed.");
      error.retryAfter = Number(
        response.headers.get("Retry-After"),
      );
      throw error;
    }
    const payload = await response.json();
    if (
      payload?.eventId !== event.id ||
      !payload?.choreography
    ) {
      throw new Error("Choreography response did not match the event.");
    }
    const source =
      payload.choreography.source === "gemini"
        ? "gemini"
        : "fallback";
    const choreography = sanitizeChoreography(
      payload.choreography,
      event,
      source,
    );
    if (payload.retryable) {
      throw new Error(
        "Gemini is temporarily unavailable.",
      );
    }
    choreographyCache.set(event.id, choreography);
    window.WORLD_GEMINI_STATUS = Object.freeze({
      enabled: Boolean(payload.geminiEnabled),
      model: payload.model || null,
      source,
    });
    window.dispatchEvent(
      new CustomEvent("world:choreography-ready", {
        detail: Object.freeze({
          eventId: event.id,
          source,
        }),
      }),
    );
    state.resolved = true;
    return choreography;
  })();
  state.inFlight = request;

  try {
    return await request;
  } catch (error) {
    const retrySeconds = Number.isFinite(error?.retryAfter)
      ? error.retryAfter
      : 0;
    state.nextAttemptAt = Date.now() + Math.max(
      retrySeconds * 1000,
      Math.min(60_000, 5_000 * 2 ** (state.attempts - 1)),
    );
    return fallback;
  } finally {
    state.inFlight = null;
    window.clearTimeout(timeout);
  }
}

window.getEventChoreography = getEventChoreography;
window.primeEventChoreography = primeEventChoreography;
window.WORLD_GEMINI_STATUS = Object.freeze({
  enabled: false,
  model: null,
  source: "fallback",
});
