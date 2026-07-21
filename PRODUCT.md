# World View Model

## Product

World View Model is a one-page educational experience that lets school-level students watch the history of Earth and humanity unfold on a continuously moving globe.

## Core audience

- School-level students
- Teachers using the model as a visual classroom aid
- Curious learners who need an understandable first view of deep time

## Primary job

Make the scale and sequence of Earth history intuitive without asking the learner to navigate a dense atlas, database, or textbook interface.

## First-version scope

- One full-screen page
- One animated, interactive globe
- One centered video-player-like timeline control
- Continuous playback from Earth’s formation to the present
- Continental cores that emerge, assemble into Pangaea, and drift toward today’s layout
- All 70 Tier 1 turning points from `HISTORICAL_EVENTS.md`, shown one at a time
- Dedicated treatments for the Chicxulub impact and the Second World War
- A finite library of restrained 3D museum scenes for geology, ecosystems, migration, settlement, exchange, industry, institutions, crises, and orbital history
- Gemini-assisted scene direction that selects only from that validated library; the browser still animates every frame deterministically from timeline progress
- A brief high-contrast hold and mobile-scaled event cues so each animation remains legible at classroom distance
- A steady twenty-minute 1× recap with a continuous logarithmic speed rail, ranging from one historical year every two seconds near the present to 100× normal speed; events never alter the chosen rate
- Smooth scrubbing between eras
- A minimal era name and date readout
- Search across all 70 Tier 1 turning points by event name, date, or catalog ID
- A dismissible right-side event panel with the event's significance and map context

## Interaction principles

- History, continents, and event scenes may keep changing while playback runs, but the globe’s camera orientation and zoom stay exactly where the learner leaves them.
- Scrubbing should blend toward the chosen time instead of jumping between slides.
- The timeline is the main control and must be usable without instructions.
- Selecting a search result pauses playback, moves the timeline to the event's reviewed start, and opens its contextual information without moving the globe camera.
- Dragging the globe in any direction is optional exploration, not a requirement.
- Globe rotation and zoom respond only to direct pointer, wheel, pinch, or focused-keyboard input and stop as soon as that input stops.
- Keyboard and reduced-motion preferences remain supported.

## Personality

Curious, lucid, cinematic, and calm. It should feel like a dark classroom observatory: inviting enough for students, but never toy-like or overloaded.

## Content principles

- Use simple, age-appropriate era names.
- Prefer a few legible signals over many labels.
- Show each event throughout its reviewed start-to-end interval; true point events receive only a brief visual cue.
- Let overlapping events coexist as background scenes without replacing the current time and era in the timeline readout.
- Treat deep-time sites and all broad routes as schematic camera anchors until audited paleogeography and dated geometry are available.
- Treat war-theater locations as schematic educational anchors, not exhaustive fronts or territorial claims.
- Use weapon paths only when a particular route is historically supported; label endpoints and damaged areas as approximate, and never generalize one weapon across an entire war.
- Depict destruction with restrained, non-sensational terrain change rather than game-like explosions, faction colors, or casualty spectacle.
- Distinguish geological time from human history without implying equal duration.
- Present early continental arrangements as a simplified educational reconstruction, not an exact paleogeographic map.
- Treat the first version as an educational model, not a complete historical database.
- Never let generated choreography invent geography, people, borders, routes, claims, or visual assets. Coordinates and historical sensitivity always come from the reviewed catalog.

## Gemini scene direction

- Gemini receives a trusted event ID through a same-origin server endpoint; it never receives a free-form browser prompt.
- The server owns the API key, sends only catalog metadata, requests structured JSON, and validates every field against mode-specific allowlists and hard numeric bounds.
- Gemini chooses a scene, motion, density, scale, elevation, and supporting-field strength. It does not generate code, Three.js objects, shaders, URLs, coordinates, or frame-by-frame motion.
- The browser caches the approved scene plan and evaluates `timeline phase → 3D pose`, so play, reverse, scrubbing, and reduced motion stay smooth and repeatable.
- Every event has a curated deterministic fallback. The entire history remains functional offline or without a Gemini key.
- Sensitive events use human-authored restrictions that model output cannot override. War emphasizes damage and aftermath; epidemics emphasize distributed communities and response; forced displacement remains visually distinct from voluntary travel.

## Not in the first version

- Persistent event cards or multi-panel dashboards
- Country borders
- Filters and layers
- Long explanations
- Accounts, personalization, AI chat, or student-facing generation controls
- Dense historical labels

## Success for version one

A student can immediately understand that the globe is showing Earth through time, press play or drag the timeline, and notice the world changing smoothly without needing onboarding.
