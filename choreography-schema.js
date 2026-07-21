export const CHOREOGRAPHY_VERSION = 1;

export const CHOREOGRAPHY_SCENES = Object.freeze([
  "planetary_fragments",
  "tectonic_assembly",
  "ocean_spread",
  "ice_advance",
  "climate_shift",
  "cell_colony",
  "biosphere_growth",
  "population_emergence",
  "material_culture",
  "exchange_network",
  "knowledge_diffusion",
  "maritime_exchange",
  "orbital_system",
  "population_flow",
  "settlement_growth",
  "agricultural_spread",
  "industrial_rise",
  "institutional_assembly",
  "system_contraction",
  "epidemic_response",
  "settlement_damage",
]);

export const CHOREOGRAPHY_MOTIONS = Object.freeze([
  "gather",
  "emerge",
  "spread",
  "flow",
  "meet",
  "rise",
  "assemble",
  "settle",
  "contract",
]);

export const SCENES_BY_MODE = Object.freeze({
  planetary: Object.freeze([
    "planetary_fragments",
    "tectonic_assembly",
    "ocean_spread",
    "ice_advance",
    "climate_shift",
  ]),
  emergence: Object.freeze([
    "cell_colony",
    "biosphere_growth",
    "population_emergence",
    "material_culture",
  ]),
  network: Object.freeze([
    "exchange_network",
    "knowledge_diffusion",
    "maritime_exchange",
    "orbital_system",
    "material_culture",
    "institutional_assembly",
  ]),
  movement: Object.freeze([
    "population_flow",
    "tectonic_assembly",
  ]),
  crisis: Object.freeze([
    "ice_advance",
    "climate_shift",
    "system_contraction",
    "epidemic_response",
    "settlement_damage",
  ]),
  system: Object.freeze([
    "settlement_growth",
    "agricultural_spread",
    "industrial_rise",
    "institutional_assembly",
  ]),
});

const DEFAULT_SCENE_BY_MODE = Object.freeze({
  planetary: "climate_shift",
  emergence: "cell_colony",
  network: "exchange_network",
  movement: "population_flow",
  crisis: "system_contraction",
  system: "institutional_assembly",
});

const DEFAULT_MOTION_BY_SCENE = Object.freeze({
  planetary_fragments: "gather",
  tectonic_assembly: "gather",
  ocean_spread: "spread",
  ice_advance: "spread",
  climate_shift: "settle",
  cell_colony: "emerge",
  biosphere_growth: "rise",
  population_emergence: "emerge",
  material_culture: "assemble",
  exchange_network: "meet",
  knowledge_diffusion: "spread",
  maritime_exchange: "flow",
  orbital_system: "assemble",
  population_flow: "flow",
  settlement_growth: "rise",
  agricultural_spread: "spread",
  industrial_rise: "assemble",
  institutional_assembly: "assemble",
  system_contraction: "contract",
  epidemic_response: "contract",
  settlement_damage: "contract",
});

const eventSensitivity = (event) =>
  CURATED_SENSITIVITY_BY_EVENT[event?.id] ||
  (Array.isArray(event?.sensitivity)
    ? event.sensitivity
    : Object.freeze([]));

export const MOTIONS_BY_SCENE = Object.freeze({
  planetary_fragments: Object.freeze(["gather", "emerge"]),
  tectonic_assembly: Object.freeze(["gather", "spread", "settle"]),
  ocean_spread: Object.freeze(["spread", "settle"]),
  ice_advance: Object.freeze(["spread", "contract"]),
  climate_shift: Object.freeze(["settle", "spread"]),
  cell_colony: Object.freeze(["emerge", "spread"]),
  biosphere_growth: Object.freeze(["rise", "spread"]),
  population_emergence: Object.freeze(["emerge", "spread"]),
  material_culture: Object.freeze(["assemble", "emerge"]),
  exchange_network: Object.freeze(["meet", "flow"]),
  knowledge_diffusion: Object.freeze(["spread", "flow"]),
  maritime_exchange: Object.freeze(["flow", "meet"]),
  orbital_system: Object.freeze(["assemble", "rise"]),
  population_flow: Object.freeze(["flow", "settle"]),
  settlement_growth: Object.freeze(["rise", "assemble"]),
  agricultural_spread: Object.freeze(["spread", "rise"]),
  industrial_rise: Object.freeze(["assemble", "rise"]),
  institutional_assembly: Object.freeze(["assemble", "meet"]),
  system_contraction: Object.freeze(["contract", "settle"]),
  epidemic_response: Object.freeze(["contract", "settle"]),
  settlement_damage: Object.freeze(["contract", "settle"]),
});

const RESPONSE_FIELDS = Object.freeze([
  "scene",
  "motion",
  "density",
  "scale",
  "elevation",
  "stagger",
  "fieldStrength",
  "routeStrength",
  "rationale",
]);

export const CURATED_SENSITIVITY_BY_EVENT = Object.freeze({
  "T1-032": Object.freeze(["mass_violence"]),
  "T1-041": Object.freeze(["mass_violence"]),
  "T1-042": Object.freeze(["disease"]),
  "T1-046": Object.freeze([
    "forced_displacement",
    "enslavement",
    "colonialism",
  ]),
  "T1-053": Object.freeze(["colonialism"]),
  "T1-054": Object.freeze(["mass_violence"]),
  "T1-056": Object.freeze(["disease"]),
  "T1-058": Object.freeze(["mass_violence"]),
  "T1-068": Object.freeze(["disease"]),
  "T1-070": Object.freeze(["disease"]),
});

export const CHOREOGRAPHY_RESPONSE_SCHEMA = Object.freeze({
  type: "object",
  additionalProperties: false,
  properties: {
    scene: {
      type: "string",
      enum: CHOREOGRAPHY_SCENES,
      description:
        "A restrained museum-scene preset compatible with the event mode.",
    },
    motion: {
      type: "string",
      enum: CHOREOGRAPHY_MOTIONS,
      description:
        "The one-pass transformation performed as timeline phase advances.",
    },
    density: {
      type: "integer",
      minimum: 6,
      maximum: 18,
      description: "Number of pooled 3D scene actors.",
    },
    scale: {
      type: "number",
      minimum: 0.65,
      maximum: 1.4,
      description: "Diagrammatic actor scale.",
    },
    elevation: {
      type: "number",
      minimum: 0.01,
      maximum: 0.1,
      description: "Diagrammatic distance above the globe surface.",
    },
    stagger: {
      type: "number",
      minimum: 0.08,
      maximum: 0.6,
      description: "Fraction of the event phase used for actor sequencing.",
    },
    fieldStrength: {
      type: "number",
      minimum: 0,
      maximum: 0.18,
      description: "Maximum opacity of the globe-wide supporting field.",
    },
    routeStrength: {
      type: "number",
      minimum: 0,
      maximum: 0.45,
      description:
        "Maximum opacity of supporting geographic route context.",
    },
    rationale: {
      type: "string",
      description:
        "One short explanation of why the scene is historically appropriate.",
    },
  },
  required: RESPONSE_FIELDS,
});

function clamp(value, minimum, maximum) {
  return Math.min(maximum, Math.max(minimum, value));
}

function finiteNumber(value, fallback) {
  const number = Number(value);
  return Number.isFinite(number) ? number : fallback;
}

function chooseFallbackScene(event) {
  const title = String(event?.title || "").toLowerCase();
  const mode = event?.mode || "system";

  if (/formation of earth|moon-forming|giant impact/.test(title)) {
    return "planetary_fragments";
  }
  if (/pangaea|tectonic|continent/.test(title)) {
    return "tectonic_assembly";
  }
  if (/indian ocean|maritime/.test(title)) {
    return "maritime_exchange";
  }
  if (/ocean|sea level|maritime/.test(title)) {
    return "ocean_spread";
  }
  if (/snowball|glaci|ice age|ice sheet/.test(title)) {
    return "ice_advance";
  }
  if (
    /warming|climate|oxidation|oxygen|atmospher|thermal maximum/.test(
      title,
    )
  ) {
    return "climate_shift";
  }
  if (/hominin|homo sapiens|human–chimpanzee/.test(title)) {
    return "population_emergence";
  }
  if (/stone-tool|material culture|tool traditions/.test(title)) {
    return "material_culture";
  }
  if (/plant|fung|flower|vertebrate|biosphere/.test(title)) {
    return "biosphere_growth";
  }
  if (
    /cell|earliest.*life|eukary|ediacaran|cambrian/.test(title)
  ) {
    return "cell_colony";
  }
  if (/agricultur|farming|green revolution|food production/.test(title)) {
    return "agricultural_spread";
  }
  if (/industr|steam|electric|manufactur/.test(title)) {
    return "industrial_rise";
  }
  if (/space age|satellite|orbital|sputnik|apollo|moon landing/.test(title)) {
    return "orbital_system";
  }
  if (
    /printing|knowledge|scientific revolution|enlightenment|information|internet|world wide web|computing/.test(
      title,
    )
  ) {
    return "knowledge_diffusion";
  }
  if (/pandemic|black death|hiv|aids|influenza|covid|plague|cholera|smallpox/.test(title)) {
    return "epidemic_response";
  }
  if (/world war|\bwars?\b|battle|collapse|massacre|genocide|bombing|earthquake|tsunami|eruption|disaster|famine|pogrom|attack/.test(title)) {
    return "settlement_damage";
  }
  if (/city|cities|urban|settlement/.test(title)) {
    return "settlement_growth";
  }
  if (/human-rights|international-law|\blaw\b/.test(title)) {
    return "institutional_assembly";
  }
  if (
    /trade|exchange|writing|printing|internet|communication|rights|law/.test(
      title,
    )
  ) {
    return mode === "network"
      ? "exchange_network"
      : "institutional_assembly";
  }
  if (
    /migration|peopling|expansion|decolon|slave trade|diaspora/.test(
      title,
    )
  ) {
    return "population_flow";
  }

  return DEFAULT_SCENE_BY_MODE[mode] || "institutional_assembly";
}

export function validateChoreographyCandidate(candidate, event) {
  if (
    !candidate ||
    typeof candidate !== "object" ||
    Array.isArray(candidate)
  ) {
    return false;
  }
  const keys = Object.keys(candidate).sort();
  const expectedKeys = [...RESPONSE_FIELDS].sort();
  if (
    keys.length !== expectedKeys.length ||
    keys.some((key, index) => key !== expectedKeys[index])
  ) {
    return false;
  }
  const mode = event?.mode || "system";
  const allowedScenes =
    SCENES_BY_MODE[mode] || SCENES_BY_MODE.system;
  if (
    typeof candidate.scene !== "string" ||
    !allowedScenes.includes(candidate.scene) ||
    typeof candidate.motion !== "string" ||
    !MOTIONS_BY_SCENE[candidate.scene]?.includes(candidate.motion)
  ) {
    return false;
  }
  if (
    !Number.isInteger(candidate.density) ||
    candidate.density < 6 ||
    candidate.density > 18
  ) {
    return false;
  }
  const numericBounds = [
    ["scale", 0.65, 1.4],
    ["elevation", 0.01, 0.1],
    ["stagger", 0.08, 0.6],
    ["fieldStrength", 0, 0.18],
    ["routeStrength", 0, 0.45],
  ];
  for (const [field, minimum, maximum] of numericBounds) {
    if (
      typeof candidate[field] !== "number" ||
      !Number.isFinite(candidate[field]) ||
      candidate[field] < minimum ||
      candidate[field] > maximum
    ) {
      return false;
    }
  }
  return (
    typeof candidate.rationale === "string" &&
    candidate.rationale.trim().length > 0 &&
    candidate.rationale.trim().length <= 180
  );
}

export function fallbackChoreographyForEvent(event) {
  const mode = event?.mode || "system";
  const allowedScenes =
    SCENES_BY_MODE[mode] || SCENES_BY_MODE.system;
  let scene = chooseFallbackScene(event);
  if (!allowedScenes.includes(scene)) {
    scene = DEFAULT_SCENE_BY_MODE[mode] || allowedScenes[0];
  }
  let motion = DEFAULT_MOTION_BY_SCENE[scene] || "assemble";
  if (
    scene === "tectonic_assembly" &&
    event?.flow === "diverge"
  ) {
    motion = "spread";
  }
  const siteCount = Math.max(0, event?.sites?.length || 0);
  const routeCount = Math.max(0, event?.routes?.length || 0);
  const sensitivity = eventSensitivity(event);
  const density = clamp(
    Math.round(8 + siteCount * 0.8 + routeCount * 0.45),
    6,
    18,
  );
  return Object.freeze({
    version: CHOREOGRAPHY_VERSION,
    source: "fallback",
    revision: `fallback:${CHOREOGRAPHY_VERSION}:${scene}:${motion}`,
    scene,
    motion,
    density,
    scale: scene === "settlement_growth" ? 0.9 : 1,
    elevation:
      mode === "movement" || mode === "network" ? 0.055 : 0.035,
    stagger: mode === "planetary" ? 0.42 : 0.28,
    fieldStrength: event?.global ? 0.08 : 0.035,
    routeStrength:
      routeCount > 0
        ? mode === "movement"
          ? 0.24
          : 0.16
        : 0,
    rationale:
      "Deterministic museum preset derived only from catalog metadata.",
    schematic: true,
    sensitivity,
  });
}

export function sanitizeChoreography(
  candidate,
  event,
  source = "gemini",
) {
  const fallback = fallbackChoreographyForEvent(event);
  const mode = event?.mode || "system";
  const allowedScenes =
    SCENES_BY_MODE[mode] || SCENES_BY_MODE.system;
  const requestedScene = String(candidate?.scene || "");
  const scene = allowedScenes.includes(requestedScene)
    ? requestedScene
    : fallback.scene;
  const requestedMotion = String(candidate?.motion || "");
  const motion = MOTIONS_BY_SCENE[scene]?.includes(requestedMotion)
    ? requestedMotion
    : DEFAULT_MOTION_BY_SCENE[scene] || fallback.motion;
  const density = Math.round(
    clamp(finiteNumber(candidate?.density, fallback.density), 6, 18),
  );
  const scale = clamp(
    finiteNumber(candidate?.scale, fallback.scale),
    0.65,
    1.4,
  );
  const elevation = clamp(
    finiteNumber(candidate?.elevation, fallback.elevation),
    0.01,
    0.1,
  );
  const stagger = clamp(
    finiteNumber(candidate?.stagger, fallback.stagger),
    0.08,
    0.6,
  );
  const fieldStrength = clamp(
    finiteNumber(
      candidate?.fieldStrength,
      fallback.fieldStrength,
    ),
    0,
    0.18,
  );
  const routeStrength = clamp(
    finiteNumber(
      candidate?.routeStrength,
      fallback.routeStrength,
    ),
    0,
    0.45,
  );
  const rationale =
    String(candidate?.rationale || fallback.rationale)
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 180) || fallback.rationale;
  const sensitivity = eventSensitivity(event);

  return Object.freeze({
    version: CHOREOGRAPHY_VERSION,
    source,
    revision: [
      source,
      CHOREOGRAPHY_VERSION,
      scene,
      motion,
      density,
      scale.toFixed(3),
      elevation.toFixed(3),
      stagger.toFixed(3),
    ].join(":"),
    scene,
    motion,
    density,
    scale,
    elevation,
    stagger,
    fieldStrength,
    routeStrength,
    rationale,
    schematic: true,
    sensitivity,
  });
}
