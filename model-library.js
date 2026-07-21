import * as THREE from "./vendor/three.module.min.js";
import { GLTFLoader } from "./vendor/addons/loaders/GLTFLoader.js";
import { mergeGeometries } from "./vendor/addons/utils/BufferGeometryUtils.js";

const HUMAN_MODEL = Object.freeze({
  source: "assets/models/human.glb",
  height: 0.15,
  span: 0.105,
});
const RUINS_MODEL = Object.freeze({
  source: "assets/models/ruins.glb",
  height: 0.12,
  span: 0.18,
});

export const MODEL_SPECS = Object.freeze({
  planetary_fragments: Object.freeze({
    source: "assets/models/planet.glb",
    height: 0.14,
    span: 0.15,
  }),
  tectonic_assembly: Object.freeze({
    source: "assets/models/terrain.glb",
    height: 0.1,
    span: 0.18,
  }),
  ocean_spread: Object.freeze({
    source: "assets/models/wave.glb",
    height: 0.065,
    span: 0.18,
  }),
  ice_advance: Object.freeze({
    source: "assets/models/iceberg.glb",
    height: 0.12,
    span: 0.16,
  }),
  climate_shift: Object.freeze({
    source: "assets/models/cloud.glb",
    height: 0.075,
    span: 0.17,
  }),
  cell_colony: Object.freeze({
    source: "assets/models/cell.glb",
    height: 0.11,
    span: 0.14,
  }),
  biosphere_growth: Object.freeze({
    source: "assets/models/tree.glb",
    height: 0.14,
    span: 0.13,
  }),
  population_emergence: HUMAN_MODEL,
  material_culture: Object.freeze({
    source: "assets/models/tool.glb",
    height: 0.12,
    span: 0.13,
  }),
  exchange_network: Object.freeze({
    source: "assets/models/cargo.glb",
    height: 0.085,
    span: 0.12,
  }),
  knowledge_diffusion: Object.freeze({
    source: "assets/models/book.glb",
    height: 0.06,
    span: 0.15,
  }),
  maritime_exchange: Object.freeze({
    source: "assets/models/ship.glb",
    height: 0.08,
    span: 0.16,
    colors: Object.freeze({ Ship_Small: 0x71503a }),
  }),
  orbital_system: Object.freeze({
    source: "assets/models/orbital.glb",
    height: 0.065,
    span: 0.16,
  }),
  saturn_v: Object.freeze({
    source: "assets/models/saturn-v.glb",
    height: 0.14,
    span: 0.06,
  }),
  population_flow: HUMAN_MODEL,
  settlement_growth: Object.freeze({
    source: "assets/models/settlement.glb",
    height: 0.12,
    span: 0.16,
    colors: Object.freeze({
      Cube034: 0x75664e,
      Cube034_1: 0xaa9270,
      Cube034_2: 0x874c3e,
    }),
  }),
  agricultural_spread: Object.freeze({
    source: "assets/models/agriculture.glb",
    height: 0.1,
    span: 0.18,
    colors: Object.freeze({
      Farm_SecondAge_Level1_Wheat: 0xb8944d,
    }),
  }),
  industrial_rise: Object.freeze({
    source: "assets/models/industry.glb",
    height: 0.14,
    span: 0.18,
  }),
  institutional_assembly: Object.freeze({
    source: "assets/models/institution.glb",
    height: 0.14,
    span: 0.16,
  }),
  system_contraction: RUINS_MODEL,
  epidemic_response: Object.freeze({
    source: "assets/models/health.glb",
    height: 0.1,
    span: 0.13,
  }),
  settlement_damage: RUINS_MODEL,
});

function disposeModel(root, retainedTexture = null) {
  const geometries = new Set();
  const materials = new Set();
  const textures = new Set();
  root.traverse((object) => {
    if (!object.isMesh) return;
    if (object.geometry) geometries.add(object.geometry);
    const objectMaterials = Array.isArray(object.material)
      ? object.material
      : [object.material];
    for (const material of objectMaterials) {
      if (!material) continue;
      materials.add(material);
      for (const value of Object.values(material)) {
        if (value?.isTexture) textures.add(value);
      }
    }
  });
  geometries.forEach((geometry) => geometry.dispose());
  materials.forEach((material) => material.dispose());
  textures.forEach((texture) => {
    if (texture === retainedTexture) return;
    texture.source?.data?.close?.();
    texture.dispose();
  });
}

export function flattenModel(
  root,
  targetHeight,
  targetSpan,
  partColors = {},
) {
  root.updateMatrixWorld(true);
  const meshes = [];
  const textureMaps = new Set();
  let hasUntexturedMaterial = false;
  root.traverse((object) => {
    if (!object.isMesh || !object.geometry || object.isSkinnedMesh) {
      return;
    }
    meshes.push(object);
    const materials = Array.isArray(object.material)
      ? object.material
      : [object.material];
    for (const material of materials) {
      if (material?.map) textureMaps.add(material.map);
      else hasUntexturedMaterial = true;
    }
  });
  const retainedTexture =
    textureMaps.size === 1 && !hasUntexturedMaterial
      ? textureMaps.values().next().value
      : null;
  const parts = [];
  for (const object of meshes) {
    const partColorValue =
      partColors[object.name] ?? partColors.default;
    const partColor = Number.isInteger(partColorValue)
      ? new THREE.Color(partColorValue)
      : null;
    let geometry = object.geometry.clone();
    const encodedPosition = geometry.getAttribute("position");
    if (!(encodedPosition.array instanceof Float32Array)) {
      const positions = new Float32Array(
        encodedPosition.count * 3,
      );
      for (let index = 0; index < encodedPosition.count; index += 1) {
        positions[index * 3] = encodedPosition.getX(index);
        positions[index * 3 + 1] = encodedPosition.getY(index);
        positions[index * 3 + 2] = encodedPosition.getZ(index);
      }
      geometry.setAttribute(
        "position",
        new THREE.Float32BufferAttribute(positions, 3),
      );
    }
    geometry.applyMatrix4(object.matrixWorld);
    if (geometry.index) {
      const nonIndexed = geometry.toNonIndexed();
      geometry.dispose();
      geometry = nonIndexed;
    }
    const position = geometry.getAttribute("position");
    const sourceColor = geometry.getAttribute("color");
    const materials = Array.isArray(object.material)
      ? object.material
      : [object.material];
    const colors = new Float32Array(position.count * 3);
    for (let index = 0; index < position.count; index += 1) {
      colors[index * 3] = sourceColor?.getX(index) ?? 1;
      colors[index * 3 + 1] = sourceColor?.getY(index) ?? 1;
      colors[index * 3 + 2] = sourceColor?.getZ(index) ?? 1;
    }
    const materialGroups = geometry.groups.length
      ? geometry.groups
      : [{ start: 0, count: position.count, materialIndex: 0 }];
    for (const group of materialGroups) {
      const materialColor =
        partColor ||
        materials[group.materialIndex]?.color ||
        materials[0]?.color;
      const end = Math.min(position.count, group.start + group.count);
      for (let index = group.start; index < end; index += 1) {
        colors[index * 3] *= materialColor?.r ?? 1;
        colors[index * 3 + 1] *= materialColor?.g ?? 1;
        colors[index * 3 + 2] *= materialColor?.b ?? 1;
      }
    }
    geometry.setAttribute(
      "color",
      new THREE.Float32BufferAttribute(colors, 3),
    );
    if (retainedTexture && !geometry.getAttribute("uv")) {
      geometry.setAttribute(
        "uv",
        new THREE.Float32BufferAttribute(position.count * 2, 2),
      );
    }
    for (const name of Object.keys(geometry.attributes)) {
      if (
        name !== "position" &&
        name !== "color" &&
        !(retainedTexture && name === "uv")
      ) {
        geometry.deleteAttribute(name);
      }
    }
    geometry.morphAttributes = {};
    geometry.clearGroups();
    parts.push(geometry);
  }
  if (!parts.length) throw new Error("Model has no static mesh geometry.");

  const geometry = mergeGeometries(parts, false);
  parts.forEach((part) => part.dispose());
  if (!geometry) throw new Error("Model meshes could not be merged.");

  geometry.computeBoundingBox();
  const bounds = geometry.boundingBox;
  const size = bounds.getSize(new THREE.Vector3());
  if (size.y <= Number.EPSILON) {
    geometry.dispose();
    throw new Error("Model has no usable height.");
  }
  const center = bounds.getCenter(new THREE.Vector3());
  geometry.translate(-center.x, -bounds.min.y, -center.z);
  const modelScale = Math.min(
    targetHeight / size.y,
    targetSpan / Math.max(size.x, size.z),
  );
  geometry.scale(modelScale, modelScale, modelScale);
  geometry.rotateX(Math.PI * 0.5);
  geometry.computeVertexNormals();
  geometry.computeBoundingBox();
  geometry.computeBoundingSphere();
  geometry.userData.map = retainedTexture;
  return geometry;
}

export async function loadWorldModels() {
  const loader = new GLTFLoader();
  const geometryPromises = new Map();
  const loadGeometry = (spec) => {
    const key = `${spec.source}:${spec.height}:${spec.span}`;
    if (!geometryPromises.has(key)) {
      geometryPromises.set(key, (async () => {
        let root;
        let geometry;
        try {
          root = (await loader.loadAsync(spec.source)).scene;
          geometry = flattenModel(
            root,
            spec.height,
            spec.span,
            spec.colors,
          );
          return geometry;
        } finally {
          if (root) disposeModel(root, geometry?.userData.map);
        }
      })());
    }
    return geometryPromises.get(key);
  };
  const models = await Promise.all(
    Object.entries(MODEL_SPECS).map(async ([scene, spec]) => {
      try {
        return [scene, await loadGeometry(spec)];
      } catch {
        return null;
      }
    }),
  );
  return Object.freeze(
    Object.fromEntries(models.filter(Boolean)),
  );
}
