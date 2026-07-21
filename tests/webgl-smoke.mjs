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

const authoredSettlementGeometry = new THREE.BufferGeometry();
authoredSettlementGeometry.name = "authored-settlement-test";
authoredSettlementGeometry.setAttribute(
  "position",
  new THREE.Float32BufferAttribute([
    -0.05, -0.04, 0,
    0.05, -0.04, 0,
    0, 0.05, 0.09,
    -0.05, -0.04, 0,
    0, 0.05, 0.09,
    0, 0.04, 0,
  ], 3),
);
authoredSettlementGeometry.computeVertexNormals();
const authoredTectonicGeometry = authoredSettlementGeometry.clone();
authoredTectonicGeometry.name = "authored-tectonic-test";
const authoredOceanGeometry = authoredSettlementGeometry.clone();
authoredOceanGeometry.name = "authored-ocean-test";
const authoredHumanGeometry = authoredSettlementGeometry.clone();
authoredHumanGeometry.name = "authored-human-test";
const authoredShipGeometry = authoredSettlementGeometry.clone();
authoredShipGeometry.name = "authored-ship-test";
const authoredCellGeometry = authoredSettlementGeometry.clone();
authoredCellGeometry.name = "authored-cell-test";
const authoredOrbitalGeometry = authoredSettlementGeometry.clone();
authoredOrbitalGeometry.name = "authored-orbital-test";
const authoredSaturnGeometry = authoredSettlementGeometry.clone();
authoredSaturnGeometry.name = "authored-saturn-test";
const authoredRuinsGeometry = authoredSettlementGeometry.clone();
authoredRuinsGeometry.name = "authored-ruins-test";
const authoredSettlementMap = new THREE.DataTexture(
  new Uint8Array([210, 120, 72, 255]),
  1,
  1,
  THREE.RGBAFormat,
);
authoredSettlementGeometry.setAttribute(
  "uv",
  new THREE.Float32BufferAttribute([
    0, 0, 1, 0, 0.5, 1,
    0, 0, 0.5, 1, 0.5, 0.5,
  ], 2),
);
authoredSettlementGeometry.userData.map = authoredSettlementMap;

const listeners = new Map();
const canvas = {
  dataset: {},
  getBoundingClientRect() {
    return { left: 0, top: 0, width: 1280, height: 800 };
  },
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
    WORLD_MODEL_LIBRARY: Object.freeze({
      settlement_growth: authoredSettlementGeometry,
      tectonic_assembly: authoredTectonicGeometry,
      ocean_spread: authoredOceanGeometry,
      population_emergence: authoredHumanGeometry,
      population_flow: authoredHumanGeometry,
      maritime_exchange: authoredShipGeometry,
      cell_colony: authoredCellGeometry,
      orbital_system: authoredOrbitalGeometry,
      saturn_v: authoredSaturnGeometry,
      system_contraction: authoredRuinsGeometry,
      settlement_damage: authoredRuinsGeometry,
    }),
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
  historicalEvents: [],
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

const backgroundModes = [
  "planetary",
  "emergence",
  "network",
  "movement",
  "crisis",
  "system",
];
const formGeometrySignature = (form) => {
  const types = [];
  form.group.traverse((object) => {
    if (object.geometry?.type) types.push(object.geometry.type);
  });
  return types.sort().join(":");
};

const anchoredBackgroundEvents = backgroundModes.map(
  (mode, index) =>
    genericEvent(`background-${mode}`, mode, {
      focus: [-72 + index * 24, -28 + index * 9],
      sites: [[120 - index * 12, 42 - index * 7]],
      phase: 0.12 + index * 0.14,
    }),
);
renderer.render({
  ...baseFrame,
  historicalEvent: null,
  historicalEvents: anchoredBackgroundEvents,
});
const anchoredBackgroundCues = renderer.historicalBackgroundCues.slice(
  0,
  backgroundModes.length,
);
if (
  !renderer.historicalBackgroundGroup.visible ||
  renderer.historicalBackgroundActiveCount !== backgroundModes.length ||
  anchoredBackgroundCues.some(
    (cue, index) =>
      !cue.group.visible ||
      cue.isGlobal ||
      cue.mode !== backgroundModes[index] ||
      cue.activeForm !== cue.anchoredForms[backgroundModes[index]] ||
      !cue.activeForm.group.visible,
  ) ||
  new Set(
    anchoredBackgroundCues.map((cue) =>
      formGeometrySignature(cue.activeForm),
    ),
  ).size !== backgroundModes.length
) {
  throw new Error(
    "The background layer lost its six distinct anchored 3D forms.",
  );
}
const focus = anchoredBackgroundEvents[0].focus;
const focusLongitude = focus[0] * Math.PI / 180;
const focusLatitude = focus[1] * Math.PI / 180;
const expectedFocus = new THREE.Vector3(
  Math.sin(focusLongitude) * Math.cos(focusLatitude),
  Math.sin(focusLatitude),
  Math.cos(focusLongitude) * Math.cos(focusLatitude),
).multiplyScalar(1.026);
if (
  anchoredBackgroundCues[0].group.position.distanceTo(expectedFocus) >
    0.000001 ||
  renderer.historicalBackgroundGroup.quaternion.angleTo(
    renderer.earth.quaternion,
  ) > 0.000001
) {
  throw new Error(
    "Background cues no longer follow their focus or the Earth rotation.",
  );
}

const globalBackgroundEvents = backgroundModes.map(
  (mode, index) =>
    genericEvent(`global-background-${mode}`, mode, {
      global: true,
      focus: null,
      sites: [],
      phase: 0.16 + index * 0.12,
    }),
);
renderer.render({
  ...baseFrame,
  historicalEvent: null,
  historicalEvents: globalBackgroundEvents,
});
const globalBackgroundCues = renderer.historicalBackgroundCues.slice(
  0,
  backgroundModes.length,
);
if (
  globalBackgroundCues.some(
    (cue, index) =>
      !cue.isGlobal ||
      cue.group.position.length() > 0.000001 ||
      cue.activeForm !== cue.globalForms[backgroundModes[index]] ||
      cue.activeForm.parts["global-ring"].geometry.type !==
        "TorusGeometry" ||
      cue.activeForm.parts["global-ring"].geometry.parameters.radius < 1,
  ) ||
  new Set(
    globalBackgroundCues.map((cue) =>
      formGeometrySignature(cue.activeForm),
    ),
  ).size !== backgroundModes.length
) {
  throw new Error(
    "Unanchored global events lost their distinct full-globe rings.",
  );
}
const globalMovementCue = globalBackgroundCues[3];
const globalMovementOrientation =
  globalMovementCue.group.quaternion.clone();
const globalMovementPosition =
  globalMovementCue.activeForm.parts[
    "global-movement-carrier"
  ].position.clone();
const laterGlobalEvents = globalBackgroundEvents.map((event) => ({
  ...event,
  phase: event.mode === "movement" ? 0.88 : event.phase,
}));
renderer.render({
  ...baseFrame,
  historicalEvent: null,
  historicalEvents: laterGlobalEvents,
});
if (
  globalMovementOrientation.angleTo(
    renderer.historicalBackgroundCues[3].group.quaternion,
  ) > 0.000001 ||
  globalMovementPosition.distanceTo(
    renderer.historicalBackgroundCues[3].activeForm.parts[
      "global-movement-carrier"
    ].position,
  ) < 0.1
) {
  throw new Error(
    "Global cue orientation is not deterministic or supplied phase is ignored.",
  );
}

const specialBackgroundEvents = [
  {
    id: "background-impact",
    kind: "impact",
    longitude: -89.5,
    latitude: 21.3,
    presence: 1,
    shockPhase: 0.72,
  },
  {
    id: "background-war",
    kind: "war",
    focus: [80, 50],
    theaters: [[21.0122, 52.2297], [44.514, 48.708]],
    presence: 1,
    phase: 0.64,
  },
];
renderer.render({
  ...baseFrame,
  historicalEvent: null,
  historicalEvents: specialBackgroundEvents,
});
const theater = specialBackgroundEvents[1].theaters[0];
const theaterLongitude = theater[0] * Math.PI / 180;
const theaterLatitude = theater[1] * Math.PI / 180;
const expectedTheater = new THREE.Vector3(
  Math.sin(theaterLongitude) * Math.cos(theaterLatitude),
  Math.sin(theaterLatitude),
  Math.cos(theaterLongitude) * Math.cos(theaterLatitude),
).multiplyScalar(1.026);
if (
  renderer.historicalBackgroundCues[0].mode !== "crisis" ||
  renderer.historicalBackgroundCues[1].mode !== "crisis" ||
  renderer.historicalBackgroundCues[1].group.position.distanceTo(
    expectedTheater,
  ) > 0.000001
) {
  throw new Error(
    "Impact and war background cues lost their recorded anchors.",
  );
}

const cappedBackgroundEvents = Array.from(
  { length: 30 },
  (_, index) =>
    genericEvent(`background-cap-${index}`, "system", {
      focus: [-170 + index * 11, -45 + (index % 9) * 10],
    }),
);
renderer.render({
  ...baseFrame,
  historicalEvent: null,
  historicalEvents: cappedBackgroundEvents,
});
const firstSystemForm =
  renderer.historicalBackgroundCues[0].anchoredForms.system;
const secondSystemForm =
  renderer.historicalBackgroundCues[1].anchoredForms.system;
if (
  renderer.historicalBackgroundCues.length !== 24 ||
  renderer.historicalBackgroundActiveCount !== 24 ||
  renderer.historicalBackgroundCues.filter(
    (cue) => cue.group.visible,
  ).length !== 24 ||
  firstSystemForm.parts["system-pylon"].geometry !==
    secondSystemForm.parts["system-pylon"].geometry ||
  firstSystemForm.parts["system-pylon"].material !==
    secondSystemForm.parts["system-pylon"].material
) {
  throw new Error(
    "The historical background pool is unbounded or stopped sharing assets.",
  );
}

const detailedWithBackground = genericEvent(
  "detailed-with-background",
  "emergence",
  { sites: [[0, 0]], phase: 0.8 },
);
renderer.render({
  ...baseFrame,
  historicalEvent: detailedWithBackground,
  historicalEvents: [
    detailedWithBackground,
    genericEvent("secondary-background", "network", {
      focus: [30, 10],
    }),
  ],
});
if (
  renderer.historicalBackgroundActiveCount !== 2 ||
  !renderer.genericEventGroup.visible
) {
  throw new Error(
    "The bounded background layer displaced the detailed event overlay.",
  );
}
renderer.scene.updateMatrixWorld(true);
const detailedCueCore = renderer.historicalBackgroundCues[0]
  .activeForm.parts["emergence-core"];
const detailedCuePoint = detailedCueCore
  .getWorldPosition(new THREE.Vector3())
  .project(renderer.camera);
if (
  renderer.pickHistoricalEvent(
    (detailedCuePoint.x + 1) * 640,
    (1 - detailedCuePoint.y) * 400,
  ) !== detailedWithBackground.id
) {
  throw new Error("Clicking a visible event model did not return its event ID.");
}
if (
  renderer.pickHistoricalEvent(-1, 400) !== null ||
  renderer.pickHistoricalEvent(10, 10) !== null
) {
  throw new Error("Blank space was treated as a historical event model.");
}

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

const directedSettlement = genericEvent(
  "directed-settlement",
  "system",
  {
    sites: [[0, 0], [30, 10]],
    phase: 0.9,
    choreography: choreography(
      "test:settlement:1",
      "settlement_growth",
      "assemble",
    ),
  },
);
renderEvent(directedSettlement);
const activeSettlementActors = renderer.choreographyActors.slice(0, 10);
const firstSettlementModel =
  renderer.choreographyActors[0].parts.models.settlement_growth;
const secondSettlementModel =
  renderer.choreographyActors[1].parts.models.settlement_growth;
if (
  !firstSettlementModel?.visible ||
  renderer.choreographyActorCount !== 10 ||
  renderer.choreographyActors.length !== 18 ||
  activeSettlementActors.some(
    (actor) =>
      !actor.group.visible ||
      Object.values(actor.parts.models).filter(
        (model) => model.visible,
      ).length !== 1 ||
      actor.parts.models.settlement_growth.geometry !==
        authoredSettlementGeometry ||
      actor.parts.models.settlement_growth.material !==
        actor.solidMaterial ||
      Math.abs(actor.group.scale.x - actor.group.scale.z) > 0.000001,
  ) ||
  renderer.choreographyActors[0].parts.blocks.some(
    (block) => block.visible,
  ) ||
  firstSettlementModel.geometry !== authoredSettlementGeometry ||
  secondSettlementModel.geometry !== authoredSettlementGeometry ||
  firstSettlementModel.material === secondSettlementModel.material ||
  firstSettlementModel.material.emissiveIntensity > 0.02 ||
  firstSettlementModel.material.shininess > 6 ||
  !firstSettlementModel.material.depthWrite ||
  !firstSettlementModel.material.vertexColors ||
  firstSettlementModel.material.transparent ||
  firstSettlementModel.material.map !== authoredSettlementMap ||
  firstSettlementModel.material.color.getHex() !== 0xffffff ||
  firstSettlementModel.material.opacity < 0.95 ||
  renderer.choreographyActors[0].normal.distanceTo(
    new THREE.Vector3(0, 0, 1),
  ) > 0.000001 ||
  renderer.choreographyActors[0].group.scale.x <=
    Math.max(1.5, renderer.choreographyActors[1].group.scale.x) ||
  renderer.choreographyActors[1].group.scale.x <=
    renderer.choreographyActors[3].group.scale.x
) {
  throw new Error(
    "Authored choreography models are not shared safely across actors.",
  );
}
renderer.scene.updateMatrixWorld(true);
const settlementPosition = firstSettlementModel.geometry
  .getAttribute("position");
const settlementPickPoint = new THREE.Vector3();
for (let index = 0; index < 3; index += 1) {
  settlementPickPoint.add(
    new THREE.Vector3().fromBufferAttribute(settlementPosition, index),
  );
}
settlementPickPoint
  .multiplyScalar(1 / 3)
  .applyMatrix4(firstSettlementModel.matrixWorld)
  .project(renderer.camera);
if (
  renderer.pickHistoricalEvent(
    (settlementPickPoint.x + 1) * 640,
    (1 - settlementPickPoint.y) * 400,
  ) !== directedSettlement.id
) {
  throw new Error("Clicking a detailed 3D model did not select its event.");
}
const settledEnsembleScale = renderer.choreographyActors[9].group.scale.x;
renderEvent({ ...directedSettlement, phase: 0.4 });
if (
  !renderer.choreographyActors[9].group.visible ||
  renderer.choreographyActors[9].group.scale.x >= settledEnsembleScale
) {
  throw new Error("The fuller model ensemble lost its staggered motion.");
}
const settlementPoseSignature = () =>
  renderer.choreographyActors.slice(0, 10).map((actor) => [
    ...actor.group.position.toArray(),
    ...actor.group.quaternion.toArray(),
    ...actor.group.scale.toArray(),
  ].map((value) => value.toFixed(8)).join(",")).join("|");
renderEvent(
  { ...directedSettlement, phase: 0.2 },
  { motion: 0, time: 1000 },
);
const reducedSettlementPose = settlementPoseSignature();
renderEvent(
  { ...directedSettlement, phase: 0.8 },
  { motion: 0, time: 9000 },
);
if (settlementPoseSignature() !== reducedSettlementPose) {
  throw new Error("Reduced motion still moves the model ensemble.");
}

const animatedHumanEvent = genericEvent(
  "animated-human",
  "movement",
  {
    sites: [[0, 0], [30, 10]],
    routes: [[0, 0, 30, 10]],
    choreography: choreography(
      "test:human:1",
      "population_flow",
      "flow",
    ),
  },
);
const humanPoseSignature = () => {
  const model =
    renderer.choreographyActors[0].parts.models.population_flow;
  const rig = model.userData.choreographyHumanRig;
  return [
    ...model.position.toArray(),
    ...model.quaternion.toArray(),
    ...model.scale.toArray(),
    ...Object.values(rig.bones).flatMap((bone) => [
      ...bone.position.toArray(),
      ...bone.quaternion.toArray(),
    ]),
  ].map((value) => value.toFixed(8)).join(",");
};
renderEvent({ ...animatedHumanEvent, phase: 0.37 });
const animatedHuman =
  renderer.choreographyActors[0].parts.models.population_flow;
const firstHumanPose = humanPoseSignature();
animatedHuman.updateMatrixWorld(true);
animatedHuman.skeleton.update();
const humanPosition = animatedHuman.geometry.getAttribute("position");
const deformedHumanVertex = new THREE.Vector3();
let humanDeformationIsFinite = true;
for (let index = 0; index < humanPosition.count; index += 1) {
  deformedHumanVertex.fromBufferAttribute(humanPosition, index);
  animatedHuman.applyBoneTransform(index, deformedHumanVertex);
  if (
    !deformedHumanVertex.toArray().every(Number.isFinite) ||
    deformedHumanVertex.length() > 1
  ) {
    humanDeformationIsFinite = false;
    break;
  }
}
if (
  !animatedHuman.visible ||
  !animatedHuman.isSkinnedMesh ||
  !humanDeformationIsFinite ||
  Math.abs(animatedHuman.rotation.z - Math.PI * 0.5) > 0.000001 ||
  animatedHuman.skeleton.bones.length !== 13 ||
  !animatedHuman.geometry.getAttribute("skinIndex") ||
  !animatedHuman.geometry.getAttribute("skinWeight") ||
  renderer.choreographyActors[0].parts.models
    .population_emergence !== animatedHuman
) {
  throw new Error("The detailed person model lost its articulated rig.");
}
renderEvent({ ...animatedHumanEvent, phase: 0.73 });
const secondHumanPose = humanPoseSignature();
renderEvent({ ...animatedHumanEvent, phase: 0.37 });
if (
  firstHumanPose === secondHumanPose ||
  humanPoseSignature() !== firstHumanPose
) {
  throw new Error("The human walk cycle is not reversible by timeline phase.");
}
renderEvent(
  { ...animatedHumanEvent, phase: 0.2 },
  { motion: 0, time: 1000 },
);
const reducedHumanPose = humanPoseSignature();
renderEvent(
  { ...animatedHumanEvent, phase: 0.8 },
  { motion: 0, time: 9000 },
);
if (humanPoseSignature() !== reducedHumanPose) {
  throw new Error("Reduced motion still articulates the human model.");
}

const animatedShipEvent = genericEvent(
  "animated-ship",
  "network",
  {
    routes: [[0, 0, 30, 10]],
    choreography: choreography(
      "test:ship:1",
      "maritime_exchange",
      "flow",
    ),
  },
);
const shipPoseSignature = () => {
  const model =
    renderer.choreographyActors[0].parts.models.maritime_exchange;
  return [
    ...model.position.toArray(),
    ...model.quaternion.toArray(),
    ...model.scale.toArray(),
  ].map((value) => value.toFixed(8)).join(",");
};
renderEvent({ ...animatedShipEvent, phase: 0.3 });
const firstShipPose = shipPoseSignature();
renderEvent({ ...animatedShipEvent, phase: 0.58 });
if (shipPoseSignature() === firstShipPose) {
  throw new Error("The ship model lost its phase-driven swell motion.");
}
renderEvent(
  { ...animatedShipEvent, phase: 0.2 },
  { motion: 0, time: 1000 },
);
const reducedShipPose = shipPoseSignature();
renderEvent(
  { ...animatedShipEvent, phase: 0.8 },
  { motion: 0, time: 9000 },
);
if (shipPoseSignature() !== reducedShipPose) {
  throw new Error("Reduced motion still moves the ship model.");
}

renderEvent(
  genericEvent("directed-tectonics", "planetary", {
    global: true,
    phase: 0.9,
    choreography: choreography(
      "test:tectonics:1",
      "tectonic_assembly",
      "gather",
    ),
  }),
);
if (
  !renderer.choreographyActors[0].parts.models
    .tectonic_assembly.visible ||
  renderer.choreographyActors[0].parts.models.ocean_spread.visible
) {
  throw new Error("Tectonic choreography lost its scene-specific model.");
}
renderEvent(
  genericEvent("directed-ocean", "planetary", {
    global: true,
    phase: 0.9,
    choreography: choreography(
      "test:ocean:1",
      "ocean_spread",
      "spread",
    ),
  }),
);
if (
  !renderer.choreographyActors[0].parts.models.ocean_spread.visible ||
  renderer.choreographyActors[0].parts.models
    .tectonic_assembly.visible
) {
  throw new Error("Ocean choreography lost its scene-specific model.");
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
  !renderer.choreographyActors[0].solidMaterial.transparent ||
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
  !renderer.choreographyActors[0].parts.models.orbital_system.visible
) {
  throw new Error(
    "A same-event Gemini choreography revision was not reconfigured.",
  );
}

const saturnVariantGeometry =
  renderer.choreographyModelGeometries.saturn_v;
renderer.choreographyModelGeometries.saturn_v = null;
renderEvent(
  genericEvent("T3-079", "network", {
    global: false,
    choreography: choreography(
      "test:apollo-fallback:1",
      "orbital_system",
      "assemble",
    ),
  }),
);
if (
  renderer.choreographyActors[0].modelKey !== "orbital_system" ||
  renderer.choreographyActorCount !== 10 ||
  renderer.choreographyActors[0].parts.models.saturn_v.visible
) {
  throw new Error(
    "Apollo 11 did not fall back when its Saturn V was unavailable.",
  );
}
renderer.choreographyModelGeometries.saturn_v =
  saturnVariantGeometry;

renderEvent(
  genericEvent("T3-079", "network", {
    global: false,
    choreography: choreography(
      "test:apollo-variant:1",
      "orbital_system",
      "assemble",
    ),
  }),
);
if (
  renderer.choreographyActors[0].modelKey !==
    "saturn_v" ||
  !renderer.choreographyActors[0].parts.models
    .saturn_v.visible ||
  renderer.choreographyActors[0].parts.models
    .saturn_v.geometry !== authoredSaturnGeometry ||
  renderer.choreographyActors[0].parts.models
    .saturn_v.material.transparent ||
  Math.abs(
    renderer.choreographyActors[0].parts.models.saturn_v.rotation.x -
      Math.PI * 0.5,
  ) > 1e-8 ||
  renderer.choreographyActors[0].parts.models.saturn_v.scale.x !== 1.6 ||
  renderer.choreographyActorCount !== 2 ||
  renderer.choreographyActors[0].parts.models.orbital_system.visible ||
  renderer.choreographyActors[1].modelKey !== "saturn_v" ||
  !renderer.choreographyActors[1].parts.models.saturn_v.visible ||
  renderer.choreographyActors[0].group.position.dot(
    renderer.choreographyActors[1].group.position,
  ) >= 0
) {
  throw new Error(
    "Apollo 11 lost its distinct Saturn V hero model.",
  );
}

const animatedOrbitEvent = genericEvent(
  "animated-orbit",
  "system",
  {
    global: true,
    choreography: choreography(
      "test:orbit-motion:1",
      "orbital_system",
      "assemble",
    ),
  },
);
const orbitPoseSignature = () =>
  renderer.choreographyActors[0].group.position
    .toArray()
    .map((value) => value.toFixed(8))
    .join(",");
renderEvent({ ...animatedOrbitEvent, phase: 0.24 });
if (
  renderer.choreographyActors[0].modelKey !== "orbital_system" ||
  renderer.choreographyActors[0].parts.models
    .saturn_v.visible
) {
  throw new Error(
    "The Apollo-specific model leaked into another orbital event.",
  );
}
const firstOrbitPose = orbitPoseSignature();
renderEvent({ ...animatedOrbitEvent, phase: 0.62 });
const secondOrbitPose = orbitPoseSignature();
renderEvent({ ...animatedOrbitEvent, phase: 0.24 });
if (
  firstOrbitPose === secondOrbitPose ||
  orbitPoseSignature() !== firstOrbitPose ||
  renderer.choreographyActors.some((actor) => {
    const model = actor.parts.models.orbital_system;
    return actor.active && (
      Math.abs(model.scale.x - model.scale.y) > 0.000001 ||
      Math.abs(model.scale.y - model.scale.z) > 0.000001
    );
  })
) {
  throw new Error("Orbital model motion lost deterministic uniform posing.");
}
renderEvent(
  { ...animatedOrbitEvent, phase: 0.2 },
  { motion: 0, time: 1000 },
);
const reducedOrbitPose = orbitPoseSignature();
renderEvent(
  { ...animatedOrbitEvent, phase: 0.8 },
  { motion: 0, time: 9000 },
);
if (orbitPoseSignature() !== reducedOrbitPose) {
  throw new Error("Reduced motion still moves the orbital model.");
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
  Math.min(
    ...renderer.choreographyActors
      .filter((actor) => actor.active)
      .map((actor) => actor.routeEnd),
  ) >= 0.15 ||
  Math.max(
    ...renderer.choreographyActors
      .filter((actor) => actor.active)
      .map((actor) => actor.routeEnd),
  ) <= 0.9 ||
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
