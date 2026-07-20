import fs from "node:fs";
import vm from "node:vm";
import * as ThreeModule from "../vendor/three.module.min.js";

class MockWebGLRenderer {
  constructor() {
    this.capabilities = {
      getMaxAnisotropy: () => 4,
    };
    this.width = 1;
    this.height = 1;
  }

  setClearColor() {}

  setPixelRatio() {}

  setSize(width, height) {
    this.width = width;
    this.height = height;
  }

  getDrawingBufferSize(target) {
    return target.set(this.width, this.height);
  }

  render() {}

  dispose() {}
}

class MockTextureLoader {
  load() {}
}

const THREE = {
  ...ThreeModule,
  TextureLoader: MockTextureLoader,
  WebGLRenderer: MockWebGLRenderer,
};

const listeners = new Map();
const canvas = {
  dataset: {},
  addEventListener(type, listener) {
    listeners.set(type, listener);
  },
  removeEventListener(type) {
    listeners.delete(type);
  },
};
const sandbox = {
  console,
  Error,
  Math,
  Uint8Array,
  window: {
    THREE,
    createContinentAtlas: () => null,
  },
};
const rendererSource = fs.readFileSync(
  new URL("../globe-renderer.js", import.meta.url),
  "utf8",
);
vm.runInNewContext(rendererSource, sandbox, {
  filename: "globe-renderer.js",
});

const renderer = sandbox.window.createWorldRenderer(canvas);
if (!renderer || canvas.dataset.renderer !== "three") {
  throw new Error(
    `The WebGL renderer did not initialize: ${canvas.dataset.rendererError}`,
  );
}
renderer.resize(1280, 800, 1);

const baseFrame = {
  globe: {
    x: 640,
    y: 370,
    radius: 270,
  },
  latitude: 0.12,
  longitude: -0.3,
  progress: 0.8,
  continentPhase: 12,
  starOffset: 0,
  time: 1000,
  motion: 1,
};
const genericEvent = (id, mode, extra = {}) => ({
  id,
  kind: "generic",
  mode,
  tone: "neutral",
  global: false,
  sites: [],
  routes: [],
  presence: 1,
  phase: 0.8,
  ...extra,
});
const choreography = (
  revision,
  scene,
  motion,
  sensitivity = [],
) => ({
  revision,
  scene,
  motion,
  density: 10,
  scale: 1,
  elevation: 0.045,
  stagger: 0.28,
  fieldStrength: 0.06,
  routeStrength: 0.18,
  sensitivity,
});
const renderEvent = (event, overrides = {}) => {
  renderer.render({
    ...baseFrame,
    ...overrides,
    historicalEvent: event,
  });
};

renderEvent(genericEvent("planet", "planetary", { global: true }));
if (
  !renderer.genericEventField.visible ||
  !renderer.genericEventRim.visible ||
  renderer.genericPlanetaryShells.filter(
    (shell) => shell.visible && shell.geometry.type === "SphereGeometry",
  ).length !== 2 ||
  renderer.genericPlanetaryShells[0].material.type !==
    "MeshPhongMaterial" ||
  renderer.genericEventField.material.opacity < 0.1
) {
  throw new Error("Planetary events lost their shaded 3D shells.");
}

renderEvent(
  genericEvent("emergence", "emergence", {
    sites: [[0, 0]],
  }),
);
if (
  !renderer.genericEventMarkers[0].growthGroup.visible ||
  renderer.genericEventMarkers[0].growthMaterial.opacity < 0.85 ||
  !renderer.genericEventMarkers[0].growthGroup.children.some(
    (child) => child.geometry?.type === "CylinderGeometry",
  ) ||
  !renderer.genericEventMarkers[0].growthGroup.children.some(
    (child) => child.geometry?.type === "SphereGeometry",
  )
) {
  throw new Error("Emergence events lost their volumetric growth form.");
}

renderEvent(
  genericEvent("emergence-global", "emergence", {
    global: true,
  }),
);
if (
  !renderer.genericEmergenceGlobal.visible ||
  renderer.genericEmergenceCells[0].shell.geometry.type !==
    "SphereGeometry"
) {
  throw new Error("Global emergence events lost their dividing cells.");
}

renderEvent(
  genericEvent("network", "network", {
    sites: [[0, 0], [30, 10]],
    routes: [[0, 0, 30, 10]],
  }),
);
if (
  !renderer.genericEventRoutes[0].reverseLine.visible ||
  !renderer.genericEventRoutes[0].join.visible ||
  !renderer.genericEventRoutes[0].ribbon.visible ||
  !renderer.genericEventRoutes[0].reverseRibbon.visible ||
  renderer.genericEventRoutes[0].join.geometry.type !==
    "OctahedronGeometry" ||
  !renderer.genericEventRoutes[0].ribbon.geometry.attributes.normal ||
  renderer.genericEventRoutes[0].ribbon.geometry.attributes.position
    .count <= (48 + 1) * 2 ||
  renderer.genericEventRoutes[0].ribbon.geometry ===
    renderer.genericEventRoutes[0].reverseRibbon.geometry ||
  renderer.genericEventRoutes[0].line.material.opacity < 0.75
) {
  throw new Error("Network events lost their bilateral raised tubes.");
}

renderEvent(
  genericEvent("movement", "movement", {
    sites: [[0, 0], [30, 10]],
    routes: [[0, 0, 30, 10]],
  }),
);
if (
  !renderer.genericEventRoutes[0].head.visible ||
  !renderer.genericEventRoutes[0].ribbon.visible ||
  renderer.genericEventRoutes[0].head.children.length !== 2 ||
  renderer.genericEventRoutes[0].head.children.some(
    (child) => child.geometry?.type !== "CylinderGeometry",
  ) ||
  renderer.genericEventRoutes[0].head.scale.x < 1.2
) {
  throw new Error("Movement events lost their open 3D route front.");
}

renderEvent(
  genericEvent("pangaea", "movement", {
    global: true,
    flow: "converge",
  }),
);
if (
  renderer.genericEventRoutes.filter(
    (route) => route.synthetic && route.head.visible,
  ).length !== 4
) {
  throw new Error("Global continental assembly lost its converging motion.");
}

renderEvent(
  genericEvent("crisis", "crisis", {
    global: true,
    sites: [[0, 0]],
    routes: [[0, 0, 30, 10]],
  }),
);
if (
  !renderer.genericEventMarkers[0].crisisGroup.visible ||
  renderer.genericEventMarkers[0].crisisMaterial.opacity < 0.9 ||
  renderer.genericEventMarkers[0].crisisSegments.some(
    (segment) => segment.geometry.type !== "TorusGeometry",
  ) ||
  renderer.genericEventField.material.blending !== THREE.NormalBlending
) {
  throw new Error("Crisis events lost their contracting 3D hoops.");
}

renderEvent(
  genericEvent("crisis-global", "crisis", {
    global: true,
  }),
);
if (
  !renderer.genericCrisisGlobal.visible ||
  renderer.genericCrisisSegments[0].material.opacity < 0.8 ||
  renderer.genericCrisisSegments[0].geometry.type !== "TorusGeometry"
) {
  throw new Error("Global crises lost their visible contraction.");
}

renderEvent(
  genericEvent("system", "system", {
    global: true,
    sites: [[0, 0], [30, 10]],
    routes: [[0, 0, 30, 10]],
    phase: 1,
  }),
);
if (
  !renderer.genericEventMarkers[0].systemGroup.visible ||
  renderer.genericEventMarkers[0].systemPylon.geometry.type !==
    "CylinderGeometry" ||
  renderer.genericEventMarkers[0].systemFrame.some(
    (beam) => beam.geometry.type !== "BoxGeometry",
  ) ||
  !renderer.genericEventRoutes[0].brace.visible ||
  !renderer.genericEventRoutes[0].ribbon.visible ||
  renderer.genericEventMarkers[0].systemCoreMaterial.opacity < 0.95
) {
  throw new Error("System events lost their volumetric assembly.");
}

renderEvent(
  genericEvent("directed-agriculture", "system", {
    sites: [[0, 0], [30, 10]],
    phase: 0.9,
    choreography: choreography(
      "test:agriculture:1",
      "agricultural_spread",
      "spread",
    ),
  }),
);
if (
  !renderer.choreographyActorGroup.visible ||
  renderer.choreographyActorCount !== 10 ||
  renderer.choreographyActors.filter(
    (actor) => actor.group.visible,
  ).length !== 10 ||
  renderer.choreographyActors[0].form !== "agriculture" ||
  !renderer.choreographyActors[0].parts.plate.visible ||
  renderer.choreographyActors[0].group.scale.x <= 0.5
) {
  throw new Error(
    "Validated agricultural choreography is not producing a 3D scene.",
  );
}

renderEvent(
  genericEvent("directed-revision", "network", {
    global: true,
    phase: 0.8,
    choreography: choreography(
      "test:knowledge:1",
      "knowledge_diffusion",
      "spread",
    ),
  }),
);
if (
  renderer.choreographyScene !== "knowledge_diffusion" ||
  renderer.choreographyActors[0].form !== "signal"
) {
  throw new Error("The first choreography revision was not configured.");
}
renderEvent(
  genericEvent("directed-revision", "network", {
    global: true,
    phase: 0.8,
    choreography: choreography(
      "test:orbit:2",
      "orbital_system",
      "assemble",
    ),
  }),
);
if (
  renderer.choreographyRevision !== "test:orbit:2" ||
  renderer.choreographyScene !== "orbital_system" ||
  renderer.choreographyActors[0].form !== "orbital" ||
  !renderer.choreographyActors[0].parts.ring.visible
) {
  throw new Error(
    "A same-event Gemini choreography revision was not reconfigured.",
  );
}

renderEvent(
  genericEvent("directed-displacement", "movement", {
    sites: [[0, 0], [30, 10]],
    routes: [[0, 0, 30, 10]],
    phase: 0.9,
    choreography: choreography(
      "test:displacement:1",
      "population_flow",
      "flow",
      ["forced_displacement", "enslavement"],
    ),
  }),
);
if (
  !renderer.choreographyForcedDisplacement ||
  renderer.choreographyActorCount > 10 ||
  renderer.genericEventRoutes[0].head.visible ||
  renderer.choreographyActors.some(
    (actor) =>
      actor.active &&
      Math.abs(actor.routeEnd - actor.routeStart) > 0.071,
  )
) {
  throw new Error(
    "Forced displacement lost its curated, subdued choreography.",
  );
}

renderEvent(
  genericEvent("movement-mobile", "movement", {
    sites: [[0, 0], [30, 10]],
    routes: [[0, 0, 30, 10]],
  }),
  {
    globe: {
      x: 190,
      y: 260,
      radius: 92,
    },
  },
);
if (
  renderer.eventScreenScale < 1.6 ||
  renderer.genericEventRoutes[0].head.scale.x < 1.9
) {
  throw new Error("Small globes lost their larger event cues.");
}

renderEvent(
  genericEvent("movement-static", "movement", {
    sites: [[0, 0], [30, 10]],
    routes: [[0, 0, 30, 10]],
    phase: 0.2,
  }),
  { motion: 0 },
);
if (!renderer.genericEventRoutes[0].head.visible) {
  throw new Error("Reduced motion lost the static movement silhouette.");
}
const reducedHeadPosition =
  renderer.genericEventRoutes[0].head.position.clone();
renderEvent(
  genericEvent("movement-static", "movement", {
    sites: [[0, 0], [30, 10]],
    routes: [[0, 0, 30, 10]],
    phase: 0.8,
  }),
  { motion: 0, time: 9000 },
);
if (
  reducedHeadPosition.distanceTo(
    renderer.genericEventRoutes[0].head.position,
  ) > 0.000001
) {
  throw new Error("Reduced motion still moves the 3D route front.");
}

renderer.dispose();
console.log("World View Model WebGL smoke test passed.");
