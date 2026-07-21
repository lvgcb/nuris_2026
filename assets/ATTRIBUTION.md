# Earth imagery

The globe uses NASA imagery prepared as local, web-sized textures:

- `earth-day.jpg` — Blue Marble: Next Generation, June 2004 global composite. Source: [NASA Earth Observatory](https://science.nasa.gov/earth/earth-observatory/blue-marble-next-generation/base-map/).
- `earth-night.jpg` — Black Marble 2016 color night-lights composite. Source: [NASA Earth Observatory](https://science.nasa.gov/earth/earth-observatory/earth-at-night/maps/).

The repository also retains `earth-clouds.jpg` as an attributed source asset, but the cloud layer is not loaded or rendered. Source: [NASA Visible Earth](https://visibleearth.nasa.gov/images/57747/blue-marble-clouds/77558l).

Earth imagery credit: NASA Earth Observatory / NASA GSFC. Blue Marble data by Reto Stöckli. Black Marble imagery: NASA Earth Observatory.

NASA imagery is used for this educational visualization in accordance with [NASA media usage guidelines](https://www.nasa.gov/nasa-brand-center/images-and-media/). NASA does not endorse this project.

# Software

- Three.js 0.184.0 — Copyright © 2010–2026 three.js authors, distributed under the MIT License. The vendored module and license are in `vendor/`.

# 3D models

At runtime, the loader merges each model's static meshes, normalizes its scale,
and replaces the original materials with the globe's restrained event palette.
The person geometry receives a lightweight procedural skeleton for its walk
cycle; the source asset itself is unchanged.

The following models are available under
[CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/):

- `planet.glb` — [Planet](https://poly.pizza/m/hKZtOOMadH) by Quaternius.
- `terrain.glb` — [Mountain Group](https://poly.pizza/m/a52gSEEq8X) by Quaternius.
- `cloud.glb` — [Cloud](https://poly.pizza/m/KdFNOVn1Gf) by Quaternius.
- `tree.glb` — [Tree](https://poly.pizza/m/i4QMw4L64D) by Quaternius.
- `human.glb` — [Fitness Character](https://poly.pizza/m/0UAcRHVAxA) by iPoly3D.
- `tool.glb` — [Axe Stone](https://poly.pizza/m/XnqO64KhYx) by Quaternius.
- `cargo.glb` — [Package](https://poly.pizza/m/mWkgWyrCfM) by Quaternius.
- `book.glb` — [Open Book](https://poly.pizza/m/JEDMpG0UIR) by Quaternius.
- `health.glb` — [Health](https://poly.pizza/m/cc9Kueieyl) by Quaternius.
- `institution.glb` — [Big Building](https://poly.pizza/m/AVCS8jUd2l) by Quaternius.
- `settlement.glb` — `Houses_FirstAge_2_Level3.gltf`, and
  `agriculture.glb` — `Farm_SecondAge_Level1_Wheat.gltf`, from Quaternius's
  [Ultimate Fantasy RTS](https://quaternius.com/packs/ultimatefantasyrts.html).
- `ship.glb` — `Ship_Small.gltf`, from Quaternius's
  [Pirate Kit](https://quaternius.com/packs/piratekit.html).

The Apollo-specific model comes from NASA's free 3D resource catalog:

- `apollo-lunar-module.glb` — derived from NASA's
  [Apollo Lunar Module](https://github.com/nasa/NASA-3D-Resources/tree/master/3D%20Models/Apollo%20Lunar%20Module).
  The local copy removes inert exporter tracks, reduces the mesh for globe-scale
  display, removes source textures in favor of the app's matte palette, and uses
  decoder-free mesh quantization.
  NASA media is used under the
  [NASA media usage guidelines](https://www.nasa.gov/nasa-brand-center/images-and-media/).
  NASA does not endorse this project.

The following models are available under
[CC BY 3.0](https://creativecommons.org/licenses/by/3.0/):

- `wave.glb` — [Wave](https://poly.pizza/m/6mpwUZqCgzy) by Poly by Google.
- `iceberg.glb` — [Iceberg](https://poly.pizza/m/8sqTOfIjWml) by Poly by Google.
- `cell.glb` — [White blood cell](https://poly.pizza/m/aoZ4DjiO35h) by Poly by Google.
- `industry.glb` — [Factory](https://poly.pizza/m/fCiJW5Qdgbf) by Poly by Google.
- `orbital.glb` — [Satellite](https://poly.pizza/m/fmYHY1leH_P) by Poly by Google.
- `ruins.glb` — [Ruin](https://poly.pizza/m/6eGK7_Kbswf) by nha pham.
