(() => {
  "use strict";

  const VERTEX_SHADER = `
    attribute vec2 aPosition;

    void main() {
      gl_Position = vec4(aPosition, 0.0, 1.0);
    }
  `;

  const FRAGMENT_SHADER = `
    precision __PRECISION__ float;

    uniform vec2 uResolution;
    uniform vec2 uCenter;
    uniform vec2 uRotation;
    uniform float uRadius;
    uniform float uTime;
    uniform float uProgress;
    uniform float uMotion;
    uniform float uStarOffset;
    uniform sampler2D uDayTexture;
    uniform sampler2D uNightTexture;
    uniform sampler2D uContinentAtlas;
    uniform float uContinentPhase;

    const float PI = 3.141592653589793;
    const float TAU = 6.283185307179586;

    float hash21(vec2 point) {
      vec3 value = fract(vec3(point.xyx) * vec3(0.1031, 0.1030, 0.0973));
      value += dot(value, value.yzx + 33.33);
      return fract((value.x + value.y) * value.z);
    }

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

    vec3 rotateX(vec3 point, float angle) {
      float sine = sin(angle);
      float cosine = cos(angle);
      return vec3(
        point.x,
        cosine * point.y - sine * point.z,
        sine * point.y + cosine * point.z
      );
    }

    vec3 rotateY(vec3 point, float angle) {
      float sine = sin(angle);
      float cosine = cos(angle);
      return vec3(
        cosine * point.x + sine * point.z,
        point.y,
        -sine * point.x + cosine * point.z
      );
    }

    vec3 toLinear(vec3 color) {
      return pow(max(color, vec3(0.0)), vec3(2.2));
    }

    vec3 toDisplay(vec3 color) {
      color = color / (color + vec3(1.0));
      return pow(max(color, vec3(0.0)), vec3(1.0 / 2.2));
    }

    void main() {
      vec2 fragment = gl_FragCoord.xy;
      vec2 spherePoint = (fragment - uCenter) / uRadius;
      float sphereDistance = length(spherePoint);

      vec2 normalizedScreen = fragment / uResolution;
      float vignette = 1.0 - smoothstep(0.18, 0.94, length(normalizedScreen - 0.5));
      vec3 background = vec3(0.0028, 0.0048, 0.0075);
      background += vec3(0.003, 0.007, 0.012) * vignette;

      vec2 nearStarFragment = fragment - vec2(uStarOffset, 0.0);
      vec2 farStarFragment = fragment - vec2(uStarOffset * 0.55, 0.0);
      float smallStars = starLayer(nearStarFragment, 25.0, 0.944);
      float distantStars = starLayer(farStarFragment + vec2(83.0, 29.0), 47.0, 0.965);
      background += vec3(0.64, 0.69, 0.74) * smallStars;
      background += vec3(0.34, 0.40, 0.47) * distantStars;

      float modernAtmosphere = smoothstep(0.10, 0.34, uProgress);
      float atmosphereStrength = mix(0.34, 1.0, modernAtmosphere);
      vec3 atmosphereColor = mix(
        vec3(0.82, 0.19, 0.025),
        vec3(0.055, 0.31, 0.92),
        modernAtmosphere
      );
      vec3 sunDirection = normalize(vec3(-0.72, 0.34, 0.60));

      if (sphereDistance > 1.0) {
        float outerLimb =
          (1.0 - smoothstep(1.0, 1.038, sphereDistance)) *
          smoothstep(1.0, 1.002, sphereDistance);
        float broadHalo = 1.0 - smoothstep(1.0, 1.18, sphereDistance);
        vec3 edgeNormal = normalize(vec3(spherePoint, 0.08));
        float limbLighting =
          0.12 +
          0.88 * smoothstep(-0.18, 0.42, dot(edgeNormal, sunDirection));
        background +=
          atmosphereColor *
          outerLimb *
          limbLighting *
          0.28 *
          atmosphereStrength;
        background +=
          atmosphereColor *
          broadHalo *
          limbLighting *
          0.014 *
          atmosphereStrength;
        gl_FragColor = vec4(background, 1.0);
        return;
      }

      float surfaceZ = sqrt(max(0.0, 1.0 - dot(spherePoint, spherePoint)));
      vec3 viewNormal = normalize(vec3(spherePoint, surfaceZ));
      vec3 worldNormal = rotateY(
        rotateX(viewNormal, -uRotation.y),
        uRotation.x
      );

      vec2 surfaceUv = vec2(
        atan(worldNormal.x, worldNormal.z) / TAU + 0.5,
        asin(clamp(worldNormal.y, -1.0, 1.0)) / PI + 0.5
      );

      vec3 daySample = texture2D(uDayTexture, surfaceUv).rgb;
      vec3 dayLinear = toLinear(daySample);
      vec3 nightSample = texture2D(uNightTexture, surfaceUv).rgb;
      vec3 nightLinear = toLinear(nightSample);

      vec3 viewDirection = vec3(0.0, 0.0, 1.0);
      vec3 halfDirection = normalize(sunDirection + viewDirection);
      float sunFacing = dot(viewNormal, sunDirection);
      float diffuse = max(sunFacing, 0.0);
      float softLight = 0.045 + diffuse * 1.15;

      float surfaceLuma = dot(daySample, vec3(0.2126, 0.7152, 0.0722));
      float blueExcess = daySample.b - max(daySample.r, daySample.g) * 0.72;
      float darkSurface = 1.0 - smoothstep(0.12, 0.34, surfaceLuma);
      float textureOceanMask =
        smoothstep(0.012, 0.10, blueExcess) * darkSurface;
      float modernLandMask = 1.0 - textureOceanMask;

      float coastNoise = crustField(
        worldNormal,
        17.0,
        vec3(0.23, 0.79, 0.41)
      );
      float shelfNoise = crustField(
        worldNormal,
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
        worldNormal,
        10.5,
        vec3(0.43, 0.17, 0.71)
      );
      float terrainDetail = crustField(
        worldNormal,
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
        abs(worldNormal.y) * 0.12,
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
          worldNormal,
          3.2,
          vec3(0.17, 0.41, 0.73)
        );
        float detailNoise = crustField(
          worldNormal,
          13.5,
          vec3(0.62, 0.29, 0.11) + plateNoise * 0.13
        );
        float breakupNoise = crustField(
          worldNormal,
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

      float specular = pow(max(dot(viewNormal, halfDirection), 0.0), 220.0);
      specular *=
        surfaceOceanMask *
        smoothstep(-0.02, 0.16, sunFacing) *
        cooledSurface;
      color += vec3(0.72, 0.84, 1.0) * specular * 0.14;

      float nightLuma = dot(nightSample, vec3(0.2126, 0.7152, 0.0722));
      float warmth = max(nightSample.r, nightSample.g) - nightSample.b * 0.82;
      float lightMask =
        smoothstep(0.028, 0.30, nightLuma) *
        smoothstep(-0.015, 0.11, warmth);
      float humanPresence = smoothstep(0.90, 0.995, uProgress);
      float nightSide = 1.0 - smoothstep(-0.20, 0.10, sunFacing);
      vec3 cityLight = mix(
        vec3(1.0, 0.48, 0.12),
        vec3(1.0, 0.82, 0.46),
        clamp(nightLuma * 3.2, 0.0, 1.0)
      );
      color += cityLight * lightMask * nightSide * humanPresence * 1.8;
      color += nightLinear * lightMask * nightSide * humanPresence * 0.38;

      float fresnel = pow(1.0 - max(viewNormal.z, 0.0), 3.4);
      float sunlitAir = 0.18 + 0.82 * smoothstep(-0.38, 0.45, sunFacing);
      color += atmosphereColor * fresnel * sunlitAir * 0.18 * atmosphereStrength;

      float limbShadow = smoothstep(0.0, 0.16, viewNormal.z);
      color *= mix(0.62, 1.0, limbShadow);

      gl_FragColor = vec4(toDisplay(color), 1.0);
    }
  `;

  function shaderPrecision(gl) {
    const high = gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER, gl.HIGH_FLOAT);
    return high && high.precision > 0 ? "highp" : "mediump";
  }

  function compileShader(gl, type, source) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      const message = gl.getShaderInfoLog(shader) || "Shader compilation failed.";
      gl.deleteShader(shader);
      throw new Error(message);
    }
    return shader;
  }

  function createProgram(gl) {
    const vertex = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
    const fragmentSource = FRAGMENT_SHADER.replace("__PRECISION__", shaderPrecision(gl));
    const fragment = compileShader(gl, gl.FRAGMENT_SHADER, fragmentSource);
    const program = gl.createProgram();
    gl.attachShader(program, vertex);
    gl.attachShader(program, fragment);
    gl.linkProgram(program);
    gl.deleteShader(vertex);
    gl.deleteShader(fragment);

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      const message = gl.getProgramInfoLog(program) || "Shader linking failed.";
      gl.deleteProgram(program);
      throw new Error(message);
    }
    return program;
  }

  function supportsRenderer() {
    if (!document.createElement) return true;
    const probe = document.createElement("canvas");
    const gl = probe.getContext("webgl") || probe.getContext("experimental-webgl");
    if (!gl) return false;
    try {
      const program = createProgram(gl);
      gl.deleteProgram(program);
      return true;
    } catch {
      return false;
    }
  }

  class WorldGlobeRenderer {
    constructor(canvas, gl) {
      this.canvas = canvas;
      this.gl = gl;
      this.pixelRatio = 1;
      this.lost = false;
      this.generation = 0;
      this.continentAtlasSource =
        typeof window.createContinentAtlas === "function"
          ? window.createContinentAtlas()
          : null;

      this.onContextLost = (event) => {
        event.preventDefault();
        this.lost = true;
        this.generation += 1;
      };
      this.onContextRestored = () => {
        this.lost = false;
        this.initialize();
      };

      canvas.addEventListener("webglcontextlost", this.onContextLost);
      canvas.addEventListener("webglcontextrestored", this.onContextRestored);
      this.initialize();
    }

    initialize() {
      const gl = this.gl;
      this.generation += 1;
      const generation = this.generation;
      this.program = createProgram(gl);

      this.buffer = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, this.buffer);
      gl.bufferData(
        gl.ARRAY_BUFFER,
        new Float32Array([
          -1, -1,
          1, -1,
          -1, 1,
          -1, 1,
          1, -1,
          1, 1,
        ]),
        gl.STATIC_DRAW,
      );

      this.locations = {
        position: gl.getAttribLocation(this.program, "aPosition"),
        resolution: gl.getUniformLocation(this.program, "uResolution"),
        center: gl.getUniformLocation(this.program, "uCenter"),
        rotation: gl.getUniformLocation(this.program, "uRotation"),
        radius: gl.getUniformLocation(this.program, "uRadius"),
        time: gl.getUniformLocation(this.program, "uTime"),
        progress: gl.getUniformLocation(this.program, "uProgress"),
        motion: gl.getUniformLocation(this.program, "uMotion"),
        starOffset: gl.getUniformLocation(this.program, "uStarOffset"),
        day: gl.getUniformLocation(this.program, "uDayTexture"),
        night: gl.getUniformLocation(this.program, "uNightTexture"),
        continentAtlas: gl.getUniformLocation(this.program, "uContinentAtlas"),
        continentPhase: gl.getUniformLocation(this.program, "uContinentPhase"),
      };

      this.textures = {
        day: this.createTexture([8, 18, 29, 255]),
        night: this.createTexture([0, 0, 0, 255]),
        continents: this.createTexture([0, 0, 0, 255]),
      };

      this.loadTexture("assets/earth-day.jpg", this.textures.day, generation);
      this.loadTexture("assets/earth-night.jpg", this.textures.night, generation);
      this.uploadContinentAtlas(
        this.continentAtlasSource,
        this.textures.continents,
      );
    }

    createTexture(pixel) {
      const gl = this.gl;
      const texture = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.RGBA,
        1,
        1,
        0,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        new Uint8Array(pixel),
      );
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      return texture;
    }

    uploadContinentAtlas(source, texture) {
      if (!source) return;
      const gl = this.gl;
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.RGBA,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        source,
      );
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    }

    loadTexture(source, texture, generation) {
      const image = new Image();
      image.decoding = "async";
      image.onload = () => {
        if (this.lost || generation !== this.generation) return;
        const gl = this.gl;
        gl.bindTexture(gl.TEXTURE_2D, texture);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
        gl.texImage2D(
          gl.TEXTURE_2D,
          0,
          gl.RGBA,
          gl.RGBA,
          gl.UNSIGNED_BYTE,
          image,
        );
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.generateMipmap(gl.TEXTURE_2D);

        const anisotropic =
          gl.getExtension("EXT_texture_filter_anisotropic") ||
          gl.getExtension("MOZ_EXT_texture_filter_anisotropic") ||
          gl.getExtension("WEBKIT_EXT_texture_filter_anisotropic");
        if (anisotropic) {
          const maximum = gl.getParameter(anisotropic.MAX_TEXTURE_MAX_ANISOTROPY_EXT);
          gl.texParameterf(
            gl.TEXTURE_2D,
            anisotropic.TEXTURE_MAX_ANISOTROPY_EXT,
            Math.min(8, maximum),
          );
        }
      };
      image.src = source;
    }

    resize(width, height, pixelRatio) {
      this.pixelRatio = pixelRatio;
      const nextWidth = Math.max(1, Math.round(width * pixelRatio));
      const nextHeight = Math.max(1, Math.round(height * pixelRatio));
      if (this.canvas.width !== nextWidth || this.canvas.height !== nextHeight) {
        this.canvas.width = nextWidth;
        this.canvas.height = nextHeight;
      }
    }

    render(frame) {
      if (this.lost) return;
      const gl = this.gl;
      const ratio = this.pixelRatio;
      const globe = frame.globe;

      gl.viewport(0, 0, this.canvas.width, this.canvas.height);
      gl.disable(gl.BLEND);
      gl.disable(gl.DEPTH_TEST);
      gl.useProgram(this.program);

      gl.bindBuffer(gl.ARRAY_BUFFER, this.buffer);
      gl.enableVertexAttribArray(this.locations.position);
      gl.vertexAttribPointer(this.locations.position, 2, gl.FLOAT, false, 0, 0);

      gl.uniform2f(this.locations.resolution, this.canvas.width, this.canvas.height);
      gl.uniform2f(
        this.locations.center,
        globe.x * ratio,
        this.canvas.height - globe.y * ratio,
      );
      gl.uniform2f(this.locations.rotation, frame.longitude, frame.latitude);
      gl.uniform1f(this.locations.radius, globe.radius * ratio);
      gl.uniform1f(this.locations.time, frame.time * 0.001);
      gl.uniform1f(this.locations.progress, frame.progress);
      gl.uniform1f(this.locations.motion, frame.motion);
      gl.uniform1f(this.locations.starOffset, frame.starOffset * ratio);
      gl.uniform1f(this.locations.continentPhase, frame.continentPhase);

      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, this.textures.day);
      gl.uniform1i(this.locations.day, 0);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, this.textures.night);
      gl.uniform1i(this.locations.night, 1);
      gl.activeTexture(gl.TEXTURE2);
      gl.bindTexture(gl.TEXTURE_2D, this.textures.continents);
      gl.uniform1i(this.locations.continentAtlas, 2);

      gl.drawArrays(gl.TRIANGLES, 0, 6);
    }

    dispose() {
      const gl = this.gl;
      this.canvas.removeEventListener("webglcontextlost", this.onContextLost);
      this.canvas.removeEventListener("webglcontextrestored", this.onContextRestored);
      if (this.buffer) gl.deleteBuffer(this.buffer);
      if (this.program) gl.deleteProgram(this.program);
      if (this.textures) {
        Object.values(this.textures).forEach((texture) => gl.deleteTexture(texture));
      }
    }
  }

  window.createWorldRenderer = (canvas) => {
    if (!supportsRenderer()) {
      canvas.dataset.renderer = "fallback";
      canvas.dataset.rendererError = "WebGL shader probe failed.";
      return null;
    }
    const options = {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      premultipliedAlpha: false,
      preserveDrawingBuffer: false,
      powerPreference: "high-performance",
    };
    const gl =
      canvas.getContext("webgl", options) ||
      canvas.getContext("experimental-webgl", options);
    if (!gl) {
      canvas.dataset.renderer = "fallback";
      canvas.dataset.rendererError = "WebGL is unavailable.";
      return null;
    }
    try {
      const renderer = new WorldGlobeRenderer(canvas, gl);
      canvas.dataset.renderer = "webgl";
      return renderer;
    } catch (error) {
      canvas.dataset.renderer = "failed";
      canvas.dataset.rendererError = error instanceof Error ? error.message : String(error);
      return null;
    }
  };
})();
