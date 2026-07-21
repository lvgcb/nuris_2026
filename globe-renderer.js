(() => {
  "use strict";

  const THREE = window.THREE;
  const DEG = Math.PI / 180;
  const GENERIC_EVENT_MARKER_LIMIT = 8;
  const GENERIC_EVENT_ROUTE_LIMIT = 6;
  const GENERIC_EVENT_ROUTE_STEPS = 48;
  const GENERIC_EVENT_TUBE_SIDES = 6;
  const HISTORICAL_BACKGROUND_LIMIT = 24;
  const HISTORICAL_BACKGROUND_MODES = Object.freeze([
    "planetary",
    "emergence",
    "network",
    "movement",
    "crisis",
    "system",
  ]);
  const HISTORICAL_BACKGROUND_PRESENCE_LEVELS = Object.freeze([
    0.16,
    0.32,
    0.52,
    0.74,
    1,
  ]);
  const CHOREOGRAPHY_ACTOR_LIMIT = 18;
  const CHOREOGRAPHY_MODEL_SCALE = 1.2;
  const CHOREOGRAPHY_GOLDEN_ANGLE =
    Math.PI * (3 - Math.sqrt(5));
  const CHOREOGRAPHY_HUMAN_SCENES = new Set([
    "population_emergence",
    "population_flow",
  ]);
  const CHOREOGRAPHY_EVENT_MODEL_VARIANTS = Object.freeze({
    "T3-079": Object.freeze({
      modelKey: "saturn_v",
      actorLimit: 2,
    }),
  });
  const CHOREOGRAPHY_SCENE_PROFILES = Object.freeze({
    planetary_fragments: Object.freeze({
      form: "fragment",
      placement: "global",
    }),
    tectonic_assembly: Object.freeze({
      form: "plate",
      placement: "global",
    }),
    ocean_spread: Object.freeze({
      form: "plate",
      placement: "global",
    }),
    ice_advance: Object.freeze({
      form: "field",
      placement: "site",
    }),
    climate_shift: Object.freeze({
      form: "field",
      placement: "global",
    }),
    cell_colony: Object.freeze({
      form: "cell",
      placement: "site",
    }),
    biosphere_growth: Object.freeze({
      form: "growth",
      placement: "site",
    }),
    population_emergence: Object.freeze({
      form: "population",
      placement: "site",
    }),
    material_culture: Object.freeze({
      form: "artifact",
      placement: "site",
    }),
    exchange_network: Object.freeze({
      form: "node",
      placement: "route",
    }),
    knowledge_diffusion: Object.freeze({
      form: "signal",
      placement: "route",
    }),
    maritime_exchange: Object.freeze({
      form: "carrier",
      placement: "route",
    }),
    orbital_system: Object.freeze({
      form: "orbital",
      placement: "orbit",
    }),
    population_flow: Object.freeze({
      form: "population",
      placement: "route",
    }),
    settlement_growth: Object.freeze({
      form: "settlement",
      placement: "site",
    }),
    agricultural_spread: Object.freeze({
      form: "agriculture",
      placement: "site",
    }),
    industrial_rise: Object.freeze({
      form: "industry",
      placement: "site",
    }),
    institutional_assembly: Object.freeze({
      form: "institution",
      placement: "mixed",
    }),
    system_contraction: Object.freeze({
      form: "contraction",
      placement: "site",
    }),
    epidemic_response: Object.freeze({
      form: "response",
      placement: "site",
    }),
    settlement_damage: Object.freeze({
      form: "damage",
      placement: "site",
    }),
  });
  const GENERIC_EVENT_TONES = Object.freeze({
    cool: Object.freeze({
      core: 0xc7e2ed,
      halo: 0x79aabd,
      route: 0xa6cad5,
    }),
    gold: Object.freeze({
      core: 0xf1d9a0,
      halo: 0xd2aa61,
      route: 0xe0c487,
    }),
    ash: Object.freeze({
      core: 0xc4a48e,
      halo: 0xa57762,
      route: 0xbc927b,
    }),
    neutral: Object.freeze({
      core: 0xe0e6e9,
      halo: 0x9eacb2,
      route: 0xc1cbd0,
    }),
  });
  const WAR_THEATER_FALLBACK = Object.freeze([
    Object.freeze([21.0122, 52.2297]),
    Object.freeze([44.514, 48.708]),
    Object.freeze([118.78, 32.06]),
    Object.freeze([-177.38, 28.21]),
    Object.freeze([-30, 45]),
    Object.freeze([28.95, 30.83]),
  ]);
  const EMPTY_WAR_THEATERS = Object.freeze(
    Array.from({ length: 6 }, () => Object.freeze([0, 0])),
  );
  const WAR_MISSILE_FALLBACK = Object.freeze([
    Object.freeze([4.377, 52.131, -0.2641, 51.4821]),
    Object.freeze([6.312, 52.512, 4.4025, 51.2194]),
  ]);
  const GLOBAL_MOVEMENT_ROUTES = Object.freeze([
    Object.freeze([-142, 34, -28, 14]),
    Object.freeze([142, 34, 28, 14]),
    Object.freeze([-142, -34, -28, -14]),
    Object.freeze([142, -34, 28, -14]),
  ]);

  const BACKGROUND_VERTEX_SHADER = `
    varying vec2 vUv;

    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `;

  const BACKGROUND_FRAGMENT_SHADER = `
    precision highp float;

    uniform vec2 uResolution;
    uniform float uTime;
    uniform float uMotion;
    uniform float uStarOffset;

    const float TAU = 6.283185307179586;

    float hash21(vec2 point) {
      vec3 value = fract(vec3(point.xyx) * vec3(0.1031, 0.1030, 0.0973));
      value += dot(value, value.yzx + 33.33);
      return fract((value.x + value.y) * value.z);
    }

    float starLayer(vec2 fragment, float cellSize, float threshold) {
      vec2 grid = fragment / cellSize;
      vec2 cell = floor(grid);
      vec2 local = fract(grid) - 0.5;
      float seed = hash21(cell);
      vec2 offset = vec2(
        hash21(cell + vec2(17.1, 9.2)),
        hash21(cell + vec2(3.7, 41.8))
      ) - 0.5;
      float radius = mix(0.018, 0.055, hash21(cell + 13.7));
      float distanceToStar = length(local - offset * 0.76);
      float point = 1.0 - smoothstep(radius, radius + 0.026, distanceToStar);
      float twinkle = 0.82 + 0.18 * sin(uTime * 0.72 + seed * TAU);
      return point * step(threshold, seed) * mix(1.0, twinkle, uMotion);
    }

    void main() {
      vec2 fragment = gl_FragCoord.xy;
      vec2 normalizedScreen = fragment / uResolution;
      float vignette =
        1.0 - smoothstep(0.18, 0.94, length(normalizedScreen - 0.5));
      vec3 color = vec3(0.0028, 0.0048, 0.0075);
      color += vec3(0.003, 0.007, 0.012) * vignette;

      vec2 nearStarFragment = fragment - vec2(uStarOffset, 0.0);
      vec2 farStarFragment = fragment - vec2(uStarOffset * 0.55, 0.0);
      float smallStars = starLayer(nearStarFragment, 25.0, 0.944);
      float distantStars =
        starLayer(farStarFragment + vec2(83.0, 29.0), 47.0, 0.965);
      color += vec3(0.64, 0.69, 0.74) * smallStars;
      color += vec3(0.34, 0.40, 0.47) * distantStars;

      gl_FragColor = vec4(color, 1.0);
    }
  `;

  const EARTH_VERTEX_SHADER = `
    varying vec3 vGeographicNormal;
    varying vec3 vSurfaceNormal;
    varying vec3 vWorldPosition;

    void main() {
      vec4 worldPosition = modelMatrix * vec4(position, 1.0);
      vGeographicNormal = normalize(normal);
      vSurfaceNormal = normalize(mat3(modelMatrix) * normal);
      vWorldPosition = worldPosition.xyz;
      gl_Position = projectionMatrix * viewMatrix * worldPosition;
    }
  `;

  const EARTH_FRAGMENT_SHADER = `
    precision highp float;

    uniform float uProgress;
    uniform float uMotion;
    uniform sampler2D uDayTexture;
    uniform sampler2D uNightTexture;
    uniform sampler2D uContinentAtlas;
    uniform float uContinentPhase;
    uniform vec2 uEventAnchor;
    uniform vec4 uEventState;
    uniform float uEventKind;
    uniform vec4 uWarTheatersA;
    uniform vec4 uWarTheatersB;
    uniform vec4 uWarTheatersC;
    uniform vec3 uSunDirection;

    varying vec3 vGeographicNormal;
    varying vec3 vSurfaceNormal;
    varying vec3 vWorldPosition;

    const float PI = 3.141592653589793;
    const float TAU = 6.283185307179586;

    float crustField(vec3 normal, float scale, vec3 offset) {
      vec3 point = normal * scale + offset;
      float first = sin(
        dot(point, vec3(1.37, 2.11, -1.73)) +
        sin(dot(point, vec3(-2.41, 0.73, 1.91))) * 1.35
      );
      float second = sin(
        dot(point, vec3(-1.13, 1.87, 2.47)) * 1.31 +
        first * 0.72
      );
      float third = sin(
        dot(point, vec3(0.61, -2.83, 1.47)) * 1.67 +
        second * 0.81
      );
      return clamp(
        0.5 + first * 0.19 + second * 0.17 + third * 0.14,
        0.0,
        1.0
      );
    }

    float smoother(float value) {
      value = clamp(value, 0.0, 1.0);
      return value * value * value *
        (value * (value * 6.0 - 15.0) + 10.0);
    }

    vec4 sampleContinentFrame(vec2 sphereUv, float frame) {
      const vec2 tile = vec2(512.0, 256.0);
      const vec2 atlas = vec2(2048.0, 1024.0);
      float column = mod(frame, 4.0);
      float row = floor(frame / 4.0);
      vec2 local = vec2(fract(sphereUv.x), 1.0 - sphereUv.y);
      vec2 pixel =
        vec2(column * tile.x, row * tile.y) +
        vec2(1.0) +
        local * (tile - vec2(2.0));
      return texture2D(uContinentAtlas, pixel / atlas);
    }

    float sampleContinents(vec2 sphereUv) {
      float phase = clamp(uContinentPhase, 0.0, 15.0);
      float first = floor(phase);
      float second = min(first + 1.0, 15.0);
      float blend = smoother(fract(phase));
      return mix(
        sampleContinentFrame(sphereUv, first).r,
        sampleContinentFrame(sphereUv, second).r,
        blend
      );
    }

    vec3 geographicDirection(vec2 coordinate) {
      return vec3(
        sin(coordinate.x) * cos(coordinate.y),
        sin(coordinate.y),
        cos(coordinate.x) * cos(coordinate.y)
      );
    }

    float theaterShadow(vec3 normal, vec2 coordinate, float radius) {
      float alignment = clamp(
        dot(normal, geographicDirection(coordinate)),
        -1.0,
        1.0
      );
      return smoothstep(cos(radius), cos(radius * 0.34), alignment);
    }

    vec3 toLinear(vec3 color) {
      return pow(max(color, vec3(0.0)), vec3(2.2));
    }

    vec3 toDisplay(vec3 color) {
      color = color / (color + vec3(1.0));
      return pow(max(color, vec3(0.0)), vec3(1.0 / 2.2));
    }

    void main() {
      vec3 geographicNormal = normalize(vGeographicNormal);
      vec3 surfaceNormal = normalize(vSurfaceNormal);
      vec3 viewDirection = normalize(cameraPosition - vWorldPosition);
      float facingViewer = max(dot(surfaceNormal, viewDirection), 0.0);

      vec2 surfaceUv = vec2(
        atan(geographicNormal.x, geographicNormal.z) / TAU + 0.5,
        asin(clamp(geographicNormal.y, -1.0, 1.0)) / PI + 0.5
      );

      vec3 daySample = texture2D(uDayTexture, surfaceUv).rgb;
      vec3 dayLinear = toLinear(daySample);
      vec3 nightSample = texture2D(uNightTexture, surfaceUv).rgb;
      vec3 nightLinear = toLinear(nightSample);

      float modernAtmosphere = smoothstep(0.10, 0.34, uProgress);
      float atmosphereStrength = mix(0.34, 1.0, modernAtmosphere);
      vec3 atmosphereColor = mix(
        vec3(0.82, 0.19, 0.025),
        vec3(0.055, 0.31, 0.92),
        modernAtmosphere
      );
      vec3 halfDirection = normalize(uSunDirection + viewDirection);
      float sunFacing = dot(surfaceNormal, uSunDirection);
      float diffuse = max(sunFacing, 0.0);
      float softLight = 0.045 + diffuse * 1.15;

      float surfaceLuma = dot(daySample, vec3(0.2126, 0.7152, 0.0722));
      float blueExcess = daySample.b - max(daySample.r, daySample.g) * 0.72;
      float darkSurface = 1.0 - smoothstep(0.12, 0.34, surfaceLuma);
      float textureOceanMask =
        smoothstep(0.012, 0.10, blueExcess) * darkSurface;
      float modernLandMask = 1.0 - textureOceanMask;

      float coastNoise = crustField(
        geographicNormal,
        17.0,
        vec3(0.23, 0.79, 0.41)
      );
      float shelfNoise = crustField(
        geographicNormal,
        23.0,
        vec3(0.71, 0.19, 0.53)
      );
      vec2 formationUv = surfaceUv + vec2(
        coastNoise - 0.5,
        shelfNoise - 0.5
      ) * 0.0045;
      formationUv.x = fract(formationUv.x);
      formationUv.y = clamp(formationUv.y, 0.002, 0.998);

      float stableCrust = smoother((uProgress - 0.12) / 0.10);
      float atlasLandMask =
        smoothstep(0.12, 0.88, sampleContinents(formationUv)) *
        stableCrust;
      float modernBlend = smoother((uProgress - 0.69) / 0.08);
      float surfaceLandMask = mix(
        atlasLandMask,
        modernLandMask,
        modernBlend
      );
      float surfaceOceanMask = 1.0 - surfaceLandMask;
      float oceanFormation = smoother((uProgress - 0.10) / 0.13);

      float terrain = crustField(
        geographicNormal,
        10.5,
        vec3(0.43, 0.17, 0.71)
      );
      float terrainDetail = crustField(
        geographicNormal,
        27.0,
        vec3(0.11, 0.61, 0.37)
      );
      vec3 drySeaFloor =
        vec3(0.026, 0.014, 0.008) *
        (0.66 + terrain * 0.58);
      vec3 ancientOcean =
        vec3(0.004, 0.026, 0.072) *
        (0.70 + terrain * 0.25 + terrainDetail * 0.12);
      vec3 earlySurface = mix(
        drySeaFloor,
        ancientOcean,
        oceanFormation
      );
      vec3 mineralLand =
        vec3(0.13, 0.072, 0.036) *
        (0.58 + terrain * 0.72 + terrainDetail * 0.18);
      vec3 livingLand =
        vec3(0.032, 0.12, 0.042) *
        (0.62 + terrain * 0.60 + terrainDetail * 0.16);
      float terrestrialLife = smoother((uProgress - 0.50) / 0.15);
      float moisture = clamp(
        terrain * 0.70 +
        terrainDetail * 0.38 -
        abs(geographicNormal.y) * 0.12,
        0.0,
        1.0
      );
      float vegetationCover =
        terrestrialLife * (0.20 + moisture * 0.48);
      vec3 historicalLand = mix(
        mineralLand,
        livingLand,
        vegetationCover
      );
      vec3 formedSurface = mix(
        earlySurface,
        historicalLand,
        surfaceLandMask
      );
      vec3 historicalSurface = mix(
        formedSurface,
        dayLinear,
        modernBlend
      );

      float cooledSurface = smoothstep(0.07, 0.20, uProgress);
      vec3 albedo = historicalSurface;
      float lavaEmission = 0.0;
      if (uProgress < 0.22) {
        float plateNoise = crustField(
          geographicNormal,
          3.2,
          vec3(0.17, 0.41, 0.73)
        );
        float detailNoise = crustField(
          geographicNormal,
          13.5,
          vec3(0.62, 0.29, 0.11) + plateNoise * 0.13
        );
        float breakupNoise = crustField(
          geographicNormal,
          7.1,
          vec3(0.31, 0.87, 0.52)
        );
        float ridge = 1.0 - abs(detailNoise * 2.0 - 1.0);
        float lavaCracks =
          smoothstep(0.975, 0.997, ridge) *
          smoothstep(0.42, 0.80, breakupNoise) *
          (0.22 + plateNoise * 0.78);
        float lavaPools =
          smoothstep(0.68, 0.90, plateNoise) *
          smoothstep(0.48, 0.76, breakupNoise) *
          0.52;
        float lava = clamp(lavaCracks + lavaPools, 0.0, 1.0);
        vec3 basalt =
          vec3(0.018, 0.0065, 0.003) *
          (0.58 + plateNoise * 0.52 + detailNoise * 0.20);
        vec3 moltenSurface = mix(
          basalt,
          vec3(2.1, 0.14, 0.003),
          lava
        );
        lavaEmission = lava * (1.0 - cooledSurface);
        albedo = mix(moltenSurface, historicalSurface, cooledSurface);
      }

      vec3 color =
        albedo * softLight +
        vec3(1.35, 0.08, 0.001) * lavaEmission * 0.42;

      float specular = pow(
        max(dot(surfaceNormal, halfDirection), 0.0),
        220.0
      );
      specular *=
        surfaceOceanMask *
        smoothstep(-0.02, 0.16, sunFacing) *
        cooledSurface;
      color += vec3(0.72, 0.84, 1.0) * specular * 0.18;

      float impactGate =
        1.0 - step(0.5, abs(uEventKind - 1.0));
      vec3 eventDirection = geographicDirection(uEventAnchor);
      float eventDistance = acos(clamp(
        dot(geographicNormal, eventDirection),
        -1.0,
        1.0
      ));
      float eventPresence = uEventState.x * impactGate;
      float eventFlash = uEventState.y * impactGate;
      float eventShockPhase = uEventState.z;
      float eventAftermath = uEventState.w * uMotion * impactGate;
      float siteGlow =
        1.0 - smoothstep(0.008, 0.052, eventDistance);
      float ringEntrance = smoothstep(0.035, 0.22, eventShockPhase);
      float innerRingRadius = mix(0.025, 0.445, eventShockPhase);
      float outerRingRadius = mix(0.020, 0.740, eventShockPhase);
      float innerRing =
        1.0 -
        smoothstep(
          0.003,
          0.010,
          abs(eventDistance - innerRingRadius)
        );
      float innerRingHaze =
        1.0 -
        smoothstep(
          0.010,
          0.038,
          abs(eventDistance - innerRingRadius)
        );
      float outerRing =
        1.0 -
        smoothstep(
          0.004,
          0.014,
          abs(eventDistance - outerRingRadius)
        );
      float outerRingHaze =
        1.0 -
        smoothstep(
          0.014,
          0.052,
          abs(eventDistance - outerRingRadius)
        );
      float shock =
        (
          innerRing * 0.25 +
          innerRingHaze * 0.035 +
          outerRing * 0.08 +
          outerRingHaze * 0.012
        ) *
        eventPresence *
        ringEntrance *
        uMotion;

      color = mix(
        color,
        color * vec3(0.47, 0.45, 0.42),
        eventAftermath * 0.34
      );
      color +=
        vec3(1.08, 0.38, 0.028) *
        (
          siteGlow * (eventFlash * 1.22 + eventPresence * 0.10) +
          shock
        );

      float warGate =
        1.0 - step(0.5, abs(uEventKind - 2.0));
      float warPresence = uEventState.x * warGate;
      float warYearPhase = clamp(uEventState.z, 0.0, 1.0);
      float damageGrowth = smoother(warYearPhase / 0.86);
      float warRadius = mix(0.035, 0.125, damageGrowth);
      float warTheaters = max(
        max(
          max(
            theaterShadow(
              geographicNormal,
              uWarTheatersA.xy,
              warRadius
            ),
            theaterShadow(
              geographicNormal,
              uWarTheatersA.zw,
              warRadius
            )
          ),
          max(
            theaterShadow(
              geographicNormal,
              uWarTheatersB.xy,
              warRadius
            ),
            theaterShadow(
              geographicNormal,
              uWarTheatersB.zw,
              warRadius
            )
          )
        ),
        max(
          theaterShadow(
            geographicNormal,
            uWarTheatersC.xy,
            warRadius
          ),
          theaterShadow(
            geographicNormal,
            uWarTheatersC.zw,
            warRadius
          )
        )
      );
      float warLuma = dot(
        color,
        vec3(0.2126, 0.7152, 0.0722)
      );
      vec3 warAsh =
        vec3(warLuma) * vec3(0.90, 0.93, 0.98);
      color = mix(
        color,
        warAsh,
        warPresence * 0.18
      );
      color *= 1.0 - warPresence * 0.035;

      float damageNoise = terrainDetail;
      float damageDetail = terrain;
      float scorchField =
        warTheaters *
        (0.48 + damageNoise * 0.54 + damageDetail * 0.22);
      float scorchedLand =
        smoothstep(0.19, 0.67, scorchField) *
        modernLandMask *
        damageGrowth;
      float fissures =
        smoothstep(0.86, 0.96, damageDetail) *
        scorchedLand;
      vec3 charredTerrain =
        vec3(0.011, 0.0075, 0.0055) *
        (0.72 + damageNoise * 0.34);
      color = mix(
        color,
        charredTerrain,
        scorchedLand * warPresence * 0.78
      );
      color *= 1.0 - fissures * warPresence * 0.24;

      float nightLuma = dot(
        nightSample,
        vec3(0.2126, 0.7152, 0.0722)
      );
      float warmth =
        max(nightSample.r, nightSample.g) - nightSample.b * 0.82;
      float lightMask =
        smoothstep(0.028, 0.30, nightLuma) *
        smoothstep(-0.015, 0.11, warmth);
      float humanPresence = smoothstep(0.90, 0.995, uProgress);
      float nightSide =
        1.0 - smoothstep(-0.20, 0.10, sunFacing);
      vec3 cityLight = mix(
        vec3(1.0, 0.48, 0.12),
        vec3(1.0, 0.82, 0.46),
        clamp(nightLuma * 3.2, 0.0, 1.0)
      );
      color +=
        cityLight * lightMask * nightSide * humanPresence * 1.8;
      color +=
        nightLinear * lightMask * nightSide * humanPresence * 0.38;

      float fresnel = pow(1.0 - facingViewer, 3.4);
      float sunlitAir =
        0.18 + 0.82 * smoothstep(-0.38, 0.45, sunFacing);
      color +=
        atmosphereColor *
        fresnel *
        sunlitAir *
        0.11 *
        atmosphereStrength;

      float limbShadow = smoothstep(0.0, 0.16, facingViewer);
      color *= mix(0.62, 1.0, limbShadow);

      gl_FragColor = vec4(toDisplay(color), 1.0);
    }
  `;

  const ATMOSPHERE_VERTEX_SHADER = `
    varying vec3 vSurfaceNormal;
    varying vec3 vWorldPosition;

    void main() {
      vec4 worldPosition = modelMatrix * vec4(position, 1.0);
      vSurfaceNormal = normalize(mat3(modelMatrix) * normal);
      vWorldPosition = worldPosition.xyz;
      gl_Position = projectionMatrix * viewMatrix * worldPosition;
    }
  `;

  const ATMOSPHERE_FRAGMENT_SHADER = `
    precision highp float;

    uniform float uProgress;
    uniform vec3 uSunDirection;

    varying vec3 vSurfaceNormal;
    varying vec3 vWorldPosition;

    void main() {
      vec3 normal = normalize(vSurfaceNormal);
      vec3 viewDirection = normalize(cameraPosition - vWorldPosition);
      float viewFacing = max(dot(normal, viewDirection), 0.0);
      float rim = pow(1.0 - viewFacing, 4.2);
      float sunFacing = dot(normal, uSunDirection);
      float sunlight =
        0.12 + 0.88 * smoothstep(-0.40, 0.46, sunFacing);
      float modernAtmosphere = smoothstep(0.10, 0.34, uProgress);
      vec3 color = mix(
        vec3(0.82, 0.19, 0.025),
        vec3(0.055, 0.31, 0.92),
        modernAtmosphere
      );
      float strength = mix(0.34, 1.0, modernAtmosphere);
      float alpha = rim * sunlight * strength * 0.34;
      gl_FragColor = vec4(color * alpha, alpha);
    }
  `;

  function createSolidTexture(pixel) {
    const texture = new THREE.DataTexture(
      new Uint8Array(pixel),
      1,
      1,
      THREE.RGBAFormat,
    );
    texture.colorSpace = THREE.NoColorSpace;
    texture.needsUpdate = true;
    return texture;
  }

  function createOrbitGeometry(start = 0, end = Math.PI * 2) {
    const points = [];
    const steps = Math.max(12, Math.ceil(160 * ((end - start) / (Math.PI * 2))));
    for (let index = 0; index <= steps; index += 1) {
      const angle = start + ((end - start) * index) / steps;
      points.push(
        new THREE.Vector3(
          Math.cos(angle) * 1.32,
          Math.sin(angle) * 0.26,
          -1.08,
        ),
      );
    }
    return new THREE.BufferGeometry().setFromPoints(points);
  }

  function createEventVolumeMaterial(
    color = GENERIC_EVENT_TONES.neutral.core,
    emissiveIntensity = 0.24,
  ) {
    return new THREE.MeshPhongMaterial({
      color,
      emissive: color,
      emissiveIntensity,
      specular: 0x9babb2,
      shininess: 54,
      transparent: true,
      opacity: 0,
      depthTest: true,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
  }

  function setEventVolumeColor(material, color) {
    material.color.setHex(color);
    material.emissive.setHex(color);
  }

  function choreographyUnit(eventId, actorIndex, salt = 0) {
    const source = `${eventId || "event"}:${actorIndex}:${salt}`;
    let hash = 2166136261;
    for (let index = 0; index < source.length; index += 1) {
      hash ^= source.charCodeAt(index);
      hash = Math.imul(hash, 16777619);
    }
    return (hash >>> 0) / 4294967295;
  }

  function choreographyActorPhase(
    phase,
    actorIndex,
    actorCount,
    stagger,
  ) {
    const sequence = actorCount > 1
      ? actorIndex / (actorCount - 1)
      : 0;
    const start = sequence * clampNumber(stagger, 0.08, 0.6);
    const duration = Math.max(0.28, 0.82 - stagger * 0.42);
    return smootherstepNumber(
      start,
      Math.min(1, start + duration),
      phase,
    );
  }

  function prepareChoreographyHumanGeometry(geometry) {
    const cachedRig = geometry.userData.choreographyHumanRig;
    if (cachedRig) return cachedRig;

    geometry.computeBoundingBox();
    const bounds = geometry.boundingBox;
    const height = Math.max(
      Number.EPSILON,
      bounds.max.z - bounds.min.z,
    );
    const rig = Object.freeze({
      height,
      hipZ: bounds.min.z + height * 0.47,
      kneeZ: bounds.min.z + height * 0.245,
      ankleZ: bounds.min.z + height * 0.055,
      shoulderZ: bounds.min.z + height * 0.69,
      neckZ: bounds.min.z + height * 0.82,
      legX: height * 0.055,
      shoulderX: height * 0.09,
      elbowX: height * 0.24,
      jointBlend: height * 0.035,
    });
    const position = geometry.getAttribute("position");
    const skinIndices = [];
    const skinWeights = [];
    const assign = (first, second = first, secondWeight = 0) => {
      const blend = clampNumber(secondWeight, 0, 1);
      skinIndices.push(first, second, 0, 0);
      skinWeights.push(1 - blend, blend, 0, 0);
    };

    for (let index = 0; index < position.count; index += 1) {
      const x = position.getX(index);
      const z = position.getZ(index);
      const absoluteX = Math.abs(x);
      const left = x < 0;
      const arm =
        z > rig.hipZ * 0.96 &&
        z < rig.neckZ &&
        absoluteX > rig.shoulderX * 0.82;

      if (arm) {
        const upperArm = left ? 9 : 11;
        const lowerArm = left ? 10 : 12;
        if (absoluteX < rig.shoulderX + rig.jointBlend) {
          const armWeight =
            (
              absoluteX -
              (rig.shoulderX - rig.jointBlend)
            ) /
            (rig.jointBlend * 2);
          assign(1, upperArm, armWeight);
        } else {
          const lowerWeight =
            (
              absoluteX -
              (rig.elbowX - rig.jointBlend)
            ) /
            (rig.jointBlend * 2);
          assign(upperArm, lowerArm, lowerWeight);
        }
      } else if (z < rig.hipZ) {
        const upperLeg = left ? 3 : 6;
        const lowerLeg = left ? 4 : 7;
        const foot = left ? 5 : 8;
        if (z > rig.hipZ - rig.jointBlend * 2) {
          const legWeight =
            (rig.hipZ - z) /
            (rig.jointBlend * 2);
          assign(0, upperLeg, legWeight);
        } else if (z < rig.ankleZ + rig.jointBlend) {
          const footWeight =
            (
              rig.ankleZ + rig.jointBlend - z
            ) /
            (rig.jointBlend * 2);
          assign(lowerLeg, foot, footWeight);
        } else {
          const lowerWeight =
            (
              rig.kneeZ + rig.jointBlend - z
            ) /
            (rig.jointBlend * 2);
          assign(upperLeg, lowerLeg, lowerWeight);
        }
      } else if (z > rig.neckZ - rig.jointBlend) {
        const headWeight =
          (
            z - (rig.neckZ - rig.jointBlend)
          ) /
          (rig.jointBlend * 2);
        assign(1, 2, headWeight);
      } else {
        const spineWeight =
          (z - rig.hipZ) /
          Math.max(Number.EPSILON, rig.shoulderZ - rig.hipZ);
        assign(0, 1, spineWeight);
      }
    }

    geometry.setAttribute(
      "skinIndex",
      new THREE.Uint16BufferAttribute(skinIndices, 4),
    );
    geometry.setAttribute(
      "skinWeight",
      new THREE.Float32BufferAttribute(skinWeights, 4),
    );
    geometry.userData.choreographyHumanRig = rig;
    return rig;
  }

  function poseChoreographyHumanRig(model, cycle, strength) {
    const humanRig = model.userData.choreographyHumanRig;
    if (!humanRig) return;
    const { bones, dimensions } = humanRig;
    const gaitStrength = clampNumber(strength, 0, 1);
    const angle = cycle * Math.PI * 2;
    const gait = Math.sin(angle);
    const lift = Math.abs(Math.cos(angle));

    bones.pelvis.position.z =
      dimensions.hipZ +
      lift * dimensions.height * 0.008 * gaitStrength;
    bones.pelvis.rotation.set(0, 0, gait * 0.025 * gaitStrength);
    bones.spine.rotation.set(0, 0, -gait * 0.04 * gaitStrength);
    bones.head.rotation.set(0, 0, gait * 0.018 * gaitStrength);

    bones.leftUpperLeg.rotation.set(gait * 0.58 * gaitStrength, 0, 0);
    bones.rightUpperLeg.rotation.set(-gait * 0.58 * gaitStrength, 0, 0);
    bones.leftLowerLeg.rotation.set(
      -Math.max(0, -gait) * 0.76 * gaitStrength,
      0,
      0,
    );
    bones.rightLowerLeg.rotation.set(
      -Math.max(0, gait) * 0.76 * gaitStrength,
      0,
      0,
    );
    bones.leftFoot.rotation.set(
      Math.max(0, -gait) * 0.22 * gaitStrength,
      0,
      0,
    );
    bones.rightFoot.rotation.set(
      Math.max(0, gait) * 0.22 * gaitStrength,
      0,
      0,
    );

    bones.leftUpperArm.rotation.set(
      -gait * 0.46 * gaitStrength,
      -Math.PI * 0.5,
      0,
      "XYZ",
    );
    bones.rightUpperArm.rotation.set(
      gait * 0.46 * gaitStrength,
      Math.PI * 0.5,
      0,
      "XYZ",
    );
    bones.leftLowerArm.rotation.set(0, 0, 0);
    bones.rightLowerArm.rotation.set(0, 0, 0);
  }

  function createChoreographyHumanRig(geometry, material) {
    const dimensions = prepareChoreographyHumanGeometry(geometry);
    const bone = (name) => {
      const result = new THREE.Bone();
      result.name = `choreography-human-${name}`;
      return result;
    };
    const bones = {
      pelvis: bone("pelvis"),
      spine: bone("spine"),
      head: bone("head"),
      leftUpperLeg: bone("left-upper-leg"),
      leftLowerLeg: bone("left-lower-leg"),
      leftFoot: bone("left-foot"),
      rightUpperLeg: bone("right-upper-leg"),
      rightLowerLeg: bone("right-lower-leg"),
      rightFoot: bone("right-foot"),
      leftUpperArm: bone("left-upper-arm"),
      leftLowerArm: bone("left-lower-arm"),
      rightUpperArm: bone("right-upper-arm"),
      rightLowerArm: bone("right-lower-arm"),
    };

    bones.pelvis.position.z = dimensions.hipZ;
    bones.spine.position.z = dimensions.shoulderZ - dimensions.hipZ;
    bones.head.position.z = dimensions.neckZ - dimensions.shoulderZ;
    for (const side of [-1, 1]) {
      const prefix = side < 0 ? "left" : "right";
      const upperLeg = bones[`${prefix}UpperLeg`];
      const lowerLeg = bones[`${prefix}LowerLeg`];
      const foot = bones[`${prefix}Foot`];
      upperLeg.position.x = side * dimensions.legX;
      lowerLeg.position.z = dimensions.kneeZ - dimensions.hipZ;
      foot.position.z = dimensions.ankleZ - dimensions.kneeZ;
      upperLeg.add(lowerLeg);
      lowerLeg.add(foot);
      bones.pelvis.add(upperLeg);

      const upperArm = bones[`${prefix}UpperArm`];
      const lowerArm = bones[`${prefix}LowerArm`];
      upperArm.position.x = side * dimensions.shoulderX;
      lowerArm.position.x =
        side * (dimensions.elbowX - dimensions.shoulderX);
      upperArm.add(lowerArm);
      bones.spine.add(upperArm);
    }
    bones.pelvis.add(bones.spine);
    bones.spine.add(bones.head);

    const orderedBones = [
      bones.pelvis,
      bones.spine,
      bones.head,
      bones.leftUpperLeg,
      bones.leftLowerLeg,
      bones.leftFoot,
      bones.rightUpperLeg,
      bones.rightLowerLeg,
      bones.rightFoot,
      bones.leftUpperArm,
      bones.leftLowerArm,
      bones.rightUpperArm,
      bones.rightLowerArm,
    ];
    const model = new THREE.SkinnedMesh(geometry, material);
    model.add(bones.pelvis);
    model.bind(new THREE.Skeleton(orderedBones));
    model.frustumCulled = false;
    model.userData.choreographyBaseRotationZ = Math.PI * 0.5;
    model.userData.choreographyHumanRig = {
      bones,
      dimensions,
    };
    poseChoreographyHumanRig(model, 0, 0);
    return model;
  }

  function positionUnitBeam(mesh, start, end) {
    const startPoint = new THREE.Vector3(...start);
    const endPoint = new THREE.Vector3(...end);
    const direction = endPoint.clone().sub(startPoint);
    const length = direction.length();
    mesh.position
      .copy(startPoint)
      .add(endPoint)
      .multiplyScalar(0.5);
    mesh.quaternion.setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      direction.normalize(),
    );
    mesh.scale.set(1, length, 1);
  }

  function clampNumber(value, minimum, maximum) {
    return Math.min(maximum, Math.max(minimum, value));
  }

  function smoothstepNumber(edge0, edge1, value) {
    const amount = clampNumber((value - edge0) / (edge1 - edge0), 0, 1);
    return amount * amount * (3 - 2 * amount);
  }

  function smootherstepNumber(edge0, edge1, value) {
    const amount = clampNumber((value - edge0) / (edge1 - edge0), 0, 1);
    return amount * amount * amount *
      (amount * (amount * 6 - 15) + 10);
  }

  function geographicVector(longitude, latitude) {
    const lon = longitude * DEG;
    const lat = latitude * DEG;
    const cosLat = Math.cos(lat);
    return new THREE.Vector3(
      Math.sin(lon) * cosLat,
      Math.sin(lat),
      Math.cos(lon) * cosLat,
    );
  }

  function greatCircleVector(start, end, amount, elevation = 1.018) {
    const angle = Math.acos(
      clampNumber(start.dot(end), -1, 1),
    );
    const sinAngle = Math.sin(angle);
    const point = new THREE.Vector3();

    if (sinAngle > 0.0001) {
      const firstWeight =
        Math.sin((1 - amount) * angle) / sinAngle;
      const secondWeight =
        Math.sin(amount * angle) / sinAngle;
      point
        .copy(start)
        .multiplyScalar(firstWeight)
        .addScaledVector(end, secondWeight);
    } else {
      point.copy(start).lerp(end, amount);
    }

    return point
      .normalize()
      .multiplyScalar(
        elevation + Math.sin(amount * Math.PI) * 0.038,
      );
  }

  function createWarMissileCurve(route) {
    const start = geographicVector(route[0], route[1]);
    const end = geographicVector(route[2], route[3]);
    const points = [];
    const steps = 36;

    for (let index = 0; index <= steps; index += 1) {
      const amount = index / steps;
      const elevation = 1.018 + Math.sin(amount * Math.PI) * 0.025;
      points.push(
        start.clone()
          .lerp(end, amount)
          .normalize()
          .multiplyScalar(elevation),
      );
    }

    return new THREE.CatmullRomCurve3(
      points,
      false,
      "centripetal",
      0.5,
    );
  }

  class ThreeWorldRenderer {
    constructor(canvas) {
      this.canvas = canvas;
      this.width = 1;
      this.height = 1;
      this.pixelRatio = 1;
      this.lost = false;
      this.disposables = [];
      this.loadedTextures = [];
      this.missileAxis = new THREE.Vector3(0, 1, 0);
      this.eventRaycaster = new THREE.Raycaster();
      this.eventPointer = new THREE.Vector2();

      this.onContextLost = (event) => {
        event.preventDefault();
        this.lost = true;
      };
      this.onContextRestored = () => {
        this.lost = false;
      };
      canvas.addEventListener("webglcontextlost", this.onContextLost);
      canvas.addEventListener("webglcontextrestored", this.onContextRestored);

      this.renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: false,
        antialias: true,
        depth: true,
        stencil: false,
        powerPreference: "high-performance",
        preserveDrawingBuffer: false,
      });
      this.renderer.setClearColor(0x000102, 1);
      this.renderer.outputColorSpace = THREE.SRGBColorSpace;
      this.renderer.sortObjects = true;

      this.scene = new THREE.Scene();
      this.camera = new THREE.OrthographicCamera(-0.5, 0.5, 0.5, -0.5, 0.1, 4000);
      this.camera.position.set(0, 0, 2000);

      this.sunDirection = new THREE.Vector3(-0.72, 0.34, 0.60).normalize();
      this.createBackground();
      this.createGlobe();
      this.loadTextures();

      canvas.dataset.renderer = "three";
      canvas.dataset.rendererVersion = "0.184.0";
    }

    createBackground() {
      this.backgroundUniforms = {
        uResolution: { value: new THREE.Vector2(1, 1) },
        uTime: { value: 0 },
        uMotion: { value: 1 },
        uStarOffset: { value: 0 },
      };
      const geometry = new THREE.PlaneGeometry(1, 1);
      const material = new THREE.ShaderMaterial({
        uniforms: this.backgroundUniforms,
        vertexShader: BACKGROUND_VERTEX_SHADER,
        fragmentShader: BACKGROUND_FRAGMENT_SHADER,
        depthTest: false,
        depthWrite: false,
      });
      this.background = new THREE.Mesh(geometry, material);
      this.background.position.z = -1200;
      this.background.renderOrder = -20;
      this.scene.add(this.background);
      this.disposables.push(geometry, material);
    }

    createGlobe() {
      const dayPlaceholder = createSolidTexture([8, 18, 29, 255]);
      const nightPlaceholder = createSolidTexture([0, 0, 0, 255]);
      const continentPlaceholder = createSolidTexture([0, 0, 0, 255]);
      this.loadedTextures.push(
        dayPlaceholder,
        nightPlaceholder,
        continentPlaceholder,
      );

      this.earthUniforms = {
        uProgress: { value: 0 },
        uMotion: { value: 1 },
        uDayTexture: { value: dayPlaceholder },
        uNightTexture: { value: nightPlaceholder },
        uContinentAtlas: { value: continentPlaceholder },
        uContinentPhase: { value: 0 },
        uEventAnchor: { value: new THREE.Vector2() },
        uEventState: { value: new THREE.Vector4() },
        uEventKind: { value: 0 },
        uWarTheatersA: { value: new THREE.Vector4() },
        uWarTheatersB: { value: new THREE.Vector4() },
        uWarTheatersC: { value: new THREE.Vector4() },
        uSunDirection: { value: this.sunDirection },
      };
      this.atmosphereUniforms = {
        uProgress: { value: 0 },
        uSunDirection: { value: this.sunDirection },
      };

      const eventHemisphereLight = new THREE.HemisphereLight(
        0xd9e8ef,
        0x050609,
        1.15,
      );
      const eventKeyLight = new THREE.DirectionalLight(
        0xf3f6f5,
        1.9,
      );
      eventKeyLight.position.set(-3, 4, 6);
      this.scene.add(eventHemisphereLight, eventKeyLight);

      this.globeStage = new THREE.Group();
      this.scene.add(this.globeStage);

      const earthGeometry = new THREE.SphereGeometry(1, 160, 112);
      const earthMaterial = new THREE.ShaderMaterial({
        uniforms: this.earthUniforms,
        vertexShader: EARTH_VERTEX_SHADER,
        fragmentShader: EARTH_FRAGMENT_SHADER,
        depthTest: true,
        depthWrite: true,
      });
      this.earth = new THREE.Mesh(earthGeometry, earthMaterial);
      this.earth.renderOrder = 0;
      this.globeStage.add(this.earth);

      const atmosphereGeometry = new THREE.SphereGeometry(1.045, 128, 80);
      const atmosphereMaterial = new THREE.ShaderMaterial({
        uniforms: this.atmosphereUniforms,
        vertexShader: ATMOSPHERE_VERTEX_SHADER,
        fragmentShader: ATMOSPHERE_FRAGMENT_SHADER,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthTest: true,
        depthWrite: false,
        side: THREE.FrontSide,
      });
      this.atmosphere = new THREE.Mesh(
        atmosphereGeometry,
        atmosphereMaterial,
      );
      this.atmosphere.renderOrder = 10;
      this.globeStage.add(this.atmosphere);
      this.createHistoricalBackground();
      this.createWarMissiles();
      this.createGenericEventOverlay();

      const orbitMaterial = new THREE.LineBasicMaterial({
        color: 0x6c91a8,
        transparent: true,
        opacity: 0.22,
        depthTest: true,
        depthWrite: false,
      });
      const orbitGeometry = createOrbitGeometry();
      this.orbit = new THREE.Line(orbitGeometry, orbitMaterial);
      this.orbit.rotation.z = -0.12;
      this.orbit.renderOrder = 2;
      this.globeStage.add(this.orbit);

      const accentMaterial = new THREE.LineBasicMaterial({
        color: 0xd5ad4d,
        transparent: true,
        opacity: 0.42,
        depthTest: true,
        depthWrite: false,
      });
      const accentGeometry = createOrbitGeometry(
        Math.PI * 1.25,
        Math.PI * 1.36,
      );
      this.orbitAccent = new THREE.Line(accentGeometry, accentMaterial);
      this.orbitAccent.rotation.z = -0.12;
      this.orbitAccent.renderOrder = 3;
      this.globeStage.add(this.orbitAccent);

      this.disposables.push(
        earthGeometry,
        earthMaterial,
        atmosphereGeometry,
        atmosphereMaterial,
        orbitGeometry,
        orbitMaterial,
        accentGeometry,
        accentMaterial,
      );
    }

    createWarMissiles() {
      this.warMissileGroup = new THREE.Group();
      this.warMissileGroup.visible = false;
      this.warMissileRoutes = WAR_MISSILE_FALLBACK.map((route) => {
        const curve = createWarMissileCurve(route);
        const coreGeometry = new THREE.TubeGeometry(
          curve,
          48,
          0.0038,
          5,
          false,
        );
        const glowGeometry = new THREE.TubeGeometry(
          curve,
          48,
          0.0085,
          5,
          false,
        );
        const coreMaterial = new THREE.MeshBasicMaterial({
          color: 0xb86f48,
          transparent: true,
          opacity: 0,
          depthTest: true,
          depthWrite: false,
        });
        const glowMaterial = new THREE.MeshBasicMaterial({
          color: 0x8f4a2d,
          transparent: true,
          opacity: 0,
          blending: THREE.AdditiveBlending,
          depthTest: true,
          depthWrite: false,
        });
        const headGeometry = new THREE.ConeGeometry(
          0.0035,
          0.026,
          6,
        );
        const headMaterial = new THREE.MeshBasicMaterial({
          color: 0xc98b6e,
          transparent: true,
          opacity: 0,
          depthTest: true,
          depthWrite: false,
        });
        const glow = new THREE.Mesh(glowGeometry, glowMaterial);
        const core = new THREE.Mesh(coreGeometry, coreMaterial);
        const head = new THREE.Mesh(headGeometry, headMaterial);
        glow.renderOrder = 5;
        core.renderOrder = 6;
        head.renderOrder = 7;
        this.warMissileGroup.add(glow, core, head);
        this.disposables.push(
          coreGeometry,
          glowGeometry,
          headGeometry,
          coreMaterial,
          glowMaterial,
          headMaterial,
        );

        return {
          curve,
          core,
          glow,
          head,
          coreCount: coreGeometry.index?.count || 0,
          glowCount: glowGeometry.index?.count || 0,
        };
      });
      this.globeStage.add(this.warMissileGroup);
    }

    createHistoricalBackground() {
      this.historicalBackgroundGroup = new THREE.Group();
      this.historicalBackgroundGroup.visible = false;
      this.historicalBackgroundAxis = new THREE.Vector3(0, 0, 1);
      this.historicalBackgroundLimit = HISTORICAL_BACKGROUND_LIMIT;
      this.historicalBackgroundActiveCount = 0;

      this.historicalBackgroundMaterials = {};
      for (
        const [toneName, tone] of Object.entries(GENERIC_EVENT_TONES)
      ) {
        this.historicalBackgroundMaterials[toneName] =
          HISTORICAL_BACKGROUND_PRESENCE_LEVELS.map((strength) => {
            const core = new THREE.MeshPhongMaterial({
              color: tone.core,
              emissive: tone.halo,
              emissiveIntensity: 0.12,
              shininess: 52,
              flatShading: true,
              transparent: true,
              opacity: strength * 0.34,
              depthTest: true,
              depthWrite: false,
              side: THREE.DoubleSide,
            });
            const halo = new THREE.MeshBasicMaterial({
              color: tone.halo,
              transparent: true,
              opacity: strength * 0.12,
              depthTest: true,
              depthWrite: false,
              side: THREE.DoubleSide,
            });
            this.disposables.push(core, halo);
            return { core, halo };
          });
      }

      this.historicalBackgroundGeometries = {
        sphere: new THREE.SphereGeometry(0.016, 12, 8),
        largeSphere: new THREE.SphereGeometry(0.026, 16, 10),
        octahedron: new THREE.OctahedronGeometry(0.019, 0),
        ring: new THREE.TorusGeometry(0.031, 0.0038, 6, 28),
        arc: new THREE.TorusGeometry(
          0.032,
          0.0042,
          6,
          12,
          Math.PI * 0.38,
        ),
        bar: new THREE.BoxGeometry(0.052, 0.008, 0.009),
        shortBar: new THREE.BoxGeometry(0.034, 0.007, 0.008),
        plate: new THREE.BoxGeometry(0.054, 0.036, 0.007),
        cone: new THREE.ConeGeometry(0.017, 0.052, 6),
        pylon: new THREE.CylinderGeometry(
          0.006,
          0.009,
          0.052,
          6,
        ),
        globalRing: new THREE.TorusGeometry(
          1.055,
          0.0038,
          6,
          96,
        ),
        globalArc: new THREE.TorusGeometry(
          1.055,
          0.005,
          6,
          20,
          Math.PI * 0.38,
        ),
        globalShell: new THREE.SphereGeometry(1.045, 40, 24),
        globalBrace: new THREE.BoxGeometry(0.13, 0.009, 0.009),
      };
      this.disposables.push(
        ...Object.values(this.historicalBackgroundGeometries),
      );

      this.historicalBackgroundAnchorTemplates = {};
      this.historicalBackgroundGlobalTemplates = {};
      for (const mode of HISTORICAL_BACKGROUND_MODES) {
        this.historicalBackgroundAnchorTemplates[mode] =
          this.createHistoricalBackgroundAnchorTemplate(mode);
        this.historicalBackgroundGlobalTemplates[mode] =
          this.createHistoricalBackgroundGlobalTemplate(mode);
      }

      this.historicalBackgroundCues = Array.from(
        { length: HISTORICAL_BACKGROUND_LIMIT },
        (_, index) => {
          const group = new THREE.Group();
          group.name = `historical-background-cue-${index}`;
          group.visible = false;
          const anchoredForms = {};
          const globalForms = {};

          for (const mode of HISTORICAL_BACKGROUND_MODES) {
            anchoredForms[mode] = this.cloneHistoricalBackgroundForm(
              this.historicalBackgroundAnchorTemplates[mode],
            );
            globalForms[mode] = this.cloneHistoricalBackgroundForm(
              this.historicalBackgroundGlobalTemplates[mode],
            );
            group.add(
              anchoredForms[mode].group,
              globalForms[mode].group,
            );
          }

          this.historicalBackgroundGroup.add(group);
          return {
            group,
            anchoredForms,
            globalForms,
            activeForm: null,
            eventId: null,
            mode: null,
            tone: null,
            materialLevel: -1,
            isGlobal: false,
          };
        },
      );

      this.globeStage.add(this.historicalBackgroundGroup);
    }

    createHistoricalBackgroundMesh(geometry, role, name) {
      const material =
        this.historicalBackgroundMaterials.neutral[
          HISTORICAL_BACKGROUND_PRESENCE_LEVELS.length - 1
        ][role];
      const mesh = new THREE.Mesh(geometry, material);
      mesh.name = name;
      mesh.userData.backgroundMaterialRole = role;
      mesh.renderOrder = 3;
      return mesh;
    }

    createHistoricalBackgroundAnchorTemplate(mode) {
      const geometry = this.historicalBackgroundGeometries;
      const group = new THREE.Group();
      group.name = `historical-background-anchor-${mode}`;
      group.visible = false;
      const mesh = (shape, role, name) =>
        this.createHistoricalBackgroundMesh(
          geometry[shape],
          role,
          name,
        );

      if (mode === "planetary") {
        const plate = mesh("plate", "halo", "planetary-plate");
        const shell = mesh(
          "largeSphere",
          "core",
          "planetary-shell",
        );
        const ring = mesh("ring", "core", "planetary-ring");
        plate.position.z = 0.004;
        plate.rotation.z = 0.42;
        shell.position.z = 0.016;
        shell.scale.set(1, 1, 0.48);
        ring.position.z = 0.017;
        group.add(plate, shell, ring);
      } else if (mode === "emergence") {
        const core = mesh(
          "largeSphere",
          "core",
          "emergence-core",
        );
        const rotor = new THREE.Group();
        rotor.name = "emergence-rotor";
        core.position.z = 0.018;
        core.scale.setScalar(0.72);
        const cellPositions = [
          [0.031, 0.004],
          [-0.022, 0.024],
          [-0.018, -0.027],
        ];
        for (let index = 0; index < cellPositions.length; index += 1) {
          const cell = mesh(
            "sphere",
            index === 0 ? "core" : "halo",
            `emergence-cell-${index}`,
          );
          cell.position.set(
            cellPositions[index][0],
            cellPositions[index][1],
            0.013,
          );
          cell.scale.setScalar(index === 0 ? 0.88 : 0.7);
          rotor.add(cell);
        }
        group.add(core, rotor);
      } else if (mode === "network") {
        const hub = mesh("octahedron", "core", "network-hub");
        const horizontal = mesh("bar", "halo", "network-link-a");
        const diagonal = mesh("bar", "halo", "network-link-b");
        hub.position.z = 0.021;
        horizontal.position.z = 0.012;
        diagonal.position.z = 0.012;
        diagonal.rotation.z = Math.PI / 3;
        group.add(hub, horizontal, diagonal);
        for (const [index, x] of [-0.036, 0.036].entries()) {
          const node = mesh(
            "sphere",
            "core",
            `network-node-${index}`,
          );
          node.position.set(x, 0, 0.016);
          node.scale.setScalar(0.62);
          group.add(node);
        }
      } else if (mode === "movement") {
        const trail = mesh("bar", "halo", "movement-trail");
        const carrier = mesh("cone", "core", "movement-carrier");
        trail.position.set(-0.011, 0, 0.012);
        trail.scale.x = 0.78;
        carrier.position.set(0.021, 0, 0.019);
        carrier.rotation.z = -Math.PI / 2;
        carrier.scale.set(0.72, 0.76, 0.72);
        group.add(trail, carrier);
      } else if (mode === "crisis") {
        const core = mesh(
          "largeSphere",
          "halo",
          "crisis-core",
        );
        core.position.z = 0.012;
        core.scale.set(0.56, 0.56, 0.32);
        group.add(core);
        for (let index = 0; index < 4; index += 1) {
          const segment = mesh(
            "arc",
            "core",
            `crisis-segment-${index}`,
          );
          segment.position.z = 0.015;
          segment.rotation.z = index * Math.PI * 0.5 + 0.1;
          group.add(segment);
        }
      } else {
        const pylon = mesh("pylon", "core", "system-pylon");
        pylon.position.z = 0.027;
        pylon.rotation.x = Math.PI / 2;
        group.add(pylon);
        for (let index = 0; index < 4; index += 1) {
          const beam = mesh(
            "shortBar",
            "halo",
            `system-frame-${index}`,
          );
          const vertical = index > 1;
          beam.position.set(
            vertical ? (index === 2 ? -0.022 : 0.022) : 0,
            vertical ? 0 : (index === 0 ? -0.022 : 0.022),
            0.011,
          );
          beam.rotation.z = vertical ? Math.PI / 2 : 0;
          group.add(beam);
        }
      }

      return group;
    }

    createHistoricalBackgroundGlobalTemplate(mode) {
      const geometry = this.historicalBackgroundGeometries;
      const group = new THREE.Group();
      group.name = `historical-background-global-${mode}`;
      group.visible = false;
      const mesh = (shape, role, name) =>
        this.createHistoricalBackgroundMesh(
          geometry[shape],
          role,
          name,
        );
      const ring = mesh("globalRing", "halo", "global-ring");
      group.add(ring);

      if (mode === "planetary") {
        const shell = mesh(
          "globalShell",
          "halo",
          "global-planetary-shell",
        );
        const equator = mesh(
          "globalRing",
          "core",
          "global-planetary-equator",
        );
        equator.rotation.x = 0.78;
        group.add(shell, equator);
      } else if (mode === "emergence") {
        const rotor = new THREE.Group();
        rotor.name = "global-emergence-rotor";
        for (let index = 0; index < 4; index += 1) {
          const angle = index * Math.PI * 0.5 + 0.22;
          const cell = mesh(
            "sphere",
            "core",
            `global-emergence-cell-${index}`,
          );
          cell.position.set(
            Math.cos(angle) * 1.055,
            Math.sin(angle) * 1.055,
            0,
          );
          cell.scale.setScalar(index % 2 ? 0.7 : 0.9);
          rotor.add(cell);
        }
        group.add(rotor);
      } else if (mode === "network") {
        const crossRing = mesh(
          "globalRing",
          "core",
          "global-network-cross-ring",
        );
        const tiltRing = mesh(
          "globalRing",
          "halo",
          "global-network-tilt-ring",
        );
        crossRing.rotation.x = Math.PI / 2;
        tiltRing.rotation.y = Math.PI / 3;
        group.add(crossRing, tiltRing);
      } else if (mode === "movement") {
        const carrier = mesh(
          "cone",
          "core",
          "global-movement-carrier",
        );
        carrier.scale.setScalar(0.9);
        group.add(carrier);
      } else if (mode === "crisis") {
        for (let index = 0; index < 4; index += 1) {
          const segment = mesh(
            "globalArc",
            "core",
            `global-crisis-segment-${index}`,
          );
          segment.rotation.z = index * Math.PI * 0.5 + 0.1;
          group.add(segment);
        }
      } else {
        for (let index = 0; index < 4; index += 1) {
          const brace = mesh(
            "globalBrace",
            "core",
            `global-system-brace-${index}`,
          );
          const angle = index * Math.PI * 0.5;
          brace.position.set(
            Math.cos(angle) * 1.055,
            Math.sin(angle) * 1.055,
            0,
          );
          brace.rotation.z = angle + Math.PI * 0.5;
          group.add(brace);
        }
      }

      return group;
    }

    cloneHistoricalBackgroundForm(template) {
      const group = template.clone(true);
      const parts = {};
      group.visible = false;
      group.traverse((object) => {
        if (object.name) parts[object.name] = object;
      });
      return { group, parts };
    }

    getHistoricalBackgroundMode(event) {
      if (event?.kind === "impact" || event?.kind === "war") {
        return "crisis";
      }
      return HISTORICAL_BACKGROUND_MODES.includes(event?.mode)
        ? event.mode
        : "system";
    }

    getHistoricalBackgroundAnchor(event) {
      const coordinate = (value) => (
        Array.isArray(value) &&
        Number.isFinite(value[0]) &&
        Number.isFinite(value[1])
          ? value
          : null
      );

      if (
        event?.kind === "impact" &&
        Number.isFinite(event.longitude) &&
        Number.isFinite(event.latitude)
      ) {
        return [event.longitude, event.latitude];
      }
      if (event?.kind === "war") {
        return coordinate(event.theaters?.[0]);
      }
      return coordinate(event?.focus) || coordinate(event?.sites?.[0]);
    }

    setHistoricalBackgroundFormMaterials(
      cue,
      form,
      toneName,
      level,
    ) {
      if (
        cue.activeForm === form &&
        cue.tone === toneName &&
        cue.materialLevel === level
      ) {
        return;
      }
      const materials =
        this.historicalBackgroundMaterials[toneName][level];
      form.group.traverse((object) => {
        const role = object.userData?.backgroundMaterialRole;
        if (role && object.isMesh) object.material = materials[role];
      });
      cue.tone = toneName;
      cue.materialLevel = level;
    }

    updateHistoricalBackgroundAnchoredForm(
      cue,
      event,
      form,
      phase,
      presence,
    ) {
      const easedPhase = smootherstepNumber(0, 1, phase);
      const reveal = 0.76 +
        smootherstepNumber(0, 0.5, presence) * 0.24;
      const scale = this.eventScreenScale * reveal;
      const turn =
        (choreographyUnit(event.id, 0, 61) - 0.5) * Math.PI * 2;
      form.group.position.set(0, 0, 0);
      form.group.rotation.set(0, 0, 0);
      form.group.scale.setScalar(scale);

      if (cue.mode === "planetary") {
        form.group.rotation.z = turn + easedPhase * 0.55;
        const shell = form.parts["planetary-shell"];
        const expansion = 0.82 + easedPhase * 0.18;
        shell.scale.set(expansion, expansion, expansion * 0.48);
        form.parts["planetary-ring"].scale.setScalar(
          0.86 + easedPhase * 0.14,
        );
      } else if (cue.mode === "emergence") {
        form.group.rotation.z = turn * 0.16;
        form.parts["emergence-rotor"].rotation.z =
          turn + easedPhase * 1.45;
        form.parts["emergence-core"].scale.setScalar(
          0.62 + easedPhase * 0.1,
        );
      } else if (cue.mode === "network") {
        form.group.rotation.z =
          turn * 0.22 + Math.sin(easedPhase * Math.PI) * 0.14;
        form.parts["network-link-b"].rotation.z =
          Math.PI / 3 + easedPhase * 0.12;
      } else if (cue.mode === "movement") {
        form.group.rotation.z = turn;
        const travel = (easedPhase - 0.5) * 0.026;
        form.parts["movement-carrier"].position.x = 0.021 + travel;
        form.parts["movement-trail"].position.x =
          -0.011 + travel * 0.34;
        form.parts["movement-trail"].scale.x =
          0.62 + easedPhase * 0.2;
      } else if (cue.mode === "crisis") {
        const contraction =
          1 - smootherstepNumber(0.15, 0.88, easedPhase) * 0.16;
        form.group.rotation.z = turn + easedPhase * 0.18;
        form.group.scale.setScalar(scale * contraction);
        for (let index = 0; index < 4; index += 1) {
          form.parts[`crisis-segment-${index}`].rotation.z =
            index * Math.PI * 0.5 + 0.1 + easedPhase * 0.08;
        }
      } else {
        form.group.rotation.z = turn * 0.14;
        const assembly = 0.62 + easedPhase * 0.38;
        const pylon = form.parts["system-pylon"];
        pylon.scale.y = assembly;
        pylon.position.z = 0.018 + easedPhase * 0.009;
        for (let index = 0; index < 4; index += 1) {
          form.parts[`system-frame-${index}`].scale.x = assembly;
        }
      }
    }

    updateHistoricalBackgroundGlobalForm(cue, event, form, phase) {
      const easedPhase = smootherstepNumber(0, 1, phase);
      form.group.position.set(0, 0, 0);
      form.group.rotation.set(0, 0, 0);
      form.group.scale.setScalar(1);

      if (cue.mode === "planetary") {
        const breath =
          1 + Math.sin(easedPhase * Math.PI) * 0.006;
        form.parts["global-planetary-shell"].scale.setScalar(breath);
        form.parts["global-planetary-equator"].rotation.set(
          0.78,
          0,
          easedPhase * 0.18,
        );
      } else if (cue.mode === "emergence") {
        form.parts["global-emergence-rotor"].rotation.z =
          easedPhase * 0.55;
      } else if (cue.mode === "network") {
        form.group.rotation.z = easedPhase * 0.1;
        form.parts["global-network-cross-ring"].rotation.x =
          Math.PI / 2;
        form.parts["global-network-tilt-ring"].rotation.y =
          Math.PI / 3 + Math.sin(easedPhase * Math.PI) * 0.12;
      } else if (cue.mode === "movement") {
        const carrier = form.parts["global-movement-carrier"];
        const angle = easedPhase * Math.PI * 2;
        carrier.position.set(
          Math.cos(angle) * 1.055,
          Math.sin(angle) * 1.055,
          0,
        );
        carrier.rotation.set(0, 0, angle);
      } else if (cue.mode === "crisis") {
        form.group.scale.setScalar(
          1.008 -
            smootherstepNumber(0.12, 0.9, easedPhase) * 0.012,
        );
        form.group.rotation.z = easedPhase * 0.12;
      } else {
        const assembly = 0.58 + easedPhase * 0.42;
        form.group.rotation.z = easedPhase * 0.07;
        for (let index = 0; index < 4; index += 1) {
          form.parts[`global-system-brace-${index}`].scale.x =
            assembly;
        }
      }
    }

    updateHistoricalBackgroundCue(cue, event, anchor) {
      const mode = this.getHistoricalBackgroundMode(event);
      const isGlobal = !anchor && Boolean(event.global);
      if (!anchor && !isGlobal) return false;

      if (cue.activeForm) cue.activeForm.group.visible = false;
      const form = isGlobal
        ? cue.globalForms[mode]
        : cue.anchoredForms[mode];
      const presence = clampNumber(Number(event.presence) || 0, 0, 1);
      const suppliedPhase =
        event.phase ?? event.shockPhase ?? event.yearPhase ?? 0;
      const phase = clampNumber(Number(suppliedPhase) || 0, 0, 1);
      const toneName = this.historicalBackgroundMaterials[event.tone]
        ? event.tone
        : "neutral";
      const materialLevel = Math.min(
        HISTORICAL_BACKGROUND_PRESENCE_LEVELS.length - 1,
        Math.floor(
          presence * HISTORICAL_BACKGROUND_PRESENCE_LEVELS.length,
        ),
      );

      cue.group.visible = true;
      cue.group.scale.setScalar(1);
      cue.mode = mode;
      cue.isGlobal = isGlobal;
      cue.eventId = event.id || null;
      form.group.visible = true;
      this.setHistoricalBackgroundFormMaterials(
        cue,
        form,
        toneName,
        materialLevel,
      );
      cue.activeForm = form;

      if (isGlobal) {
        cue.group.position.set(0, 0, 0);
        cue.group.rotation.set(
          (choreographyUnit(event.id, 0, 71) - 0.5) * 1.1,
          choreographyUnit(event.id, 0, 72) * Math.PI * 2,
          choreographyUnit(event.id, 0, 73) * Math.PI * 2,
          "YXZ",
        );
        this.updateHistoricalBackgroundGlobalForm(
          cue,
          event,
          form,
          phase,
        );
      } else {
        const normal = geographicVector(anchor[0], anchor[1]);
        cue.group.position.copy(normal).multiplyScalar(1.026);
        cue.group.quaternion.setFromUnitVectors(
          this.historicalBackgroundAxis,
          normal,
        );
        this.updateHistoricalBackgroundAnchoredForm(
          cue,
          event,
          form,
          phase,
          presence,
        );
      }

      return true;
    }

    updateHistoricalBackground(events) {
      const activeEvents = Array.isArray(events) ? events : [];
      let cueIndex = 0;

      for (const event of activeEvents) {
        if (
          cueIndex >= HISTORICAL_BACKGROUND_LIMIT ||
          !event ||
          (Number(event.presence) || 0) <= 0.001
        ) {
          continue;
        }
        const anchor = this.getHistoricalBackgroundAnchor(event);
        if (
          this.updateHistoricalBackgroundCue(
            this.historicalBackgroundCues[cueIndex],
            event,
            anchor,
          )
        ) {
          cueIndex += 1;
        }
      }

      for (
        let index = cueIndex;
        index < HISTORICAL_BACKGROUND_LIMIT;
        index += 1
      ) {
        const cue = this.historicalBackgroundCues[index];
        cue.group.visible = false;
        if (cue.activeForm) cue.activeForm.group.visible = false;
        cue.activeForm = null;
        cue.eventId = null;
      }
      this.historicalBackgroundActiveCount = cueIndex;
      this.historicalBackgroundGroup.visible = cueIndex > 0;
    }

    createGenericEventOverlay() {
      this.genericEventGroup = new THREE.Group();
      this.genericEventGroup.visible = false;
      this.genericEventId = null;
      this.genericEventMode = null;
      this.eventScreenScale = 1;
      this.eventSurfaceAxis = new THREE.Vector3(0, 0, 1);
      this.eventRoutePoint = new THREE.Vector3();
      this.eventRouteNext = new THREE.Vector3();
      this.eventRouteTangent = new THREE.Vector3();
      this.eventRouteNormal = new THREE.Vector3();
      this.eventRouteSide = new THREE.Vector3();
      this.eventRouteRadial = new THREE.Vector3();
      this.eventRouteMatrix = new THREE.Matrix4();
      this.eventBeamAxis = new THREE.Vector3(0, 1, 0);

      const fieldGeometry = new THREE.SphereGeometry(1.012, 72, 48);
      const fieldMaterial = new THREE.MeshBasicMaterial({
        color: GENERIC_EVENT_TONES.neutral.halo,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthTest: true,
        depthWrite: false,
        side: THREE.FrontSide,
      });
      this.genericEventField = new THREE.Mesh(
        fieldGeometry,
        fieldMaterial,
      );
      this.genericEventField.renderOrder = 4;
      this.genericEventGroup.add(this.genericEventField);
      this.disposables.push(fieldGeometry, fieldMaterial);

      const rimGeometry = new THREE.SphereGeometry(1.036, 64, 40);
      const rimMaterial = new THREE.MeshBasicMaterial({
        color: GENERIC_EVENT_TONES.neutral.halo,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthTest: true,
        depthWrite: false,
        side: THREE.BackSide,
      });
      this.genericEventRim = new THREE.Mesh(
        rimGeometry,
        rimMaterial,
      );
      this.genericEventRim.visible = false;
      this.genericEventRim.renderOrder = 4;
      this.genericEventGroup.add(this.genericEventRim);
      this.disposables.push(rimGeometry, rimMaterial);

      const planetaryShellGeometry = new THREE.SphereGeometry(
        1.045,
        56,
        36,
      );
      this.genericPlanetaryShells = [0, 1].map((index) => {
        const material = createEventVolumeMaterial(
          GENERIC_EVENT_TONES.neutral.halo,
          0.16,
        );
        const shell = new THREE.Mesh(
          planetaryShellGeometry,
          material,
        );
        shell.visible = false;
        shell.renderOrder = 4 + index;
        this.genericEventGroup.add(shell);
        this.disposables.push(material);
        return shell;
      });
      this.disposables.push(planetaryShellGeometry);

      const divisionShellGeometry = new THREE.SphereGeometry(
        0.065,
        20,
        14,
      );
      const divisionCoreGeometry = new THREE.SphereGeometry(
        0.018,
        16,
        10,
      );
      this.genericEmergenceGlobal = new THREE.Group();
      this.genericEmergenceGlobal.visible = false;
      this.genericEmergenceCells = [-1, 1].map((direction) => {
        const shellMaterial = createEventVolumeMaterial(
          GENERIC_EVENT_TONES.neutral.halo,
          0.18,
        );
        const coreMaterial = createEventVolumeMaterial(
          GENERIC_EVENT_TONES.neutral.core,
          0.34,
        );
        const shell = new THREE.Mesh(
          divisionShellGeometry,
          shellMaterial,
        );
        const core = new THREE.Mesh(
          divisionCoreGeometry,
          coreMaterial,
        );
        shell.position.z = 1.045;
        core.position.z = 1.05;
        shell.renderOrder = 7;
        core.renderOrder = 8;
        this.genericEmergenceGlobal.add(shell, core);
        this.disposables.push(shellMaterial, coreMaterial);
        return { direction, shell, core };
      });
      this.globeStage.add(this.genericEmergenceGlobal);
      this.disposables.push(
        divisionShellGeometry,
        divisionCoreGeometry,
      );

      this.genericCrisisGlobal = new THREE.Group();
      this.genericCrisisGlobal.visible = false;
      const globalCrisisSegmentGeometry = new THREE.TorusGeometry(
        1.045,
        0.012,
        8,
        32,
        Math.PI * 0.5 - 0.36,
      );
      this.genericCrisisSegments = Array.from(
        { length: 4 },
        (_, section) => {
          const material = createEventVolumeMaterial(
            GENERIC_EVENT_TONES.neutral.core,
            0.2,
          );
          const segment = new THREE.Mesh(
            globalCrisisSegmentGeometry,
            material,
          );
          segment.rotation.z =
            section * Math.PI * 0.5 + 0.18;
          segment.renderOrder = 7;
          this.genericCrisisGlobal.add(segment);
          this.disposables.push(material);
          return segment;
        },
      );
      this.genericEventGroup.add(this.genericCrisisGlobal);
      this.disposables.push(globalCrisisSegmentGeometry);

      const influenceGeometry = new THREE.CircleGeometry(0.11, 32);
      const siteVolumeGeometry = new THREE.SphereGeometry(
        0.072,
        18,
        12,
      );
      const growthStemGeometry = new THREE.CylinderGeometry(
        0.007,
        0.012,
        0.09,
        9,
      );
      const growthBeamGeometry = new THREE.CylinderGeometry(
        0.0042,
        0.0042,
        1,
        8,
      );
      const growthCrownGeometry = new THREE.SphereGeometry(
        0.024,
        16,
        10,
      );
      const growthBudGeometry = new THREE.SphereGeometry(
        0.012,
        12,
        8,
      );
      const nodeTorusGeometry = new THREE.TorusGeometry(
        0.05,
        0.0075,
        8,
        28,
      );
      const nodeCoreGeometry = new THREE.SphereGeometry(
        0.015,
        14,
        9,
      );
      const crisisSegmentGeometry = new THREE.TorusGeometry(
        0.064,
        0.0065,
        7,
        18,
        Math.PI * 0.5 - 0.38,
      );
      const systemPylonGeometry = new THREE.CylinderGeometry(
        0.011,
        0.016,
        0.11,
        8,
      );
      const systemBeamGeometry = new THREE.BoxGeometry(
        0.072,
        0.008,
        0.008,
      );
      this.disposables.push(
        influenceGeometry,
        siteVolumeGeometry,
        growthStemGeometry,
        growthBeamGeometry,
        growthCrownGeometry,
        growthBudGeometry,
        nodeTorusGeometry,
        nodeCoreGeometry,
        crisisSegmentGeometry,
        systemPylonGeometry,
        systemBeamGeometry,
      );

      this.genericEventMarkers = Array.from(
        { length: GENERIC_EVENT_MARKER_LIMIT },
        () => {
          const influenceMaterial = new THREE.MeshBasicMaterial({
            color: GENERIC_EVENT_TONES.neutral.halo,
            transparent: true,
            opacity: 0,
            blending: THREE.AdditiveBlending,
            depthTest: true,
            depthWrite: false,
            side: THREE.DoubleSide,
          });
          const siteVolumeMaterial = createEventVolumeMaterial(
            GENERIC_EVENT_TONES.neutral.halo,
            0.12,
          );
          const growthMaterial = createEventVolumeMaterial(
            GENERIC_EVENT_TONES.neutral.halo,
            0.26,
          );
          const growthCoreMaterial = createEventVolumeMaterial(
            GENERIC_EVENT_TONES.neutral.core,
            0.38,
          );
          const nodeMaterial = createEventVolumeMaterial(
            GENERIC_EVENT_TONES.neutral.halo,
            0.3,
          );
          const nodeCoreMaterial = createEventVolumeMaterial(
            GENERIC_EVENT_TONES.neutral.core,
            0.4,
          );
          const crisisMaterial = createEventVolumeMaterial(
            GENERIC_EVENT_TONES.neutral.core,
            0.18,
          );
          const systemMaterial = createEventVolumeMaterial(
            GENERIC_EVENT_TONES.neutral.halo,
            0.24,
          );
          const systemCoreMaterial = createEventVolumeMaterial(
            GENERIC_EVENT_TONES.neutral.core,
            0.36,
          );
          const influence = new THREE.Mesh(
            influenceGeometry,
            influenceMaterial,
          );
          const siteVolume = new THREE.Mesh(
            siteVolumeGeometry,
            siteVolumeMaterial,
          );

          const growthGroup = new THREE.Group();
          const growthStem = new THREE.Mesh(
            growthStemGeometry,
            growthMaterial,
          );
          growthStem.rotation.x = Math.PI * 0.5;
          growthStem.position.z = 0.045;
          const growthCrown = new THREE.Mesh(
            growthCrownGeometry,
            growthCoreMaterial,
          );
          growthCrown.position.z = 0.095;
          growthGroup.add(growthStem, growthCrown);
          for (let branch = 0; branch < 3; branch += 1) {
            const angle =
              branch * (Math.PI * 2) / 3 - Math.PI * 0.5;
            const end = [
              Math.cos(angle) * 0.044,
              Math.sin(angle) * 0.044,
              0.116,
            ];
            const beam = new THREE.Mesh(
              growthBeamGeometry,
              growthMaterial,
            );
            positionUnitBeam(beam, [0, 0, 0.086], end);
            const bud = new THREE.Mesh(
              growthBudGeometry,
              growthCoreMaterial,
            );
            bud.position.set(...end);
            growthGroup.add(beam, bud);
          }

          const nodeGroup = new THREE.Group();
          const nodeRing = new THREE.Mesh(
            nodeTorusGeometry,
            nodeMaterial,
          );
          const nodeCore = new THREE.Mesh(
            nodeCoreGeometry,
            nodeCoreMaterial,
          );
          nodeGroup.add(nodeRing, nodeCore);

          const crisisGroup = new THREE.Group();
          const crisisSegments = Array.from(
            { length: 4 },
            (_, section) => {
              const segment = new THREE.Mesh(
                crisisSegmentGeometry,
                crisisMaterial,
              );
              segment.rotation.z =
                section * Math.PI * 0.5 + 0.19;
              crisisGroup.add(segment);
              return segment;
            },
          );

          const systemGroup = new THREE.Group();
          const systemPylon = new THREE.Mesh(
            systemPylonGeometry,
            systemMaterial,
          );
          systemPylon.rotation.x = Math.PI * 0.5;
          systemPylon.position.z = 0.055;
          const systemCap = new THREE.Mesh(
            nodeCoreGeometry,
            systemCoreMaterial,
          );
          systemCap.position.z = 0.118;
          const systemFrame = [];
          for (const y of [-0.031, 0.031]) {
            const beam = new THREE.Mesh(
              systemBeamGeometry,
              systemCoreMaterial,
            );
            beam.position.set(0, y, 0.118);
            systemFrame.push(beam);
          }
          for (const x of [-0.031, 0.031]) {
            const beam = new THREE.Mesh(
              systemBeamGeometry,
              systemCoreMaterial,
            );
            beam.position.set(x, 0, 0.118);
            beam.rotation.z = Math.PI * 0.5;
            systemFrame.push(beam);
          }
          systemGroup.add(
            systemPylon,
            systemCap,
            ...systemFrame,
          );

          influence.visible = false;
          siteVolume.visible = false;
          growthGroup.visible = false;
          nodeGroup.visible = false;
          crisisGroup.visible = false;
          systemGroup.visible = false;
          influence.renderOrder = 5;
          siteVolume.renderOrder = 6;
          growthGroup.renderOrder = 7;
          nodeGroup.renderOrder = 7;
          crisisGroup.renderOrder = 7;
          systemGroup.renderOrder = 7;
          this.genericEventGroup.add(
            influence,
            siteVolume,
            growthGroup,
            nodeGroup,
            crisisGroup,
            systemGroup,
          );
          this.disposables.push(
            influenceMaterial,
            siteVolumeMaterial,
            growthMaterial,
            growthCoreMaterial,
            nodeMaterial,
            nodeCoreMaterial,
            crisisMaterial,
            systemMaterial,
            systemCoreMaterial,
          );
          return {
            influence,
            siteVolume,
            siteVolumeMaterial,
            growthGroup,
            growthMaterial,
            growthCoreMaterial,
            nodeGroup,
            nodeRing,
            nodeCore,
            nodeMaterial,
            nodeCoreMaterial,
            crisisGroup,
            crisisSegments,
            crisisMaterial,
            systemGroup,
            systemPylon,
            systemFrame,
            systemMaterial,
            systemCoreMaterial,
            surfaceQuaternion: new THREE.Quaternion(),
            normal: new THREE.Vector3(),
          };
        },
      );

      this.choreographyRevision = null;
      this.choreographyScene = null;
      this.choreographyActorCount = 0;
      this.choreographySensitive = false;
      this.choreographyForcedDisplacement = false;
      this.choreographyPosition = new THREE.Vector3();
      this.choreographyNormal = new THREE.Vector3();
      this.choreographyActorGroup = new THREE.Group();
      this.choreographyActorGroup.visible = false;
      this.genericEventGroup.add(this.choreographyActorGroup);
      const preloadedModels = window.WORLD_MODEL_LIBRARY || {};
      const choreographyModelEntries = Object.entries(
        preloadedModels,
      ).flatMap(([modelKey, geometry]) => (
        geometry?.isBufferGeometry
          ? [[modelKey, geometry]]
          : []
      ));
      this.choreographyModelGeometries = Object.fromEntries(
        choreographyModelEntries,
      );
      this.disposables.push(
        ...new Set(
          choreographyModelEntries.map(([, geometry]) => geometry),
        ),
      );
      this.loadedTextures.push(
        ...new Set(
          choreographyModelEntries
            .map(([, geometry]) => geometry.userData.map)
            .filter((texture) => texture?.isTexture),
        ),
      );

      const choreographyCoreGeometry = new THREE.SphereGeometry(
        0.025,
        14,
        10,
      );
      const choreographyShellGeometry = new THREE.SphereGeometry(
        0.048,
        16,
        11,
      );
      const choreographyFragmentGeometry =
        new THREE.DodecahedronGeometry(0.038, 0);
      const choreographyPlateGeometry = new THREE.BoxGeometry(
        0.086,
        0.052,
        0.014,
      );
      const choreographyColumnGeometry =
        new THREE.CylinderGeometry(
          0.011,
          0.016,
          0.09,
          8,
        );
      const choreographyRingGeometry = new THREE.TorusGeometry(
        0.046,
        0.0065,
        7,
        24,
      );
      const choreographyCarrierGeometry = new THREE.BoxGeometry(
        0.082,
        0.018,
        0.014,
      );
      const choreographyBlockGeometry = new THREE.BoxGeometry(
        0.034,
        0.034,
        0.062,
      );
      this.disposables.push(
        choreographyCoreGeometry,
        choreographyShellGeometry,
        choreographyFragmentGeometry,
        choreographyPlateGeometry,
        choreographyColumnGeometry,
        choreographyRingGeometry,
        choreographyCarrierGeometry,
        choreographyBlockGeometry,
      );

      this.choreographySkeletons = [];
      this.choreographyActors = Array.from(
        { length: CHOREOGRAPHY_ACTOR_LIMIT },
        (_, actorIndex) => {
          const solidMaterial = createEventVolumeMaterial(
            GENERIC_EVENT_TONES.neutral.halo,
            0.22,
          );
          const coreMaterial = createEventVolumeMaterial(
            GENERIC_EVENT_TONES.neutral.core,
            0.38,
          );
          const haloMaterial = createEventVolumeMaterial(
            GENERIC_EVENT_TONES.neutral.halo,
            0.12,
          );
          for (const material of [
            solidMaterial,
            coreMaterial,
            haloMaterial,
          ]) {
            material.emissiveIntensity = 0.02;
            material.specular.setHex(0x252a2d);
            material.shininess = 6;
            material.depthWrite = true;
            material.vertexColors = true;
          }

          const group = new THREE.Group();
          group.visible = false;
          group.renderOrder = 9;
          const core = new THREE.Mesh(
            choreographyCoreGeometry,
            coreMaterial,
          );
          const shell = new THREE.Mesh(
            choreographyShellGeometry,
            haloMaterial,
          );
          const fragment = new THREE.Mesh(
            choreographyFragmentGeometry,
            solidMaterial,
          );
          const plate = new THREE.Mesh(
            choreographyPlateGeometry,
            solidMaterial,
          );
          const column = new THREE.Mesh(
            choreographyColumnGeometry,
            solidMaterial,
          );
          column.rotation.x = Math.PI * 0.5;
          column.position.z = 0.045;
          const ring = new THREE.Mesh(
            choreographyRingGeometry,
            haloMaterial,
          );
          ring.position.z = 0.008;
          const carrier = new THREE.Mesh(
            choreographyCarrierGeometry,
            solidMaterial,
          );
          carrier.position.z = 0.012;
          const blocks = [
            [-0.026, -0.006, 0.031, 1],
            [0.018, 0.012, 0.023, 0.74],
            [0.004, -0.022, 0.016, 0.52],
          ].map(([x, y, z, height]) => {
            const block = new THREE.Mesh(
              choreographyBlockGeometry,
              solidMaterial,
            );
            block.position.set(x, y, z * height);
            block.scale.z = height;
            return block;
          });
          const satellites = [-1, 1].map((direction) => {
            const satellite = new THREE.Mesh(
              choreographyCoreGeometry,
              coreMaterial,
            );
            satellite.scale.setScalar(0.58);
            satellite.position.set(
              direction * 0.033,
              direction * -0.013,
              0.016,
            );
            return satellite;
          });
          const humanGeometry =
            this.choreographyModelGeometries.population_flow ||
            this.choreographyModelGeometries.population_emergence;
          const humanModel = humanGeometry
            ? createChoreographyHumanRig(
                humanGeometry,
                solidMaterial,
              )
            : null;
          if (humanModel) {
            this.choreographySkeletons.push(humanModel.skeleton);
          }
          const models = Object.fromEntries(
            choreographyModelEntries.map(([modelKey, geometry]) => {
              const model =
                CHOREOGRAPHY_HUMAN_SCENES.has(modelKey) && humanModel
                  ? humanModel
                  : new THREE.Mesh(
                      geometry,
                      modelKey === "orbital_system" ||
                        modelKey === "saturn_v"
                        ? coreMaterial
                        : modelKey === "cell_colony"
                          ? haloMaterial
                          : solidMaterial,
                    );
              model.name = `choreography-model-${modelKey}`;
              model.position.z = 0.006;
              return [modelKey, model];
            }),
          );

          const parts = {
            core,
            shell,
            fragment,
            plate,
            column,
            ring,
            carrier,
            blocks,
            satellites,
            models,
          };
          group.add(
            core,
            shell,
            fragment,
            plate,
            column,
            ring,
            carrier,
            ...blocks,
            ...satellites,
            ...new Set(Object.values(models)),
          );
          for (const object of group.children) {
            object.visible = false;
            object.renderOrder = 9;
          }
          this.choreographyActorGroup.add(group);
          this.disposables.push(
            solidMaterial,
            coreMaterial,
            haloMaterial,
          );

          return {
            index: actorIndex,
            group,
            parts,
            solidMaterial,
            coreMaterial,
            haloMaterial,
            active: false,
            hasDetailedModel: false,
            modelKey: null,
            placement: "global",
            form: "cell",
            normal: new THREE.Vector3(0, 0, 1),
            startNormal: new THREE.Vector3(0, 0, 1),
            routeEntry: null,
            routeStart: 0,
            routeEnd: 1,
            orbitAngle: 0,
            yaw: 0,
            turn: 0,
          };
        },
      );

      const routeBeamGeometry = new THREE.CylinderGeometry(
        0.005,
        0.005,
        1,
        8,
      );
      const joinGeometry = new THREE.OctahedronGeometry(0.03, 0);
      const braceBeamGeometry = new THREE.CylinderGeometry(
        0.0048,
        0.0048,
        1,
        8,
      );
      this.disposables.push(
        routeBeamGeometry,
        joinGeometry,
        braceBeamGeometry,
      );
      this.genericEventRoutes = Array.from(
        { length: GENERIC_EVENT_ROUTE_LIMIT },
        () => {
          const positions = new Float32Array(
            (GENERIC_EVENT_ROUTE_STEPS + 1) * 3,
          );
          const reversePositions = new Float32Array(
            (GENERIC_EVENT_ROUTE_STEPS + 1) * 3,
          );
          const ribbonPositions = new Float32Array(
            (
              GENERIC_EVENT_ROUTE_STEPS + 1
            ) * GENERIC_EVENT_TUBE_SIDES * 3,
          );
          const reverseRibbonPositions = new Float32Array(
            (
              GENERIC_EVENT_ROUTE_STEPS + 1
            ) * GENERIC_EVENT_TUBE_SIDES * 3,
          );
          const ribbonIndices = new Uint16Array(
            GENERIC_EVENT_ROUTE_STEPS *
              GENERIC_EVENT_TUBE_SIDES *
              6,
          );
          for (
            let step = 0;
            step < GENERIC_EVENT_ROUTE_STEPS;
            step += 1
          ) {
            for (
              let side = 0;
              side < GENERIC_EVENT_TUBE_SIDES;
              side += 1
            ) {
              const nextSide =
                (side + 1) % GENERIC_EVENT_TUBE_SIDES;
              const current = step *
                GENERIC_EVENT_TUBE_SIDES + side;
              const currentNext = step *
                GENERIC_EVENT_TUBE_SIDES + nextSide;
              const following = (step + 1) *
                GENERIC_EVENT_TUBE_SIDES + side;
              const followingNext = (step + 1) *
                GENERIC_EVENT_TUBE_SIDES + nextSide;
              const offset = (
                step * GENERIC_EVENT_TUBE_SIDES + side
              ) * 6;
              ribbonIndices[offset] = current;
              ribbonIndices[offset + 1] = following;
              ribbonIndices[offset + 2] = currentNext;
              ribbonIndices[offset + 3] = currentNext;
              ribbonIndices[offset + 4] = following;
              ribbonIndices[offset + 5] = followingNext;
            }
          }
          const geometry = new THREE.BufferGeometry();
          geometry.setAttribute(
            "position",
            new THREE.BufferAttribute(positions, 3),
          );
          geometry.setDrawRange(0, 0);
          const reverseGeometry = new THREE.BufferGeometry();
          reverseGeometry.setAttribute(
            "position",
            new THREE.BufferAttribute(reversePositions, 3),
          );
          reverseGeometry.setDrawRange(0, 0);
          const ribbonGeometry = new THREE.BufferGeometry();
          ribbonGeometry.setAttribute(
            "position",
            new THREE.BufferAttribute(ribbonPositions, 3),
          );
          ribbonGeometry.setIndex(
            new THREE.BufferAttribute(ribbonIndices, 1),
          );
          ribbonGeometry.setDrawRange(0, 0);
          const reverseRibbonGeometry = new THREE.BufferGeometry();
          reverseRibbonGeometry.setAttribute(
            "position",
            new THREE.BufferAttribute(
              reverseRibbonPositions,
              3,
            ),
          );
          reverseRibbonGeometry.setIndex(
            new THREE.BufferAttribute(ribbonIndices.slice(), 1),
          );
          reverseRibbonGeometry.setDrawRange(0, 0);
          const material = new THREE.LineBasicMaterial({
            color: GENERIC_EVENT_TONES.neutral.route,
            transparent: true,
            opacity: 0,
            blending: THREE.AdditiveBlending,
            depthTest: true,
            depthWrite: false,
          });
          const reverseMaterial = material.clone();
          const ribbonMaterial = createEventVolumeMaterial(
            GENERIC_EVENT_TONES.neutral.route,
            0.22,
          );
          const reverseRibbonMaterial = ribbonMaterial.clone();
          const headMaterial = createEventVolumeMaterial(
            GENERIC_EVENT_TONES.neutral.core,
            0.34,
          );
          const joinMaterial = createEventVolumeMaterial(
            GENERIC_EVENT_TONES.neutral.core,
            0.38,
          );
          const braceMaterial = createEventVolumeMaterial(
            GENERIC_EVENT_TONES.neutral.core,
            0.3,
          );
          const line = new THREE.Line(geometry, material);
          const reverseLine = new THREE.Line(
            reverseGeometry,
            reverseMaterial,
          );
          const ribbon = new THREE.Mesh(
            ribbonGeometry,
            ribbonMaterial,
          );
          const reverseRibbon = new THREE.Mesh(
            reverseRibbonGeometry,
            reverseRibbonMaterial,
          );
          const head = new THREE.Group();
          const headBeams = [
            [[-0.046, 0.027, 0], [0.012, 0, 0]],
            [[-0.046, -0.027, 0], [0.012, 0, 0]],
          ].map(([start, end]) => {
            const beam = new THREE.Mesh(
              routeBeamGeometry,
              headMaterial,
            );
            positionUnitBeam(beam, start, end);
            beam.renderOrder = 8;
            head.add(beam);
            return beam;
          });
          head.material = headMaterial;
          const join = new THREE.Mesh(
            joinGeometry,
            joinMaterial,
          );
          const brace = new THREE.Group();
          const braceBeams = Array.from({ length: 2 }, () => {
            const beam = new THREE.Mesh(
              braceBeamGeometry,
              braceMaterial,
            );
            beam.renderOrder = 6;
            brace.add(beam);
            return beam;
          });
          brace.material = braceMaterial;
          line.visible = false;
          reverseLine.visible = false;
          ribbon.visible = false;
          reverseRibbon.visible = false;
          head.visible = false;
          join.visible = false;
          brace.visible = false;
          line.renderOrder = 5;
          reverseLine.renderOrder = 5;
          ribbon.renderOrder = 4;
          reverseRibbon.renderOrder = 4;
          brace.renderOrder = 6;
          join.renderOrder = 7;
          head.renderOrder = 8;
          this.genericEventGroup.add(
            ribbon,
            reverseRibbon,
            line,
            reverseLine,
            brace,
            join,
            head,
          );
          this.disposables.push(
            geometry,
            reverseGeometry,
            ribbonGeometry,
            reverseRibbonGeometry,
            material,
            reverseMaterial,
            ribbonMaterial,
            reverseRibbonMaterial,
            headMaterial,
            joinMaterial,
            braceMaterial,
          );
          return {
            line,
            reverseLine,
            ribbon,
            reverseRibbon,
            head,
            headBeams,
            join,
            brace,
            braceBeams,
            positions,
            reversePositions,
            ribbonPositions,
            reverseRibbonPositions,
            active: false,
            synthetic: false,
          };
        },
      );

      this.globeStage.add(this.genericEventGroup);
    }

    configureGenericEvent(event) {
      const tone =
        GENERIC_EVENT_TONES[event?.tone] ||
        GENERIC_EVENT_TONES.neutral;
      this.genericEventId = event?.id || null;
      this.genericEventMode = event?.mode || "system";
      const crisis = this.genericEventMode === "crisis";
      this.genericEventField.material.color.setHex(
        crisis ? 0x100f10 : tone.halo,
      );
      this.genericEventField.material.blending = crisis
        ? THREE.NormalBlending
        : THREE.AdditiveBlending;
      this.genericEventField.material.needsUpdate = true;
      this.genericEventRim.material.color.setHex(
        crisis ? 0x4b4442 : tone.halo,
      );
      for (const shell of this.genericPlanetaryShells) {
        setEventVolumeColor(shell.material, tone.halo);
      }
      for (const cell of this.genericEmergenceCells) {
        setEventVolumeColor(cell.shell.material, tone.halo);
        setEventVolumeColor(cell.core.material, tone.core);
      }
      for (const segment of this.genericCrisisSegments) {
        setEventVolumeColor(segment.material, tone.core);
      }

      for (
        let index = 0;
        index < this.genericEventMarkers.length;
        index += 1
      ) {
        const marker = this.genericEventMarkers[index];
        const site = event?.sites?.[index];
        marker.influence.material.color.setHex(
          crisis ? 0x151313 : tone.halo,
        );
        marker.influence.material.blending = crisis
          ? THREE.NormalBlending
          : THREE.AdditiveBlending;
        marker.influence.material.needsUpdate = true;
        setEventVolumeColor(
          marker.siteVolumeMaterial,
          crisis ? 0x403a38 : tone.halo,
        );
        setEventVolumeColor(marker.growthMaterial, tone.halo);
        setEventVolumeColor(
          marker.growthCoreMaterial,
          tone.core,
        );
        setEventVolumeColor(marker.nodeMaterial, tone.halo);
        setEventVolumeColor(
          marker.nodeCoreMaterial,
          tone.core,
        );
        setEventVolumeColor(
          marker.crisisMaterial,
          tone.core,
        );
        setEventVolumeColor(marker.systemMaterial, tone.halo);
        setEventVolumeColor(
          marker.systemCoreMaterial,
          tone.core,
        );
        if (!site) continue;
        const normal = geographicVector(site[0], site[1]);
        marker.normal.copy(normal);
        marker.influence.position
          .copy(normal)
          .multiplyScalar(1.014);
        marker.siteVolume.position
          .copy(normal)
          .multiplyScalar(1.025);
        marker.growthGroup.position
          .copy(normal)
          .multiplyScalar(1.014);
        marker.nodeGroup.position
          .copy(normal)
          .multiplyScalar(1.035);
        marker.crisisGroup.position
          .copy(normal)
          .multiplyScalar(1.03);
        marker.systemGroup.position
          .copy(normal)
          .multiplyScalar(1.014);
        marker.surfaceQuaternion.setFromUnitVectors(
          this.eventSurfaceAxis,
          normal,
        );
        marker.influence.quaternion.copy(marker.surfaceQuaternion);
        marker.growthGroup.quaternion.copy(
          marker.surfaceQuaternion,
        );
        marker.nodeGroup.quaternion.copy(
          marker.surfaceQuaternion,
        );
        marker.crisisGroup.quaternion.copy(
          marker.surfaceQuaternion,
        );
        marker.systemGroup.quaternion.copy(
          marker.surfaceQuaternion,
        );
      }

      const useSyntheticMovementRoutes =
        event?.mode === "movement" && !event?.routes?.length;
      const reverseSynthetic =
        event?.flow === "diverge" || event?.id === "T1-014";
      for (
        let index = 0;
        index < this.genericEventRoutes.length;
        index += 1
      ) {
        const routeEntry = this.genericEventRoutes[index];
        const recordedRoute = event?.routes?.[index];
        const fallbackRoute = useSyntheticMovementRoutes
          ? GLOBAL_MOVEMENT_ROUTES[index]
          : null;
        const route = recordedRoute || (
          fallbackRoute && reverseSynthetic
            ? [
              fallbackRoute[2],
              fallbackRoute[3],
              fallbackRoute[0],
              fallbackRoute[1],
            ]
            : fallbackRoute
        );
        routeEntry.active = Boolean(route);
        routeEntry.synthetic = Boolean(route && !recordedRoute);
        routeEntry.line.material.color.setHex(tone.route);
        routeEntry.reverseLine.material.color.setHex(tone.route);
        setEventVolumeColor(
          routeEntry.ribbon.material,
          tone.route,
        );
        setEventVolumeColor(
          routeEntry.reverseRibbon.material,
          tone.route,
        );
        setEventVolumeColor(routeEntry.head.material, tone.core);
        setEventVolumeColor(routeEntry.join.material, tone.core);
        setEventVolumeColor(routeEntry.brace.material, tone.core);
        const routeBlending = crisis
          ? THREE.NormalBlending
          : THREE.AdditiveBlending;
        routeEntry.line.material.blending = routeBlending;
        routeEntry.reverseLine.material.blending = routeBlending;
        routeEntry.line.material.needsUpdate = true;
        routeEntry.reverseLine.material.needsUpdate = true;
        if (!route) {
          routeEntry.line.geometry.setDrawRange(0, 0);
          routeEntry.reverseLine.geometry.setDrawRange(0, 0);
          continue;
        }

        const start = geographicVector(route[0], route[1]);
        const end = geographicVector(route[2], route[3]);
        for (
          let step = 0;
          step <= GENERIC_EVENT_ROUTE_STEPS;
          step += 1
        ) {
          const amount = step / GENERIC_EVENT_ROUTE_STEPS;
          const point = greatCircleVector(start, end, amount);
          const offset = step * 3;
          routeEntry.positions[offset] = point.x;
          routeEntry.positions[offset + 1] = point.y;
          routeEntry.positions[offset + 2] = point.z;
          const reverseOffset =
            (GENERIC_EVENT_ROUTE_STEPS - step) * 3;
          routeEntry.reversePositions[reverseOffset] = point.x;
          routeEntry.reversePositions[reverseOffset + 1] = point.y;
          routeEntry.reversePositions[reverseOffset + 2] = point.z;
        }
        for (
          let step = 0;
          step <= GENERIC_EVENT_ROUTE_STEPS;
          step += 1
        ) {
          const centerOffset = step * 3;
          const previousOffset =
            Math.max(0, step - 1) * 3;
          const nextOffset =
            Math.min(GENERIC_EVENT_ROUTE_STEPS, step + 1) * 3;
          this.eventRoutePoint.set(
            routeEntry.positions[centerOffset],
            routeEntry.positions[centerOffset + 1],
            routeEntry.positions[centerOffset + 2],
          );
          this.eventRouteTangent.set(
            routeEntry.positions[nextOffset] -
              routeEntry.positions[previousOffset],
            routeEntry.positions[nextOffset + 1] -
              routeEntry.positions[previousOffset + 1],
            routeEntry.positions[nextOffset + 2] -
              routeEntry.positions[previousOffset + 2],
          ).normalize();
          this.eventRouteNormal
            .copy(this.eventRoutePoint)
            .normalize();
          this.eventRouteSide
            .crossVectors(
              this.eventRouteNormal,
              this.eventRouteTangent,
            )
            .normalize();
          this.eventRouteRadial
            .crossVectors(
              this.eventRouteTangent,
              this.eventRouteSide,
            )
            .normalize();
          if (
            this.eventRouteRadial.dot(
              this.eventRouteNormal,
            ) < 0
          ) {
            this.eventRouteRadial.multiplyScalar(-1);
          }
          const tubeRadius = routeEntry.synthetic
            ? 0.0092
            : 0.0082;
          for (
            let side = 0;
            side < GENERIC_EVENT_TUBE_SIDES;
            side += 1
          ) {
            const angle = (
              side / GENERIC_EVENT_TUBE_SIDES
            ) * Math.PI * 2;
            const sideWeight = Math.cos(angle) * tubeRadius;
            const radialWeight =
              Math.sin(angle) * tubeRadius;
            const ribbonOffset = (
              step * GENERIC_EVENT_TUBE_SIDES + side
            ) * 3;
            const reverseRibbonOffset = (
              (
                GENERIC_EVENT_ROUTE_STEPS - step
              ) * GENERIC_EVENT_TUBE_SIDES + side
            ) * 3;
            const x =
              this.eventRoutePoint.x +
              this.eventRouteSide.x * sideWeight +
              this.eventRouteRadial.x * radialWeight;
            const y =
              this.eventRoutePoint.y +
              this.eventRouteSide.y * sideWeight +
              this.eventRouteRadial.y * radialWeight;
            const z =
              this.eventRoutePoint.z +
              this.eventRouteSide.z * sideWeight +
              this.eventRouteRadial.z * radialWeight;
            routeEntry.ribbonPositions[ribbonOffset] = x;
            routeEntry.ribbonPositions[ribbonOffset + 1] = y;
            routeEntry.ribbonPositions[ribbonOffset + 2] = z;
            routeEntry.reverseRibbonPositions[
              reverseRibbonOffset
            ] = x;
            routeEntry.reverseRibbonPositions[
              reverseRibbonOffset + 1
            ] = y;
            routeEntry.reverseRibbonPositions[
              reverseRibbonOffset + 2
            ] = z;
          }
        }
        routeEntry.line.geometry.attributes.position.needsUpdate = true;
        routeEntry.reverseLine.geometry.attributes.position.needsUpdate =
          true;
        routeEntry.ribbon.geometry.attributes.position.needsUpdate = true;
        routeEntry.reverseRibbon.geometry.attributes.position.needsUpdate =
          true;
        routeEntry.ribbon.geometry.computeVertexNormals();
        routeEntry.reverseRibbon.geometry.computeVertexNormals();
        routeEntry.line.geometry.computeBoundingSphere();
        routeEntry.reverseLine.geometry.computeBoundingSphere();
        routeEntry.ribbon.geometry.computeBoundingSphere();
        routeEntry.reverseRibbon.geometry.computeBoundingSphere();
        this.orientGenericRouteObject(
          routeEntry.join,
          routeEntry,
          0.5,
        );
        this.configureGenericRouteBrace(routeEntry);
      }
      this.configureChoreographyActors(event);
    }

    configureChoreographyActorForm(actor, form, scene) {
      const { parts } = actor;
      actor.hasDetailedModel = false;
      for (const object of actor.group.children) {
        object.visible = false;
      }
      parts.core.position.set(0, 0, 0.012);
      parts.core.scale.setScalar(1);
      parts.shell.position.set(0, 0, 0.01);
      parts.shell.scale.setScalar(1);
      parts.fragment.position.set(0, 0, 0.014);
      parts.fragment.scale.setScalar(1);
      parts.fragment.rotation.set(0, 0, 0);
      parts.plate.position.set(0, 0, 0.008);
      parts.plate.scale.set(1, 1, 1);
      parts.plate.rotation.set(0, 0, 0);
      parts.column.position.set(0, 0, 0.045);
      parts.column.scale.set(1, 1, 1);
      parts.ring.position.set(0, 0, 0.008);
      parts.ring.scale.setScalar(1);
      parts.ring.rotation.set(0, 0, 0);
      parts.carrier.position.set(0, 0, 0.012);
      parts.carrier.scale.set(1, 1, 1);
      parts.carrier.rotation.set(0, 0, 0);
      const blockLayouts = [
        [-0.026, -0.006, 0.031, 1],
        [0.018, 0.012, 0.023, 0.74],
        [0.004, -0.022, 0.016, 0.52],
      ];
      for (const [index, block] of parts.blocks.entries()) {
        const [x, y, z, height] = blockLayouts[index];
        block.position.set(x, y, z);
        block.scale.set(1, 1, height);
        block.rotation.set(0, 0, 0);
      }
      for (const [index, satellite] of parts.satellites.entries()) {
        const direction = index === 0 ? -1 : 1;
        satellite.position.set(
          direction * 0.033,
          direction * -0.013,
          0.016,
        );
        satellite.scale.setScalar(0.58);
      }
      for (const model of Object.values(parts.models)) {
        model.position.set(0, 0, 0.006);
        model.rotation.set(
          0,
          0,
          model.userData.choreographyBaseRotationZ || 0,
        );
        model.scale.setScalar(1);
        poseChoreographyHumanRig(model, 0, 0);
      }

      const detailedModel = parts.models[scene];
      for (const material of [
        actor.solidMaterial,
        actor.coreMaterial,
        actor.haloMaterial,
      ]) {
        const nextMap =
          detailedModel?.material === material
            ? detailedModel.geometry.userData.map || null
            : null;
        const nextTransparent = detailedModel?.material !== material;
        if (
          material.map !== nextMap ||
          material.transparent !== nextTransparent
        ) {
          material.map = nextMap;
          material.transparent = nextTransparent;
          material.needsUpdate = true;
        }
      }
      if (detailedModel) {
        detailedModel.material.color.setHex(0xffffff);
        actor.hasDetailedModel = true;
        detailedModel.visible = true;
        if (scene === "cell_colony") {
          parts.core.visible = true;
          parts.core.position.z = 0.052;
          parts.core.scale.setScalar(0.88);
        }
        return;
      }

      if (form === "fragment") {
        parts.fragment.visible = true;
      } else if (form === "plate") {
        parts.plate.visible = true;
      } else if (form === "field") {
        parts.shell.visible = true;
        parts.ring.visible = true;
        parts.shell.scale.set(1.35, 0.88, 0.46);
      } else if (form === "cell") {
        parts.core.visible = true;
        parts.shell.visible = true;
        for (const satellite of parts.satellites) {
          satellite.visible = true;
        }
      } else if (form === "growth") {
        parts.column.visible = true;
        parts.core.visible = true;
        parts.core.position.z = 0.102;
        for (const satellite of parts.satellites) {
          satellite.visible = true;
          satellite.position.z = 0.088;
        }
      } else if (form === "artifact") {
        parts.fragment.visible = true;
        parts.plate.visible = true;
        parts.fragment.scale.setScalar(0.62);
        parts.fragment.position.z = 0.042;
        parts.plate.scale.set(0.72, 0.72, 0.7);
      } else if (form === "node") {
        parts.ring.visible = true;
        parts.core.visible = true;
      } else if (form === "signal") {
        parts.ring.visible = true;
        parts.core.visible = true;
        parts.shell.visible = true;
        parts.shell.scale.setScalar(0.72);
      } else if (form === "carrier") {
        parts.carrier.visible = true;
        parts.core.visible = true;
        parts.core.position.x = 0.018;
        parts.core.scale.setScalar(0.62);
      } else if (form === "orbital") {
        parts.ring.visible = true;
        parts.core.visible = true;
        for (const satellite of parts.satellites) {
          satellite.visible = true;
        }
        parts.ring.scale.set(1.18, 0.74, 1);
      } else if (form === "population") {
        parts.core.visible = true;
        for (const satellite of parts.satellites) {
          satellite.visible = true;
        }
        parts.core.scale.setScalar(0.86);
      } else if (form === "settlement") {
        for (const block of parts.blocks) {
          block.visible = true;
        }
      } else if (form === "agriculture") {
        parts.plate.visible = true;
        parts.plate.scale.set(1.08, 1.08, 0.42);
        for (const satellite of parts.satellites) {
          satellite.visible = true;
          satellite.scale.set(0.42, 0.42, 0.22);
        }
      } else if (form === "industry") {
        parts.column.visible = true;
        for (const block of parts.blocks) {
          block.visible = true;
        }
        parts.column.scale.set(0.9, 1.18, 0.9);
      } else if (form === "institution") {
        parts.ring.visible = true;
        for (const block of parts.blocks) {
          block.visible = true;
          block.scale.multiplyScalar(0.72);
        }
      } else if (form === "contraction") {
        parts.ring.visible = true;
        parts.shell.visible = true;
        parts.shell.scale.setScalar(0.8);
      } else if (form === "response") {
        parts.ring.visible = true;
        parts.core.visible = true;
        parts.shell.visible = true;
        parts.shell.scale.setScalar(0.72);
      } else if (form === "damage") {
        for (const block of parts.blocks) {
          block.visible = true;
        }
      }
    }

    configureChoreographyActors(event) {
      const choreography = event?.choreography;
      this.choreographyRevision =
        choreography?.revision || null;
      this.choreographyScene = choreography?.scene || null;
      this.choreographyActorCount = 0;
      this.choreographySensitive = false;
      this.choreographyForcedDisplacement = false;
      this.choreographyActorGroup.visible = false;
      for (const actor of this.choreographyActors) {
        actor.active = false;
        actor.hasDetailedModel = false;
        actor.modelKey = null;
        actor.group.visible = false;
        actor.routeEntry = null;
      }
      if (!choreography) return;

      const profile =
        CHOREOGRAPHY_SCENE_PROFILES[choreography.scene];
      if (!profile) return;
      const sensitivity = Array.isArray(choreography.sensitivity)
        ? choreography.sensitivity
        : [];
      this.choreographyForcedDisplacement =
        sensitivity.includes("forced_displacement") ||
        sensitivity.includes("enslavement");
      this.choreographySensitive = sensitivity.length > 0;
      const requestedDensity = Math.round(
        clampNumber(
          Number(choreography.density) || 8,
          6,
          CHOREOGRAPHY_ACTOR_LIMIT,
        ),
      );
      const requestedEventModelVariant =
        choreography.scene === "orbital_system"
          ? CHOREOGRAPHY_EVENT_MODEL_VARIANTS[event.id]
          : null;
      const eventModelVariant =
        requestedEventModelVariant &&
        this.choreographyModelGeometries[
          requestedEventModelVariant.modelKey
        ]
          ? requestedEventModelVariant
          : null;
      this.choreographyActorCount = Math.min(
        requestedDensity,
        this.choreographyForcedDisplacement
          ? 10
          : eventModelVariant?.actorLimit ??
            CHOREOGRAPHY_ACTOR_LIMIT,
      );
      const tone =
        GENERIC_EVENT_TONES[event?.tone] ||
        GENERIC_EVENT_TONES.neutral;
      const solidColor = this.choreographyForcedDisplacement
        ? GENERIC_EVENT_TONES.neutral.halo
        : tone.halo;
      const coreColor = this.choreographyForcedDisplacement
        ? GENERIC_EVENT_TONES.neutral.core
        : tone.core;
      const activeRoutes = this.genericEventRoutes.filter(
        (routeEntry) => routeEntry.active,
      );
      const sites = Array.isArray(event?.sites) ? event.sites : [];

      for (
        let index = 0;
        index < this.choreographyActorCount;
        index += 1
      ) {
        const actor = this.choreographyActors[index];
        actor.active = true;
        actor.form = this.choreographyForcedDisplacement
          ? "population"
          : profile.form;
        const variantModelKey = eventModelVariant?.modelKey;
        actor.modelKey =
          index < (eventModelVariant?.actorLimit ?? 0) &&
          variantModelKey &&
          actor.parts.models[variantModelKey]
            ? variantModelKey
            : choreography.scene;
        setEventVolumeColor(actor.solidMaterial, solidColor);
        setEventVolumeColor(actor.coreMaterial, coreColor);
        setEventVolumeColor(actor.haloMaterial, solidColor);
        this.configureChoreographyActorForm(
          actor,
          actor.form,
          actor.modelKey,
        );
        actor.yaw =
          (choreographyUnit(event.id, index, 1) - 0.5) *
          Math.PI * 1.6;
        actor.turn =
          (choreographyUnit(event.id, index, 2) - 0.5) *
          Math.PI * 1.2;

        let placement = profile.placement;
        if (placement === "mixed") {
          placement = activeRoutes.length && index % 2
            ? "route"
            : "site";
        }
        if (placement === "route" && !activeRoutes.length) {
          placement = sites.length ? "site" : "global";
        }
        if (placement === "site" && !sites.length) {
          placement = "global";
        }
        actor.placement = placement;

        if (placement === "route") {
          const routeIndex = index % activeRoutes.length;
          const routeEntry = activeRoutes[routeIndex];
          const lane = Math.floor(index / activeRoutes.length);
          const laneCount = Math.ceil(
            (
              this.choreographyActorCount - routeIndex
            ) / activeRoutes.length,
          );
          const target = laneCount > 1
            ? 0.08 + 0.84 * (lane / (laneCount - 1))
            : 0.5;
          actor.routeEntry = routeEntry;
          if (choreography.motion === "meet") {
            actor.routeStart = index % 2 ? 0.96 : 0.04;
            actor.routeEnd =
              0.5 +
              (choreographyUnit(event.id, index, 3) - 0.5) *
                0.055;
          } else if (choreography.motion === "spread") {
            actor.routeStart = 0.04;
            actor.routeEnd = target;
          } else if (choreography.motion === "flow") {
            actor.routeStart = Math.max(0.02, target - 0.28);
            actor.routeEnd = Math.min(0.98, target + 0.12);
          } else {
            actor.routeStart = Math.max(0.02, target - 0.08);
            actor.routeEnd = target;
          }
          if (this.choreographyForcedDisplacement) {
            actor.routeStart = Math.max(0.02, target - 0.035);
            actor.routeEnd = Math.min(0.98, target + 0.035);
          }
        } else if (placement === "site") {
          const site = sites[index % sites.length];
          const cohort = Math.floor(index / sites.length);
          const radius = cohort === 0
            ? 0
            : Math.min(12, 2.5 + 3 * Math.sqrt(cohort));
          const angle =
            cohort * CHOREOGRAPHY_GOLDEN_ANGLE +
            (index % sites.length) * 0.7 +
            choreographyUnit(event.id, index, 4) * 0.4;
          const latitude = clampNumber(
            site[1] + Math.sin(angle) * radius,
            -82,
            82,
          );
          const longitude =
            site[0] +
            Math.cos(angle) * radius /
              Math.max(0.28, Math.cos(site[1] * DEG));
          actor.normal.copy(
            geographicVector(longitude, latitude),
          );
          if (choreography.motion === "spread") {
            actor.startNormal.copy(
              geographicVector(site[0], site[1]),
            );
          } else if (choreography.motion === "gather") {
            actor.startNormal.copy(
              geographicVector(
                longitude + Math.cos(angle) * radius * 1.6,
                clampNumber(
                  latitude + Math.sin(angle) * radius * 1.2,
                  -82,
                  82,
                ),
              ),
            );
          } else {
            actor.startNormal.copy(actor.normal);
          }
        } else if (placement === "orbit") {
          actor.orbitAngle =
            (index / this.choreographyActorCount) *
              Math.PI * 2 +
            choreographyUnit(event.id, index, 5) * 0.12;
        } else {
          const distribution =
            (index + 0.5) / this.choreographyActorCount;
          const latitude =
            Math.asin(1 - distribution * 2) / DEG;
          const longitude =
            (
              index * CHOREOGRAPHY_GOLDEN_ANGLE +
              choreographyUnit(event.id, index, 6) * 0.18
            ) / DEG;
          actor.normal.copy(
            geographicVector(longitude, latitude),
          );
          if (
            choreography.motion === "gather" ||
            choreography.motion === "spread"
          ) {
            actor.startNormal.copy(
              geographicVector(
                longitude +
                  (choreographyUnit(event.id, index, 7) - 0.5) *
                    72,
                clampNumber(
                  latitude +
                    (choreographyUnit(event.id, index, 8) - 0.5) *
                      38,
                  -84,
                  84,
                ),
              ),
            );
          } else {
            actor.startNormal.copy(actor.normal);
          }
        }
      }
    }

    sampleGenericRoute(routeEntry, amount, target) {
      const position = clampNumber(amount, 0, 1) *
        GENERIC_EVENT_ROUTE_STEPS;
      const firstIndex = Math.floor(position);
      const secondIndex = Math.min(
        GENERIC_EVENT_ROUTE_STEPS,
        firstIndex + 1,
      );
      const blend = position - firstIndex;
      const firstOffset = firstIndex * 3;
      const secondOffset = secondIndex * 3;
      target.set(
        routeEntry.positions[firstOffset] +
          (
            routeEntry.positions[secondOffset] -
            routeEntry.positions[firstOffset]
          ) * blend,
        routeEntry.positions[firstOffset + 1] +
          (
            routeEntry.positions[secondOffset + 1] -
            routeEntry.positions[firstOffset + 1]
          ) * blend,
        routeEntry.positions[firstOffset + 2] +
          (
            routeEntry.positions[secondOffset + 2] -
            routeEntry.positions[firstOffset + 2]
          ) * blend,
      );
      return target;
    }

    orientGenericRouteObject(object, routeEntry, amount) {
      this.sampleGenericRoute(
        routeEntry,
        amount,
        this.eventRoutePoint,
      );
      const comparisonAmount = amount < 0.985
        ? amount + 0.015
        : amount - 0.015;
      this.sampleGenericRoute(
        routeEntry,
        comparisonAmount,
        this.eventRouteNext,
      );
      if (amount < 0.985) {
        this.eventRouteTangent
          .copy(this.eventRouteNext)
          .sub(this.eventRoutePoint);
      } else {
        this.eventRouteTangent
          .copy(this.eventRoutePoint)
          .sub(this.eventRouteNext);
      }
      this.eventRouteTangent.normalize();
      this.eventRouteNormal
        .copy(this.eventRoutePoint)
        .normalize();
      this.eventRouteSide
        .crossVectors(
          this.eventRouteNormal,
          this.eventRouteTangent,
        )
        .normalize();
      this.eventRouteMatrix.makeBasis(
        this.eventRouteTangent,
        this.eventRouteSide,
        this.eventRouteNormal,
      );
      object.position.copy(this.eventRoutePoint);
      object.quaternion.setFromRotationMatrix(
        this.eventRouteMatrix,
      );
    }

    configureGenericRouteBrace(routeEntry) {
      for (const [braceIndex, amount] of [0.34, 0.66].entries()) {
        this.sampleGenericRoute(
          routeEntry,
          amount,
          this.eventRoutePoint,
        );
        this.sampleGenericRoute(
          routeEntry,
          amount + 0.015,
          this.eventRouteNext,
        );
        this.eventRouteTangent
          .copy(this.eventRouteNext)
          .sub(this.eventRoutePoint)
          .normalize();
        this.eventRouteNormal
          .copy(this.eventRoutePoint)
          .normalize();
        this.eventRouteSide
          .crossVectors(
            this.eventRouteNormal,
            this.eventRouteTangent,
          )
          .normalize();
        const beam = routeEntry.braceBeams[braceIndex];
        beam.position.copy(this.eventRoutePoint);
        beam.quaternion.setFromUnitVectors(
          this.eventBeamAxis,
          this.eventRouteSide,
        );
        beam.scale.set(1, 0.054, 1);
      }
    }

    resetGenericEventVisuals() {
      this.genericEventField.visible = false;
      this.genericEventRim.visible = false;
      this.genericEmergenceGlobal.visible = false;
      this.genericCrisisGlobal.visible = false;
      this.choreographyActorGroup.visible = false;
      this.genericEventField.scale.setScalar(1);
      this.genericEventRim.scale.setScalar(1);
      this.genericCrisisGlobal.scale.setScalar(1);
      for (const shell of this.genericPlanetaryShells) {
        shell.visible = false;
      }
      for (const marker of this.genericEventMarkers) {
        marker.influence.visible = false;
        marker.siteVolume.visible = false;
        marker.growthGroup.visible = false;
        marker.nodeGroup.visible = false;
        marker.crisisGroup.visible = false;
        marker.systemGroup.visible = false;
      }
      for (const actor of this.choreographyActors) {
        actor.group.visible = false;
      }
      for (const routeEntry of this.genericEventRoutes) {
        routeEntry.line.visible = false;
        routeEntry.reverseLine.visible = false;
        routeEntry.ribbon.visible = false;
        routeEntry.reverseRibbon.visible = false;
        routeEntry.head.visible = false;
        routeEntry.join.visible = false;
        routeEntry.brace.visible = false;
        routeEntry.line.geometry.setDrawRange(0, 0);
        routeEntry.reverseLine.geometry.setDrawRange(0, 0);
        routeEntry.ribbon.geometry.setDrawRange(0, 0);
        routeEntry.reverseRibbon.geometry.setDrawRange(0, 0);
      }
    }

    showGenericRouteTube(routeEntry, opacity, progress = 1) {
      const boundedProgress = clampNumber(progress, 0, 1);
      routeEntry.ribbon.visible = opacity > 0.001;
      routeEntry.ribbon.material.opacity = opacity;
      routeEntry.ribbon.geometry.setDrawRange(
        0,
        Math.max(
          GENERIC_EVENT_TUBE_SIDES * 6,
          Math.ceil(
            GENERIC_EVENT_ROUTE_STEPS * boundedProgress,
          ) * GENERIC_EVENT_TUBE_SIDES * 6,
        ),
      );
    }

    showGenericReverseRouteTube(
      routeEntry,
      opacity,
      progress = 1,
    ) {
      const boundedProgress = clampNumber(progress, 0, 1);
      routeEntry.reverseRibbon.visible = opacity > 0.001;
      routeEntry.reverseRibbon.material.opacity = opacity;
      routeEntry.reverseRibbon.geometry.setDrawRange(
        0,
        Math.max(
          GENERIC_EVENT_TUBE_SIDES * 6,
          Math.ceil(
            GENERIC_EVENT_ROUTE_STEPS * boundedProgress,
          ) * GENERIC_EVENT_TUBE_SIDES * 6,
        ),
      );
    }

    updatePlanetaryEvent(event, phase, presence) {
      const visibilityScale = this.eventScreenScale;
      const transition = smootherstepNumber(0.02, 0.72, phase);
      this.genericEventField.visible = true;
      this.genericEventField.material.opacity =
        presence * (0.075 + transition * 0.06);
      this.genericEventField.scale.setScalar(
        1 + transition * 0.008,
      );
      this.genericEventRim.visible = true;
      this.genericEventRim.material.opacity =
        presence * (0.07 + transition * 0.07);
      this.genericEventRim.scale.setScalar(
        0.982 + transition * 0.024,
      );
      for (
        let index = 0;
        index < this.genericPlanetaryShells.length;
        index += 1
      ) {
        const shell = this.genericPlanetaryShells[index];
        const shellProgress = smootherstepNumber(
          index * 0.14,
          0.68 + index * 0.14,
          phase,
        );
        shell.visible = shellProgress > 0.001;
        shell.material.opacity =
          presence * shellProgress * (0.16 - index * 0.035);
        shell.scale.setScalar(
          0.975 +
            shellProgress * (0.035 + index * 0.018),
        );
      }

      for (
        let index = 0;
        index < event.sites.length;
        index += 1
      ) {
        const marker = this.genericEventMarkers[index];
        if (!marker) break;
        marker.influence.visible = true;
        marker.siteVolume.visible = transition > 0.001;
        marker.influence.material.opacity = presence * 0.12;
        marker.influence.scale.setScalar(
          (0.8 + transition * 0.7) * visibilityScale,
        );
        marker.siteVolumeMaterial.opacity =
          presence * transition * 0.52;
        marker.siteVolume.scale.setScalar(
          (0.55 + transition * 0.7) * visibilityScale,
        );
      }
    }

    updateEmergenceEvent(event, phase, presence) {
      const visibilityScale = this.eventScreenScale;
      if (event.global) {
        this.genericEventField.visible = true;
        this.genericEventField.material.opacity = presence * 0.035;
      }
      const reveal = smootherstepNumber(0.02, 0.48, phase);
      if (!event.sites.length) {
        this.genericEmergenceGlobal.visible = true;
        const separation =
          (0.018 + reveal * 0.065) * visibilityScale;
        for (const cell of this.genericEmergenceCells) {
          cell.shell.position.x = cell.direction * separation;
          cell.core.position.x = cell.direction * separation;
          cell.shell.material.opacity =
            presence * reveal * 0.62;
          cell.core.material.opacity = presence * reveal;
          cell.shell.scale.setScalar(
            (0.5 + reveal * 0.5) * visibilityScale,
          );
          cell.core.scale.setScalar(
            (0.5 + reveal * 0.5) * visibilityScale,
          );
        }
      }
      for (
        let index = 0;
        index < event.sites.length;
        index += 1
      ) {
        const marker = this.genericEventMarkers[index];
        if (!marker) break;
        marker.growthGroup.visible = reveal > 0.001;
        marker.influence.visible = reveal > 0.001;
        marker.growthMaterial.opacity = presence * reveal * 0.88;
        marker.growthCoreMaterial.opacity = presence * reveal;
        marker.influence.material.opacity =
          presence * reveal * 0.11;
        const crownScale =
          (0.46 + reveal * 0.54) * visibilityScale;
        marker.growthGroup.scale.set(
          crownScale,
          crownScale,
          Math.max(0.025, reveal) * visibilityScale,
        );
        marker.influence.scale.setScalar(
          (0.38 + reveal * 0.37) * visibilityScale,
        );
      }
      const branchReveal = smootherstepNumber(0.42, 0.72, phase);
      for (const routeEntry of this.genericEventRoutes) {
        if (!routeEntry.active || routeEntry.synthetic) continue;
        routeEntry.line.visible = branchReveal > 0.001;
        routeEntry.line.material.opacity =
          presence * branchReveal * 0.5;
        routeEntry.line.geometry.setDrawRange(
          0,
          GENERIC_EVENT_ROUTE_STEPS + 1,
        );
        this.showGenericRouteTube(
          routeEntry,
          presence * branchReveal * 0.5,
        );
      }
    }

    updateNetworkEvent(event, phase, presence) {
      const visibilityScale = this.eventScreenScale;
      if (event.global) {
        this.genericEventField.visible = true;
        this.genericEventField.material.opacity = presence * 0.025;
      }
      const nodeReveal = smootherstepNumber(0.02, 0.18, phase);
      for (
        let index = 0;
        index < event.sites.length;
        index += 1
      ) {
        const marker = this.genericEventMarkers[index];
        if (!marker) break;
        marker.nodeGroup.visible = nodeReveal > 0.001;
        marker.influence.visible = nodeReveal > 0.001;
        marker.nodeMaterial.opacity = presence * nodeReveal * 0.92;
        marker.nodeCoreMaterial.opacity =
          presence * nodeReveal * 0.88;
        marker.nodeGroup.scale.setScalar(
          (0.82 + nodeReveal * 0.18) * visibilityScale,
        );
        marker.influence.material.opacity =
          presence * nodeReveal * 0.09;
        marker.influence.scale.setScalar(
          0.52 * visibilityScale,
        );
      }
      const connection = smootherstepNumber(0.08, 0.54, phase);
      const halfCount = Math.max(
        2,
        Math.ceil(
          GENERIC_EVENT_ROUTE_STEPS * 0.5 * connection,
        ) + 1,
      );
      const joined = smootherstepNumber(0.42, 0.62, phase);
      for (const routeEntry of this.genericEventRoutes) {
        if (!routeEntry.active || routeEntry.synthetic) continue;
        routeEntry.line.visible = connection > 0.001;
        routeEntry.reverseLine.visible = connection > 0.001;
        routeEntry.line.material.opacity = presence * 0.82;
        routeEntry.reverseLine.material.opacity = presence * 0.82;
        routeEntry.line.geometry.setDrawRange(0, halfCount);
        routeEntry.reverseLine.geometry.setDrawRange(0, halfCount);
        routeEntry.join.visible = joined > 0.001;
        routeEntry.join.material.opacity = presence * joined;
        routeEntry.join.scale.setScalar(
          (1.7 - joined * 0.7) * visibilityScale,
        );
        this.showGenericRouteTube(
          routeEntry,
          presence * connection * 0.72,
          connection * 0.5,
        );
        this.showGenericReverseRouteTube(
          routeEntry,
          presence * connection * 0.72,
          connection * 0.5,
        );
      }
    }

    updateMovementEvent(event, phase, presence) {
      const visibilityScale = this.eventScreenScale;
      if (event.global) {
        this.genericEventField.visible = true;
        this.genericEventField.material.opacity = presence * 0.025;
      }
      const moving = this.earthUniforms.uMotion.value > 0.5;
      for (
        let index = 0;
        index < this.genericEventRoutes.length;
        index += 1
      ) {
        const routeEntry = this.genericEventRoutes[index];
        if (!routeEntry.active) continue;
        const travel = moving
          ? smootherstepNumber(
            0.02 + index * 0.025,
            Math.min(0.82, 0.62 + index * 0.025),
            phase,
          )
          : 1;
        const trailProgress = moving ? travel : 1;
        const drawCount = Math.max(
          2,
          Math.ceil(
            GENERIC_EVENT_ROUTE_STEPS * trailProgress,
          ) + 1,
        );
        routeEntry.line.visible = true;
        routeEntry.line.material.opacity = presence * 0.88;
        routeEntry.line.geometry.setDrawRange(0, drawCount);
        this.showGenericRouteTube(
          routeEntry,
          presence * 0.78,
          trailProgress,
        );
        routeEntry.head.visible = true;
        routeEntry.head.material.opacity = presence;
        routeEntry.head.scale.setScalar(
          (routeEntry.synthetic ? 1.55 : 1.22) *
            visibilityScale,
        );
        this.orientGenericRouteObject(
          routeEntry.head,
          routeEntry,
          travel,
        );
      }
      const arrival = smootherstepNumber(0.52, 0.72, phase);
      for (
        let index = 0;
        index < event.sites.length;
        index += 1
      ) {
        const marker = this.genericEventMarkers[index];
        if (!marker) break;
        marker.nodeGroup.visible = true;
        marker.influence.visible = true;
        marker.nodeMaterial.opacity =
          presence * (0.24 + arrival * 0.58);
        marker.nodeCoreMaterial.opacity = presence * 0.72;
        marker.nodeGroup.scale.setScalar(
          (0.72 + arrival * 0.28) * visibilityScale,
        );
        marker.influence.material.opacity = presence * 0.075;
        marker.influence.scale.setScalar(0.45 * visibilityScale);
      }
    }

    updateCrisisEvent(event, phase, presence) {
      const visibilityScale = this.eventScreenScale;
      this.genericEventField.visible = true;
      this.genericEventField.material.opacity = presence * (
        event.global
          ? 0.14 + smoothstepNumber(0.12, 0.56, phase) * 0.06
          : 0.055
      );
      if (!event.sites.length) {
        this.genericEventRim.visible = true;
        this.genericEventRim.material.opacity = presence * 0.16;
        this.genericEventRim.scale.setScalar(1.05 - phase * 0.04);
      }
      const collapse = smoothstepNumber(0.04, 0.6, phase);
      const ringScale = 2.7 - collapse * 1.85;
      if (!event.sites.length) {
        this.genericCrisisGlobal.visible = true;
        const globalRingScale = 1.11 - collapse * 0.11;
        this.genericCrisisGlobal.scale.setScalar(
          globalRingScale,
        );
        for (const segment of this.genericCrisisSegments) {
          segment.material.opacity = presence * 0.82;
        }
      }
      for (
        let index = 0;
        index < event.sites.length;
        index += 1
      ) {
        const marker = this.genericEventMarkers[index];
        if (!marker) break;
        marker.crisisGroup.visible = true;
        marker.siteVolume.visible = true;
        marker.crisisMaterial.opacity = presence * 0.96;
        marker.crisisGroup.scale.setScalar(
          ringScale * visibilityScale,
        );
        marker.siteVolumeMaterial.opacity = presence * 0.28;
        marker.siteVolume.scale.setScalar(
          (0.62 + collapse * 0.28) * visibilityScale,
        );
      }
      const withdrawal =
        1 - smootherstepNumber(0.46, 0.92, phase);
      const routeProgress = 0.2 + withdrawal * 0.18;
      const segmentCount = Math.max(
        2,
        Math.floor(
          GENERIC_EVENT_ROUTE_STEPS * routeProgress,
        ),
      );
      for (const routeEntry of this.genericEventRoutes) {
        if (!routeEntry.active || routeEntry.synthetic) continue;
        routeEntry.line.visible = true;
        routeEntry.reverseLine.visible = true;
        routeEntry.line.material.opacity = presence * 0.42;
        routeEntry.reverseLine.material.opacity = presence * 0.42;
        routeEntry.line.geometry.setDrawRange(0, segmentCount);
        routeEntry.reverseLine.geometry.setDrawRange(0, segmentCount);
        this.showGenericRouteTube(
          routeEntry,
          presence * (0.32 + withdrawal * 0.2),
          routeProgress,
        );
        this.showGenericReverseRouteTube(
          routeEntry,
          presence * (0.32 + withdrawal * 0.2),
          routeProgress,
        );
      }
    }

    updateSystemEvent(event, phase, presence) {
      const visibilityScale = this.eventScreenScale;
      if (event.global) {
        this.genericEventField.visible = true;
        this.genericEventField.material.opacity = presence * 0.025;
      }
      const lock = smootherstepNumber(0.02, 0.5, phase);
      for (
        let index = 0;
        index < event.sites.length;
        index += 1
      ) {
        const marker = this.genericEventMarkers[index];
        if (!marker) break;
        marker.influence.visible = lock > 0.001;
        marker.systemGroup.visible = lock > 0.001;
        marker.influence.material.opacity = presence * lock * 0.13;
        marker.influence.scale.setScalar(
          (0.32 + lock * 0.98) * visibilityScale,
        );
        marker.systemMaterial.opacity = presence * lock * 0.88;
        marker.systemCoreMaterial.opacity = presence * lock;
        const frameScale =
          (1.48 - lock * 0.48) * visibilityScale;
        marker.systemGroup.scale.set(
          frameScale,
          frameScale,
          Math.max(0.025, lock) * visibilityScale,
        );
      }
      for (
        let index = 0;
        index < this.genericEventRoutes.length;
        index += 1
      ) {
        const routeEntry = this.genericEventRoutes[index];
        if (!routeEntry.active || routeEntry.synthetic) continue;
        const beam = smootherstepNumber(
          0.1 + index * 0.02,
          Math.min(0.68, 0.44 + index * 0.02),
          phase,
        );
        const brace = smootherstepNumber(
          0.38 + index * 0.015,
          Math.min(0.78, 0.62 + index * 0.015),
          phase,
        );
        routeEntry.line.visible = beam > 0.001;
        routeEntry.line.material.opacity = presence * beam * 0.68;
        routeEntry.line.geometry.setDrawRange(
          0,
          Math.max(
            2,
            Math.ceil(
              GENERIC_EVENT_ROUTE_STEPS * beam,
            ) + 1,
          ),
        );
        this.showGenericRouteTube(
          routeEntry,
          presence * beam * 0.68,
          beam,
        );
        routeEntry.brace.visible = brace > 0.001;
        routeEntry.brace.material.opacity = presence * brace;
        for (const braceBeam of routeEntry.braceBeams) {
          braceBeam.scale.set(
            1,
            Math.max(0.001, 0.054 * brace),
            1,
          );
        }
      }
    }

    applyChoreographyContextStrength(event, presence) {
      const choreography = event?.choreography;
      if (!choreography) return;
      const fieldStrength = clampNumber(
        Number(choreography.fieldStrength) || 0,
        0,
        0.18,
      );
      const routeStrength = clampNumber(
        Number(choreography.routeStrength) || 0,
        0,
        0.45,
      );
      const contextScale = this.choreographySensitive ? 0.34 : 0.46;
      if (this.genericEventField.visible) {
        this.genericEventField.material.opacity = Math.min(
          this.genericEventField.material.opacity,
          presence * fieldStrength,
        );
      }
      if (this.genericEventRim.visible) {
        this.genericEventRim.material.opacity = Math.min(
          this.genericEventRim.material.opacity,
          presence * fieldStrength * 0.72,
        );
      }
      for (const shell of this.genericPlanetaryShells) {
        shell.material.opacity *= contextScale;
      }
      for (const cell of this.genericEmergenceCells) {
        cell.shell.material.opacity *= contextScale;
        cell.core.material.opacity *= contextScale;
      }
      for (const segment of this.genericCrisisSegments) {
        segment.material.opacity *= contextScale;
      }
      for (const marker of this.genericEventMarkers) {
        marker.influence.material.opacity *= contextScale;
        marker.siteVolumeMaterial.opacity *= contextScale;
        marker.growthMaterial.opacity *= contextScale;
        marker.growthCoreMaterial.opacity *= contextScale;
        marker.nodeMaterial.opacity *= contextScale;
        marker.nodeCoreMaterial.opacity *= contextScale;
        marker.crisisMaterial.opacity *= contextScale;
        marker.systemMaterial.opacity *= contextScale;
        marker.systemCoreMaterial.opacity *= contextScale;
      }
      for (const routeEntry of this.genericEventRoutes) {
        const lineCap = presence * routeStrength * 0.78;
        const volumeCap = presence * routeStrength;
        routeEntry.line.material.opacity = Math.min(
          routeEntry.line.material.opacity,
          lineCap,
        );
        routeEntry.reverseLine.material.opacity = Math.min(
          routeEntry.reverseLine.material.opacity,
          lineCap,
        );
        routeEntry.ribbon.material.opacity = Math.min(
          routeEntry.ribbon.material.opacity,
          volumeCap,
        );
        routeEntry.reverseRibbon.material.opacity = Math.min(
          routeEntry.reverseRibbon.material.opacity,
          volumeCap,
        );
        if (this.choreographyForcedDisplacement) {
          routeEntry.head.visible = false;
        } else {
          routeEntry.head.material.opacity *= 0.36;
        }
        routeEntry.join.material.opacity *= contextScale;
        routeEntry.brace.material.opacity *= contextScale;
      }
    }

    updateChoreographyModelMotion(actor, scene, actorPhase) {
      const model = actor.parts.models[actor.modelKey || scene];
      if (!model?.visible) return;

      const motionEnabled = this.earthUniforms.uMotion.value > 0.5;
      const weight = this.choreographyForcedDisplacement
        ? 0.35
        : this.choreographySensitive
          ? 0.65
          : 1;
      const side = actor.index % 2 ? -1 : 1;
      const envelope = motionEnabled
        ? Math.sin(Math.PI * actorPhase) * weight
        : 0;
      const remaining = motionEnabled
        ? (1 - actorPhase) * weight
        : 0;
      const routeDistance = Math.abs(
        actor.routeEnd - actor.routeStart,
      );
      const strideCycles = actor.placement === "route"
        ? 1 + Math.round(routeDistance * 6)
        : 1;
      const stride =
        (strideCycles * actorPhase + actor.index * 0.5) *
        Math.PI * 2;

      model.position.set(0, 0, 0.006);
      model.rotation.set(
        0,
        0,
        model.userData.choreographyBaseRotationZ || 0,
      );
      model.scale.setScalar(1);
      if (actor.modelKey === "saturn_v") {
        model.rotation.x = Math.PI * 0.5;
        model.scale.set(1.6, 1.6, 1);
      }

      if (CHOREOGRAPHY_HUMAN_SCENES.has(scene)) {
        if (
          actor.placement === "route" &&
          actor.routeEnd < actor.routeStart
        ) {
          model.rotation.z += Math.PI;
        }
        poseChoreographyHumanRig(
          model,
          stride / (Math.PI * 2),
          envelope * (actor.placement === "route" ? 1 : 0),
        );
        return;
      }

      if (
        scene === "system_contraction" ||
        scene === "settlement_damage"
      ) {
        const collapsePhase = motionEnabled ? actorPhase : 1;
        const collapse =
          smootherstepNumber(0.35, 0.9, collapsePhase) * weight;
        model.position.z -= 0.006 * collapse;
        model.rotation.y = scene === "settlement_damage"
          ? side * 0.06 * collapse
          : 0;
        if (!motionEnabled) return;
      } else if (!motionEnabled) {
        return;
      }

      if (
        scene === "planetary_fragments" ||
        scene === "tectonic_assembly"
      ) {
        model.position.z += 0.008 * remaining;
        model.rotation.y = side * 0.08 * remaining;
      } else if (scene === "ocean_spread") {
        model.position.z += 0.006 * envelope;
        model.rotation.y = side * 0.06 * envelope;
      } else if (scene === "ice_advance") {
        model.position.x -= side * 0.012 * remaining;
      } else if (scene === "climate_shift") {
        model.position.x -= side * 0.018 * remaining;
      } else if (
        scene === "cell_colony" ||
        scene === "epidemic_response"
      ) {
        model.scale.setScalar(1 + 0.07 * envelope);
      } else if (
        scene === "exchange_network" ||
        scene === "knowledge_diffusion"
      ) {
        const direction = Math.sign(
          actor.routeEnd - actor.routeStart,
        ) || 1;
        model.rotation.y = direction * 0.04 * envelope;
      } else if (scene === "maritime_exchange") {
        const swell = Math.sin(stride * 0.5);
        model.position.z +=
          0.004 * (0.5 + 0.5 * swell) * envelope;
        model.rotation.x = 0.05 * swell * envelope;
      } else if (
        scene === "biosphere_growth" ||
        scene === "material_culture" ||
        scene === "settlement_growth" ||
        scene === "agricultural_spread" ||
        scene === "industrial_rise" ||
        scene === "institutional_assembly"
      ) {
        model.position.z -= 0.014 * remaining;
        model.rotation.y = side * 0.06 * remaining;
      }
    }

    updateChoreographyActors(event, phase, presence) {
      const choreography = event?.choreography;
      if (
        !choreography ||
        !this.choreographyActorCount ||
        presence <= 0.001
      ) {
        this.choreographyActorGroup.visible = false;
        return;
      }

      const motion = choreography.motion || "assemble";
      const scale = clampNumber(
        Number(choreography.scale) || 1,
        0.65,
        1.4,
      );
      const elevation = clampNumber(
        Number(choreography.elevation) || 0.035,
        0.01,
        0.1,
      );
      const stagger = clampNumber(
        Number(choreography.stagger) || 0.28,
        0.08,
        0.6,
      );
      const screenScale =
        1 + (this.eventScreenScale - 1) * 0.5;
      const sensitivityScale = this.choreographyForcedDisplacement
        ? 0.76
        : this.choreographySensitive
          ? 0.88
          : 1;
      const actorBaseScale =
        scale * screenScale * sensitivityScale;
      const motionEnabled = this.earthUniforms.uMotion.value > 0.5;
      this.choreographyActorGroup.visible = true;

      for (
        let index = 0;
        index < this.choreographyActors.length;
        index += 1
      ) {
        const actor = this.choreographyActors[index];
        if (!actor.active || index >= this.choreographyActorCount) {
          actor.group.visible = false;
          continue;
        }
        const actorPhase = choreographyActorPhase(
          phase,
          index,
          this.choreographyActorCount,
          stagger,
        );
        if (actorPhase <= 0.001) {
          actor.group.visible = false;
          continue;
        }
        actor.group.visible = true;

        if (actor.placement === "route" && actor.routeEntry) {
          const routeAmount =
            actor.routeStart +
            (actor.routeEnd - actor.routeStart) * actorPhase;
          this.orientGenericRouteObject(
            actor.group,
            actor.routeEntry,
            routeAmount,
          );
          this.choreographyNormal
            .copy(actor.group.position)
            .normalize();
          actor.group.position.addScaledVector(
            this.choreographyNormal,
            elevation * 0.34,
          );
          actor.group.rotateZ(
            actor.yaw * 0.12 +
            actor.turn * (1 - actorPhase) * 0.18,
          );
        } else if (actor.placement === "orbit") {
          const angle =
            actor.orbitAngle +
            (motionEnabled ? Math.PI * 2 * actorPhase : 0);
          const orbitRadius =
            1.08 + elevation +
            (
              motion === "assemble"
                ? (1 - actorPhase) * 0.1
                : 0
            );
          this.choreographyPosition.set(
            Math.cos(angle) * orbitRadius,
            Math.sin(angle) * orbitRadius * 0.42,
            Math.sin(angle) * orbitRadius * 0.9075,
          );
          this.choreographyNormal
            .copy(this.choreographyPosition)
            .normalize();
          actor.group.position.copy(this.choreographyPosition);
          actor.group.quaternion.setFromUnitVectors(
            this.eventSurfaceAxis,
            this.choreographyNormal,
          );
          actor.group.rotateZ(
            actor.yaw * 0.14 +
            actor.turn * (1 - actorPhase) * 0.2,
          );
        } else {
          if (
            motion === "gather" ||
            motion === "spread"
          ) {
            this.choreographyNormal
              .copy(actor.startNormal)
              .lerp(actor.normal, actorPhase)
              .normalize();
          } else {
            this.choreographyNormal.copy(actor.normal);
          }
          let radius = 1.012 + elevation;
          if (motion === "emerge" || motion === "rise") {
            radius = 1.008 + elevation * actorPhase;
          } else if (motion === "settle") {
            radius += (1 - actorPhase) * 0.075;
          } else if (
            motion === "gather" &&
            actor.form === "fragment"
          ) {
            radius += (1 - actorPhase) * 0.13;
          }
          actor.group.position
            .copy(this.choreographyNormal)
            .multiplyScalar(radius);
          actor.group.quaternion.setFromUnitVectors(
            this.eventSurfaceAxis,
            this.choreographyNormal,
          );
          actor.group.rotateZ(
            actor.yaw +
            actor.turn * (1 - actorPhase),
          );
        }

        let scaleX = 1;
        let scaleY = 1;
        let scaleZ = 1;
        if (motion === "gather") {
          scaleX = 0.46 + actorPhase * 0.54;
          scaleY = scaleX;
          scaleZ = 0.58 + actorPhase * 0.42;
        } else if (motion === "emerge") {
          scaleX = 0.08 + actorPhase * 0.92;
          scaleY = scaleX;
          scaleZ = scaleX;
        } else if (motion === "spread") {
          scaleX = 0.42 + actorPhase * 0.58;
          scaleY = 0.7 + actorPhase * 0.3;
          scaleZ = 0.74 + actorPhase * 0.26;
        } else if (motion === "flow") {
          scaleX = 0.82 + actorPhase * 0.18;
          scaleY = 0.9 + actorPhase * 0.1;
          scaleZ = scaleY;
        } else if (motion === "meet") {
          scaleX = 0.56 + actorPhase * 0.44;
          scaleY = scaleX;
          scaleZ = scaleX;
        } else if (motion === "rise") {
          scaleX = 0.72 + actorPhase * 0.28;
          scaleY = scaleX;
          scaleZ = 0.06 + actorPhase * 0.94;
        } else if (motion === "assemble") {
          scaleX = 0.36 + actorPhase * 0.64;
          scaleY = scaleX;
          scaleZ = 0.22 + actorPhase * 0.78;
        } else if (motion === "settle") {
          scaleX = 0.9 + actorPhase * 0.1;
          scaleY = scaleX;
          scaleZ = 0.82 + actorPhase * 0.18;
        } else if (motion === "contract") {
          scaleX = 1.42 - actorPhase * 0.52;
          scaleY = scaleX;
          scaleZ = 1.18 - actorPhase * 0.28;
        }
        if (actor.form === "damage") {
          scaleZ *= 1 - actorPhase * 0.46;
        }
        if (actor.hasDetailedModel) {
          const uniformScale = Math.cbrt(scaleX * scaleY * scaleZ);
          scaleX = uniformScale;
          scaleY = uniformScale;
          scaleZ = uniformScale;
        }
        const semanticScale = actor.hasDetailedModel
          ? CHOREOGRAPHY_MODEL_SCALE * (
            index === 0
              ? 1.3
              : index < 3
                ? 0.84
                : 0.62 +
                  choreographyUnit(event.id, index, 9) * 0.12
          )
          : 1;
        actor.group.scale.set(
          actorBaseScale * semanticScale * scaleX,
          actorBaseScale * semanticScale * scaleY,
          actorBaseScale * semanticScale * scaleZ,
        );
        this.updateChoreographyModelMotion(
          actor,
          choreography.scene,
          actorPhase,
        );

        actor.parts.fragment.rotation.set(
          actor.turn * (1 - actorPhase) * 0.4,
          actor.yaw * (1 - actorPhase) * 0.25,
          0,
        );
        actor.parts.ring.rotation.x =
          actor.form === "orbital"
            ? 0.28 + (1 - actorPhase) * 0.16
            : (1 - actorPhase) * 0.22;
        if (
          actor.form === "cell" ||
          actor.form === "population" ||
          actor.form === "orbital"
        ) {
          for (
            let satelliteIndex = 0;
            satelliteIndex < actor.parts.satellites.length;
            satelliteIndex += 1
          ) {
            const direction = satelliteIndex === 0 ? -1 : 1;
            const separation = 0.018 + actorPhase * 0.015;
            actor.parts.satellites[satelliteIndex].position.set(
              direction * separation,
              direction * -0.011,
              0.015,
            );
          }
        } else if (actor.form === "growth") {
          for (
            let satelliteIndex = 0;
            satelliteIndex < actor.parts.satellites.length;
            satelliteIndex += 1
          ) {
            const direction = satelliteIndex === 0 ? -1 : 1;
            actor.parts.satellites[satelliteIndex].position.set(
              direction * (0.018 + actorPhase * 0.014),
              direction * -0.01,
              0.088,
            );
          }
        }
        const blockLayouts = [
          [-0.026, -0.006, 0.031],
          [0.018, 0.012, 0.023],
          [0.004, -0.022, 0.016],
        ];
        for (
          let blockIndex = 0;
          blockIndex < actor.parts.blocks.length;
          blockIndex += 1
        ) {
          const block = actor.parts.blocks[blockIndex];
          const [x, y, z] = blockLayouts[blockIndex];
          block.position.set(
            x,
            y,
            actor.form === "damage"
              ? z * (1 - actorPhase * 0.42)
              : z,
          );
          block.rotation.set(
            actor.form === "damage"
              ? actor.turn * actorPhase * 0.07
              : 0,
            actor.form === "damage"
              ? (blockIndex - 1) * actorPhase * 0.08
              : 0,
            0,
          );
        }

        let sensitivityOpacity = 1;
        if (this.choreographyForcedDisplacement) {
          sensitivityOpacity = 0.48;
        } else if (this.choreographySensitive) {
          sensitivityOpacity = 0.64;
        }
        if (actor.form === "damage") {
          sensitivityOpacity *= 0.72;
        }
        const actorOpacity =
          presence *
          smootherstepNumber(0, 0.2, actorPhase) *
          sensitivityOpacity;
        actor.solidMaterial.opacity = actorOpacity;
        actor.coreMaterial.opacity = actorOpacity;
        actor.haloMaterial.opacity = actorOpacity;
      }
    }

    updateGenericEvent(event) {
      const presence = event?.presence || 0;
      this.genericEventGroup.visible = presence > 0.001;
      if (!event || presence <= 0.001) {
        this.genericEmergenceGlobal.visible = false;
        this.genericCrisisGlobal.visible = false;
        return;
      }
      const choreographyRevision =
        event?.choreography?.revision || null;
      if (
        event.id !== this.genericEventId ||
        choreographyRevision !== this.choreographyRevision
      ) {
        this.configureGenericEvent(event);
      }

      this.resetGenericEventVisuals();
      const phase = this.earthUniforms.uMotion.value > 0.5
        ? event.phase
        : 1;
      if (event.mode === "planetary") {
        this.updatePlanetaryEvent(event, phase, presence);
      } else if (event.mode === "emergence") {
        this.updateEmergenceEvent(event, phase, presence);
      } else if (event.mode === "network") {
        this.updateNetworkEvent(event, phase, presence);
      } else if (event.mode === "movement") {
        this.updateMovementEvent(event, phase, presence);
      } else if (event.mode === "crisis") {
        this.updateCrisisEvent(event, phase, presence);
      } else {
        this.updateSystemEvent(event, phase, presence);
      }
      this.applyChoreographyContextStrength(event, presence);
      this.updateChoreographyActors(event, phase, presence);
    }

    updateWarMissiles(event) {
      const yearPhase = event?.yearPhase || 0;
      const presence = event
        ? event.presence * smoothstepNumber(0.72, 0.82, yearPhase)
        : 0;
      this.warMissileGroup.visible = presence > 0.001;

      for (
        const [routeIndex, route] of this.warMissileRoutes.entries()
      ) {
        const travel = this.earthUniforms.uMotion.value > 0.5
          ? routeIndex === 0
            ? smootherstepNumber(0.72, 0.93, yearPhase)
            : smootherstepNumber(0.88, 1, yearPhase)
          : 1;
        const coreCount =
          Math.floor((route.coreCount * travel) / 3) * 3;
        const glowCount =
          Math.floor((route.glowCount * travel) / 3) * 3;
        route.core.geometry.setDrawRange(0, coreCount);
        route.glow.geometry.setDrawRange(0, glowCount);
        route.core.material.opacity = presence * 0.72;
        route.glow.material.opacity = presence * 0.16;
        route.head.visible = presence > 0.001;
        route.head.material.opacity = presence * 0.92;

        const point = route.curve.getPointAt(travel);
        const tangent = route.curve.getTangentAt(travel).normalize();
        route.head.position.copy(point);
        route.head.quaternion.setFromUnitVectors(
          this.missileAxis,
          tangent,
        );
      }
    }

    loadTextures() {
      const maximumAnisotropy = Math.min(
        8,
        this.renderer.capabilities.getMaxAnisotropy(),
      );
      const loader = new THREE.TextureLoader();

      const applyEarthTexture = (source, uniform) => {
        loader.load(
          source,
          (texture) => {
            texture.colorSpace = THREE.NoColorSpace;
            texture.wrapS = THREE.RepeatWrapping;
            texture.wrapT = THREE.ClampToEdgeWrapping;
            texture.minFilter = THREE.LinearMipmapLinearFilter;
            texture.magFilter = THREE.LinearFilter;
            texture.anisotropy = maximumAnisotropy;
            uniform.value = texture;
            this.loadedTextures.push(texture);
          },
          undefined,
          () => {
            this.canvas.dataset.rendererError =
              `Three.js could not load ${source}.`;
          },
        );
      };

      applyEarthTexture(
        "assets/earth-day.jpg",
        this.earthUniforms.uDayTexture,
      );
      applyEarthTexture(
        "assets/earth-night.jpg",
        this.earthUniforms.uNightTexture,
      );

      const atlasSource =
        typeof window.createContinentAtlas === "function"
          ? window.createContinentAtlas()
          : null;
      if (atlasSource) {
        const atlasTexture = new THREE.CanvasTexture(atlasSource);
        atlasTexture.colorSpace = THREE.NoColorSpace;
        atlasTexture.flipY = false;
        atlasTexture.wrapS = THREE.ClampToEdgeWrapping;
        atlasTexture.wrapT = THREE.ClampToEdgeWrapping;
        atlasTexture.minFilter = THREE.LinearFilter;
        atlasTexture.magFilter = THREE.LinearFilter;
        atlasTexture.needsUpdate = true;
        this.earthUniforms.uContinentAtlas.value = atlasTexture;
        this.loadedTextures.push(atlasTexture);
      }
    }

    pickHistoricalEvent(clientX, clientY) {
      if (!Number.isFinite(clientX) || !Number.isFinite(clientY)) {
        return null;
      }
      const rect = this.canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return null;
      const localX = clientX - (rect.left || 0);
      const localY = clientY - (rect.top || 0);
      if (
        localX < 0 ||
        localX > rect.width ||
        localY < 0 ||
        localY > rect.height
      ) {
        return null;
      }

      this.eventPointer.set(
        (localX / rect.width) * 2 - 1,
        -(localY / rect.height) * 2 + 1,
      );
      this.scene.updateMatrixWorld(true);
      this.camera.updateMatrixWorld(true);
      this.eventRaycaster.setFromCamera(this.eventPointer, this.camera);

      const eventByMesh = new Map();
      const addEventMeshes = (eventId, group) => {
        if (!eventId || !group?.visible) return;
        group.traverseVisible((object) => {
          if (
            object.isMesh &&
            object.name !== "global-planetary-shell"
          ) {
            eventByMesh.set(object, eventId);
          }
        });
      };

      for (
        let index = 0;
        index < this.historicalBackgroundActiveCount;
        index += 1
      ) {
        const cue = this.historicalBackgroundCues[index];
        addEventMeshes(cue.eventId, cue.activeForm?.group);
      }
      addEventMeshes(this.genericEventId, this.choreographyActorGroup);

      const earthHit = this.eventRaycaster.intersectObject(
        this.earth,
        false,
      )[0];
      const hits = this.eventRaycaster.intersectObjects(
        [...eventByMesh.keys()],
        false,
      );
      for (const hit of hits) {
        if (earthHit && hit.distance > earthHit.distance) continue;
        return eventByMesh.get(hit.object) || null;
      }
      return null;
    }

    resize(width, height, pixelRatio) {
      this.width = Math.max(1, width);
      this.height = Math.max(1, height);
      this.pixelRatio = pixelRatio;
      this.renderer.setPixelRatio(pixelRatio);
      this.renderer.setSize(this.width, this.height, false);

      this.camera.left = -this.width * 0.5;
      this.camera.right = this.width * 0.5;
      this.camera.top = this.height * 0.5;
      this.camera.bottom = -this.height * 0.5;
      this.camera.updateProjectionMatrix();

      this.background.scale.set(this.width, this.height, 1);
      const drawingBuffer = this.renderer.getDrawingBufferSize(
        new THREE.Vector2(),
      );
      this.backgroundUniforms.uResolution.value.copy(drawingBuffer);
    }

    updateHistoricalEvent(event) {
      const eventKind =
        event?.kind === "impact"
          ? 1
          : event?.kind === "war"
            ? 2
            : 0;
      const eventState =
        eventKind === 1
          ? [
            event.presence,
            event.flash,
            event.shockPhase,
            event.aftermath,
          ]
          : eventKind === 2
            ? [event.presence, event.phase, event.yearPhase, 0]
            : [0, 0, 0, 0];
      const eventLongitude = eventKind === 1 ? event.longitude : 0;
      const eventLatitude = eventKind === 1 ? event.latitude : 0;
      const warTheaters =
        eventKind === 2
          ? WAR_THEATER_FALLBACK.map(
            (fallback, index) => event.theaters?.[index] || fallback,
          )
          : EMPTY_WAR_THEATERS;
      this.earthUniforms.uEventKind.value = eventKind;
      this.earthUniforms.uEventAnchor.value.set(
        eventLongitude * DEG,
        eventLatitude * DEG,
      );
      this.earthUniforms.uEventState.value.set(...eventState);
      this.earthUniforms.uWarTheatersA.value.set(
        warTheaters[0][0] * DEG,
        warTheaters[0][1] * DEG,
        warTheaters[1][0] * DEG,
        warTheaters[1][1] * DEG,
      );
      this.earthUniforms.uWarTheatersB.value.set(
        warTheaters[2][0] * DEG,
        warTheaters[2][1] * DEG,
        warTheaters[3][0] * DEG,
        warTheaters[3][1] * DEG,
      );
      this.earthUniforms.uWarTheatersC.value.set(
        warTheaters[4][0] * DEG,
        warTheaters[4][1] * DEG,
        warTheaters[5][0] * DEG,
        warTheaters[5][1] * DEG,
      );
      this.updateWarMissiles(eventKind === 2 ? event : null);
      this.updateGenericEvent(
        event?.kind === "generic" ? event : null,
      );
    }

    render(frame) {
      if (this.lost) return;

      const globe = frame.globe;
      this.backgroundUniforms.uTime.value = frame.time * 0.001;
      this.backgroundUniforms.uMotion.value = frame.motion;
      this.backgroundUniforms.uStarOffset.value =
        frame.starOffset * this.pixelRatio;

      this.globeStage.position.set(
        globe.x - this.width * 0.5,
        this.height * 0.5 - globe.y,
        0,
      );
      this.globeStage.scale.setScalar(globe.radius);
      this.earth.rotation.set(
        frame.latitude,
        -frame.longitude,
        0,
        "YXZ",
      );
      this.warMissileGroup.rotation.copy(this.earth.rotation);
      this.genericEventGroup.rotation.copy(this.earth.rotation);
      this.historicalBackgroundGroup.rotation.copy(
        this.earth.rotation,
      );

      this.earthUniforms.uProgress.value = frame.progress;
      this.earthUniforms.uMotion.value = frame.motion;
      this.earthUniforms.uContinentPhase.value = frame.continentPhase;
      this.atmosphereUniforms.uProgress.value = frame.progress;
      this.eventScreenScale = clampNumber(
        160 / Math.max(1, globe.radius),
        1,
        1.65,
      );
      this.updateHistoricalBackground(frame.historicalEvents);
      this.updateHistoricalEvent(frame.historicalEvent);

      this.renderer.render(this.scene, this.camera);
    }

    dispose() {
      this.canvas.removeEventListener(
        "webglcontextlost",
        this.onContextLost,
      );
      this.canvas.removeEventListener(
        "webglcontextrestored",
        this.onContextRestored,
      );
      this.choreographySkeletons.forEach((skeleton) => {
        skeleton.dispose();
      });
      this.disposables.forEach((resource) => resource.dispose());
      this.loadedTextures.forEach((texture) => texture.dispose());
      this.renderer.dispose();
    }
  }

  window.createWorldRenderer = (canvas) => {
    if (!THREE?.WebGLRenderer) {
      canvas.dataset.renderer = "fallback";
      canvas.dataset.rendererError = "Three.js is unavailable.";
      return null;
    }

    try {
      return new ThreeWorldRenderer(canvas);
    } catch (error) {
      canvas.dataset.renderer = "fallback";
      canvas.dataset.rendererError =
        error instanceof Error ? error.message : String(error);
      return null;
    }
  };
})();
