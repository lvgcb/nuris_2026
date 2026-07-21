# Choreography models

These 20 local GLB files give every choreography scene a recognizable subject:
planet, terrain, wave, iceberg, cloud, cell, tree, person, tool, cargo, book,
ship, satellite, settlement, farm, factory, civic building, first-aid kit, or
ruins. Apollo 11 adds an event-specific NASA Saturn V. Population scenes
share the person, and contraction/damage scenes share the ruins.

At runtime the loader merges each model into shared geometry and uses
actor-local event materials. The person geometry is procedurally skinned so
hips, knees, shoulders, and arms follow a deterministic walk cycle; other
subjects use restrained event-specific motion such as sailing, orbiting,
pulsing, rising, or settling. The renderer shows one larger hero, two supports,
and a smaller bounded ensemble that honors the authored 6–18 actor density;
procedural forms remain available only when an asset cannot be loaded. Source
pages and licenses are recorded in
[`../ATTRIBUTION.md`](../ATTRIBUTION.md).

For Apollo 11, two opposite Saturn V actors replace the generic orbital ensemble
so one widened, black-and-white silhouette remains visible around the globe.
Other Space Age events continue to use the generic satellite model.
