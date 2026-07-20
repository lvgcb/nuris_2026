(() => {
  "use strict";

  const canvas = document.querySelector("#world-canvas");
  const renderer =
    typeof window.createWorldRenderer === "function"
      ? window.createWorldRenderer(canvas)
      : null;
  const context = renderer ? null : canvas.getContext("2d", { alpha: false });
  const playButton = document.querySelector("#play-button");
  const speedButton = document.querySelector("#speed-button");
  const scrubber = document.querySelector("#time-scrubber");
  const timeValue = document.querySelector("#time-value");
  const eraValue = document.querySelector("#era-value");
  const status = document.querySelector("#history-status");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  const TAU = Math.PI * 2;
  const DEG = Math.PI / 180;
  const STAR_DRIFT_SPEED = 3;
  const PRESENT_YEAR = 2026;
  const integerFormatter = new Intl.NumberFormat("en-US");
  const continentFrameProgress =
    window.WORLD_CONTINENT_ATLAS?.progress || [
      0.12, 0.15, 0.18, 0.22,
      0.28, 0.36, 0.44, 0.51,
      0.56, 0.585, 0.61, 0.635,
      0.655, 0.68, 0.71, 0.75,
    ];

  const milestones = [
    { p: 0, years: 4_540_000_000, era: "Earth forms" },
    { p: 0.08, years: 4_200_000_000, era: "A cooling crust" },
    { p: 0.12, years: 4_100_000_000, era: "Oceans gather" },
    { p: 0.16, years: 4_000_000_000, era: "Continental cores emerge" },
    { p: 0.26, years: 3_500_000_000, era: "First life" },
    { p: 0.38, years: 2_400_000_000, era: "Oxygen rises" },
    { p: 0.5, years: 600_000_000, era: "Complex life" },
    { p: 0.56, years: 300_000_000, era: "Pangaea assembles" },
    { p: 0.585, years: 252_000_000, era: "Pangaea" },
    { p: 0.61, years: 230_000_000, era: "Pangaea begins to split" },
    { p: 0.635, years: 200_000_000, era: "Pangaea splits" },
    { p: 0.68, years: 50_000_000, era: "Continents spread apart" },
    { p: 0.735, years: 5_000_000, era: "Near today's layout" },
    { p: 0.74, years: 2_800_000, era: "Early humans" },
    { p: 0.82, years: 12_000, era: "Farming begins" },
    { p: 0.89, years: 3_000, era: "Cities and empires" },
    { p: 0.95, years: 226, era: "Industrial age" },
    { p: 1, years: 0, era: "Our world" },
  ];

  const landmasses = window.WORLD_CONTINENTS || [
    {
      name: "North America",
      shift: [84, -5],
      points: [
        [-168, 67], [-151, 72], [-132, 70], [-118, 58], [-103, 51], [-84, 49],
        [-66, 47], [-58, 54], [-72, 62], [-88, 68], [-105, 73], [-130, 72],
        [-146, 62], [-158, 58], [-168, 67],
      ],
    },
    {
      name: "Central America",
      shift: [69, 5],
      points: [
        [-118, 33], [-105, 30], [-98, 22], [-88, 19], [-83, 10], [-77, 8],
        [-80, 18], [-91, 22], [-101, 29], [-118, 33],
      ],
    },
    {
      name: "South America",
      shift: [54, 8],
      points: [
        [-80, 12], [-68, 10], [-52, 4], [-35, -6], [-42, -21], [-51, -34],
        [-58, -52], [-70, -55], [-74, -38], [-80, -18], [-77, 2], [-80, 12],
      ],
    },
    {
      name: "Africa",
      shift: [-7, 1],
      points: [
        [-17, 36], [2, 37], [18, 33], [33, 31], [44, 12], [51, -12],
        [39, -24], [28, -35], [17, -34], [10, -19], [-3, -5], [-14, 8],
        [-17, 24], [-17, 36],
      ],
    },
    {
      name: "Europe",
      shift: [-8, -10],
      points: [
        [-11, 36], [1, 44], [12, 45], [23, 54], [39, 56], [31, 66],
        [12, 71], [-5, 59], [-11, 36],
      ],
    },
    {
      name: "Asia",
      shift: [-73, -5],
      points: [
        [27, 42], [43, 55], [67, 72], [104, 76], [138, 67], [170, 61],
        [160, 48], [142, 42], [128, 30], [111, 20], [99, 8], [79, 7],
        [66, 24], [48, 30], [38, 39], [27, 42],
      ],
    },
    {
      name: "Arabia",
      shift: [-28, 4],
      points: [
        [34, 31], [48, 30], [57, 22], [52, 13], [43, 12], [36, 20], [34, 31],
      ],
    },
    {
      name: "India",
      shift: [-53, 10],
      points: [
        [68, 24], [78, 29], [89, 22], [82, 8], [77, 7], [72, 17], [68, 24],
      ],
    },
    {
      name: "Australia",
      shift: [-128, -2],
      points: [
        [112, -11], [131, -11], [146, -19], [153, -29], [142, -39],
        [123, -35], [113, -25], [112, -11],
      ],
    },
    {
      name: "Greenland",
      shift: [35, -21],
      points: [
        [-55, 59], [-38, 60], [-19, 70], [-26, 82], [-48, 84], [-64, 75],
        [-55, 59],
      ],
    },
    {
      name: "Antarctica",
      shift: [0, 13],
      points: [
        [-180, -72], [-135, -68], [-90, -72], [-45, -66], [0, -70],
        [45, -67], [90, -72], [135, -68], [180, -72], [180, -90], [-180, -90],
        [-180, -72],
      ],
    },
  ];

  const cities = [
    [-74, 41], [-99, 19], [-47, -23], [-0.1, 51.5], [2.3, 48.9],
    [31.2, 30], [37.6, 55.8], [28, -26], [72.9, 19], [77.2, 28.6],
    [116.4, 39.9], [121.5, 31.2], [139.7, 35.7], [103.8, 1.3],
    [151.2, -33.9], [18.4, -33.9],
  ];

  const flowPaths = [
    { from: [-156, -12], to: [-72, 34], bend: [5, 18], color: "oklch(0.73 0.09 224)" },
    { from: [-30, 58], to: [34, -24], bend: [18, -10], color: "oklch(0.68 0.09 178)" },
    { from: [64, -38], to: [146, 8], bend: [-8, 19], color: "oklch(0.75 0.08 230)" },
    { from: [158, 48], to: [102, -14], bend: [-20, 8], color: "oklch(0.65 0.11 165)" },
    { from: [-92, -48], to: [-14, -8], bend: [12, 14], color: "oklch(0.82 0.15 82)" },
    { from: [18, 2], to: [104, 58], bend: [4, -16], color: "oklch(0.67 0.10 205)" },
  ];

  const state = {
    width: 0,
    height: 0,
    ratio: 1,
    progress: 0,
    targetProgress: 0,
    playing: !reduceMotion.matches,
    direction: 1,
    speedIndex: 1,
    speeds: [0.5, 1, 2, 4],
    longitude: -0.35,
    latitude: -0.16,
    longitudeVelocity: 0,
    latitudeVelocity: 0,
    starOffset: 0,
    dragging: false,
    scrubbing: false,
    lastPointerX: 0,
    lastPointerY: 0,
    lastTime: performance.now(),
    lastAnnouncement: -1,
  };

  function seededRandom(seed) {
    let value = seed >>> 0;
    return () => {
      value += 0x6d2b79f5;
      let result = value;
      result = Math.imul(result ^ (result >>> 15), result | 1);
      result ^= result + Math.imul(result ^ (result >>> 7), result | 61);
      return ((result ^ (result >>> 14)) >>> 0) / 4294967296;
    };
  }

  const random = seededRandom(481516);
  const stars = Array.from({ length: 260 }, () => ({
    x: random(),
    y: random(),
    radius: 0.35 + random() * 1.15,
    alpha: 0.18 + random() * 0.66,
    phase: random() * TAU,
  }));

  function clamp(value, minimum, maximum) {
    return Math.min(maximum, Math.max(minimum, value));
  }

  function smoothstep(edge0, edge1, value) {
    const amount = clamp((value - edge0) / (edge1 - edge0), 0, 1);
    return amount * amount * (3 - 2 * amount);
  }

  function smootherstep(edge0, edge1, value) {
    const amount = clamp((value - edge0) / (edge1 - edge0), 0, 1);
    return amount * amount * amount *
      (amount * (amount * 6 - 15) + 10);
  }

  function continentPhaseForProgress(progress) {
    if (progress <= continentFrameProgress[0]) return 0;
    for (let index = 0; index < continentFrameProgress.length - 1; index += 1) {
      const start = continentFrameProgress[index];
      const end = continentFrameProgress[index + 1];
      if (progress <= end) {
        return index + smootherstep(start, end, progress);
      }
    }
    return continentFrameProgress.length - 1;
  }

  function resizeCanvas() {
    const rect = canvas.getBoundingClientRect();
    const ratioCap = rect.width < 640 ? 1.5 : 2;
    state.ratio = Math.min(window.devicePixelRatio || 1, ratioCap);
    state.width = rect.width;
    state.height = rect.height;
    if (renderer) {
      renderer.resize(rect.width, rect.height, state.ratio);
    } else {
      canvas.width = Math.round(rect.width * state.ratio);
      canvas.height = Math.round(rect.height * state.ratio);
      context.setTransform(state.ratio, 0, 0, state.ratio, 0, 0);
    }
  }

  function getMilestone(progress) {
    for (let index = 0; index < milestones.length - 1; index += 1) {
      const start = milestones[index];
      const end = milestones[index + 1];
      if (progress <= end.p) {
        const local = (progress - start.p) / (end.p - start.p);
        return {
          years: start.years + (end.years - start.years) * local,
          era: local < 0.5 ? start.era : end.era,
        };
      }
    }
    return milestones[milestones.length - 1];
  }

  function formatTime(years) {
    if (years >= 1_000_000_000) {
      const value = years / 1_000_000_000;
      return `${value.toFixed(value >= 4 ? 2 : 1)} billion years ago`;
    }
    if (years >= 1_000_000) {
      const value = years / 1_000_000;
      return `${Math.round(value)} million years ago`;
    }
    if (years > PRESENT_YEAR) {
      return `${integerFormatter.format(Math.round(years / 100) * 100)} years ago`;
    }
    if (years > 0) {
      const year = PRESENT_YEAR - Math.round(years);
      return year > 0 ? `${year} CE` : `${Math.abs(year - 1)} BCE`;
    }
    return "Present day";
  }

  function updateReadout(forceAnnouncement = false) {
    const moment = getMilestone(state.progress);
    const timeText = formatTime(moment.years);
    timeValue.textContent = timeText;
    eraValue.textContent = moment.era;
    scrubber.setAttribute("aria-valuetext", `${timeText}, ${moment.era}`);

    const announcementBucket = Math.floor(state.progress * 20);
    if (forceAnnouncement || announcementBucket !== state.lastAnnouncement) {
      status.textContent = `${timeText}. ${moment.era}.`;
      state.lastAnnouncement = announcementBucket;
    }
  }

  function setRangeVisual(progress) {
    const percent = `${clamp(progress, 0, 1) * 100}%`;
    scrubber.style.setProperty("--progress", percent);
    if (!state.scrubbing) {
      scrubber.value = String(Math.round(progress * 1000));
    }
  }

  function togglePlayback() {
    state.playing = !state.playing;
    syncPlaybackButton();
    status.textContent = state.playing ? "History is playing." : "History is paused.";
  }

  function syncPlaybackButton() {
    playButton.classList.toggle("is-paused", !state.playing);
    playButton.setAttribute("aria-pressed", String(state.playing));
    playButton.setAttribute("aria-label", state.playing ? "Pause history" : "Play history");
  }

  function setSpeed(index) {
    state.speedIndex = (index + state.speeds.length) % state.speeds.length;
    const speed = state.speeds[state.speedIndex];
    const label = `${speed}×`;
    speedButton.textContent = label;
    speedButton.setAttribute("aria-label", `Playback speed: ${label}`);
    status.textContent = `Playback speed ${label}.`;
  }

  function worldPoint(longitude, latitude, longitudeOffset = 0, latitudeOffset = 0) {
    const lon = (longitude + longitudeOffset) * DEG - state.longitude;
    const lat = clamp(latitude + latitudeOffset, -89.8, 89.8) * DEG;
    const cosLat = Math.cos(lat);
    const sinLat = Math.sin(lat);
    const cosLon = Math.cos(lon);
    const sinLon = Math.sin(lon);
    const cosTilt = Math.cos(state.latitude);
    const sinTilt = Math.sin(state.latitude);

    return {
      x: cosLat * sinLon,
      y: sinLat * cosTilt - cosLat * cosLon * sinTilt,
      z: sinLat * sinTilt + cosLat * cosLon * cosTilt,
    };
  }

  function interpolatePoint(a, b, amount) {
    return {
      x: a.x + (b.x - a.x) * amount,
      y: a.y + (b.y - a.y) * amount,
      z: a.z + (b.z - a.z) * amount,
    };
  }

  function clipVisible(points) {
    const result = [];
    for (let index = 0; index < points.length; index += 1) {
      const current = points[index];
      const previous = points[(index + points.length - 1) % points.length];
      const currentInside = current.z >= 0;
      const previousInside = previous.z >= 0;

      if (currentInside !== previousInside) {
        const amount = previous.z / (previous.z - current.z);
        result.push(interpolatePoint(previous, current, amount));
      }
      if (currentInside) {
        result.push(current);
      }
    }
    return result;
  }

  function densifyPolygon(
    points,
    longitudeOffset,
    latitudeOffset,
    scale = 1,
  ) {
    const dense = [];
    const closesPolygon =
      points.length > 1 &&
      points[0][0] === points[points.length - 1][0] &&
      points[0][1] === points[points.length - 1][1];
    const centerCount = closesPolygon ? points.length - 1 : points.length;
    const center = points.slice(0, centerCount).reduce(
      (sum, point) => [sum[0] + point[0], sum[1] + point[1]],
      [0, 0],
    ).map((value) => value / centerCount);

    for (let index = 0; index < points.length - 1; index += 1) {
      const start = points[index];
      const end = points[index + 1];
      const distance = Math.max(Math.abs(end[0] - start[0]), Math.abs(end[1] - start[1]));
      const steps = Math.max(1, Math.ceil(distance / 4));
      for (let step = 0; step < steps; step += 1) {
        const amount = step / steps;
        const longitude = start[0] + (end[0] - start[0]) * amount;
        const latitude = start[1] + (end[1] - start[1]) * amount;
        dense.push(
          worldPoint(
            center[0] + (longitude - center[0]) * scale,
            center[1] + (latitude - center[1]) * scale,
            longitudeOffset,
            latitudeOffset,
          ),
        );
      }
    }
    return dense;
  }

  function traceProjected(points, centerX, centerY, radius) {
    if (points.length < 3) return false;
    context.beginPath();
    context.moveTo(centerX + points[0].x * radius, centerY - points[0].y * radius);
    for (let index = 1; index < points.length; index += 1) {
      context.lineTo(centerX + points[index].x * radius, centerY - points[index].y * radius);
    }
    context.closePath();
    return true;
  }

  function drawStars(time, globe) {
    context.fillStyle = "oklch(0.075 0 0)";
    context.fillRect(0, 0, state.width, state.height);

    const glow = context.createRadialGradient(
      globe.x,
      globe.y,
      globe.radius * 0.15,
      globe.x,
      globe.y,
      globe.radius * 2.1,
    );
    glow.addColorStop(0, "oklch(0.17 0.025 230 / 0.42)");
    glow.addColorStop(0.45, "oklch(0.115 0.016 230 / 0.16)");
    glow.addColorStop(1, "oklch(0.075 0 0 / 0)");
    context.fillStyle = glow;
    context.fillRect(0, 0, state.width, state.height);

    for (const star of stars) {
      const twinkle = reduceMotion.matches ? 1 : 0.78 + Math.sin(time * 0.00045 + star.phase) * 0.22;
      const starX = (star.x * state.width + state.starOffset) % state.width;
      context.globalAlpha = star.alpha * twinkle;
      context.fillStyle = star.radius > 1.2 ? "oklch(0.88 0.045 230)" : "oklch(0.78 0.02 230)";
      context.beginPath();
      context.arc(starX, star.y * state.height, star.radius, 0, TAU);
      context.fill();
    }
    context.globalAlpha = 1;
  }

  function drawOrbit(globe) {
    context.save();
    context.translate(globe.x, globe.y);
    context.rotate(-0.12);
    context.strokeStyle = "oklch(0.67 0.06 230 / 0.22)";
    context.lineWidth = 1;
    context.beginPath();
    context.ellipse(0, 0, globe.radius * 1.32, globe.radius * 0.26, 0, 0.1, Math.PI * 1.25);
    context.stroke();
    context.strokeStyle = "oklch(0.82 0.15 82 / 0.38)";
    context.beginPath();
    context.ellipse(0, 0, globe.radius * 1.32, globe.radius * 0.26, 0, Math.PI * 1.25, Math.PI * 1.36);
    context.stroke();
    context.restore();
  }

  function drawGlobeBase(globe) {
    const molten = 1 - smoothstep(0.035, 0.16, state.progress);
    const ocean = smoothstep(0.09, 0.24, state.progress);
    const centerX = globe.x - globe.radius * 0.28;
    const centerY = globe.y - globe.radius * 0.32;
    const gradient = context.createRadialGradient(
      centerX,
      centerY,
      globe.radius * 0.06,
      globe.x,
      globe.y,
      globe.radius * 1.08,
    );

    if (molten > 0.02) {
      gradient.addColorStop(0, `oklch(0.81 0.17 78 / ${0.95 * molten + 0.05})`);
      gradient.addColorStop(0.42, `oklch(0.54 0.16 42 / ${0.75 * molten + 0.25})`);
      gradient.addColorStop(1, "oklch(0.12 0.025 28)");
    } else {
      gradient.addColorStop(0, `oklch(${0.45 + ocean * 0.06} ${0.09 + ocean * 0.025} 225)`);
      gradient.addColorStop(0.58, `oklch(${0.29 + ocean * 0.02} 0.095 235)`);
      gradient.addColorStop(1, "oklch(0.10 0.025 244)");
    }

    context.save();
    context.shadowColor = molten > 0.15
      ? `oklch(0.72 0.18 52 / ${molten * 0.44})`
      : "oklch(0.62 0.12 225 / 0.30)";
    context.shadowBlur = globe.radius * 0.2;
    context.fillStyle = gradient;
    context.beginPath();
    context.arc(globe.x, globe.y, globe.radius, 0, TAU);
    context.fill();
    context.restore();
  }

  function drawDirectionalFlows(globe) {
    const alpha = smoothstep(0.14, 0.32, state.progress) * 0.52;
    if (alpha <= 0.001) return;

    context.save();
    context.beginPath();
    context.arc(globe.x, globe.y, globe.radius - 0.5, 0, TAU);
    context.clip();
    context.lineWidth = Math.max(1, globe.radius * 0.004);
    context.lineCap = "round";
    context.lineJoin = "round";

    for (const path of flowPaths) {
      const segments = [];
      let segment = [];

      for (let step = 0; step <= 52; step += 1) {
        const amount = step / 52;
        const arc = Math.sin(amount * Math.PI);
        const longitude =
          path.from[0] + (path.to[0] - path.from[0]) * amount + path.bend[0] * arc;
        const latitude =
          path.from[1] + (path.to[1] - path.from[1]) * amount + path.bend[1] * arc;
        const point = worldPoint(longitude, latitude);

        if (point.z > 0.015) {
          segment.push({
            x: globe.x + point.x * globe.radius,
            y: globe.y - point.y * globe.radius,
          });
        } else if (segment.length) {
          segments.push(segment);
          segment = [];
        }
      }
      if (segment.length) segments.push(segment);

      context.strokeStyle = path.color.replace(")", ` / ${alpha})`);
      for (const visibleSegment of segments) {
        if (visibleSegment.length < 2) continue;
        context.beginPath();
        context.moveTo(visibleSegment[0].x, visibleSegment[0].y);
        for (let index = 1; index < visibleSegment.length; index += 1) {
          context.lineTo(visibleSegment[index].x, visibleSegment[index].y);
        }
        context.stroke();
      }

      const longest = segments.reduce(
        (best, current) => (current.length > best.length ? current : best),
        [],
      );
      if (longest.length > 8) {
        const index = Math.min(longest.length - 1, Math.floor(longest.length * 0.7));
        const tip = longest[index];
        const previous = longest[Math.max(0, index - 2)];
        const angle = Math.atan2(tip.y - previous.y, tip.x - previous.x);
        const size = Math.max(3, globe.radius * 0.014);
        context.fillStyle = path.color.replace(")", ` / ${Math.min(0.8, alpha + 0.18)})`);
        context.beginPath();
        context.moveTo(tip.x, tip.y);
        context.lineTo(
          tip.x - Math.cos(angle - 0.55) * size,
          tip.y - Math.sin(angle - 0.55) * size,
        );
        context.lineTo(
          tip.x - Math.cos(angle + 0.55) * size,
          tip.y - Math.sin(angle + 0.55) * size,
        );
        context.closePath();
        context.fill();
      }
    }
    context.restore();
  }

  function drawLand(globe) {
    const landAlpha = smootherstep(0.12, 0.22, state.progress);
    if (landAlpha <= 0.001) return;

    const growth = smootherstep(0.12, 0.36, state.progress);
    const assembly = smootherstep(0.44, 0.585, state.progress);
    const breakup = smootherstep(0.61, 0.75, state.progress);
    const landScale = 0.18 + growth * 0.82;
    const life = smoothstep(0.26, 0.54, state.progress);
    const modern = smoothstep(0.68, 0.9, state.progress);

    context.save();
    context.beginPath();
    context.arc(globe.x, globe.y, globe.radius - 0.5, 0, TAU);
    context.clip();
    context.lineJoin = "round";

    for (const landmass of landmasses) {
      const ancientShift = landmass.ancientShift || [0, 0];
      const assembledLongitude =
        ancientShift[0] + (landmass.shift[0] - ancientShift[0]) * assembly;
      const assembledLatitude =
        ancientShift[1] + (landmass.shift[1] - ancientShift[1]) * assembly;
      const longitudeOffset = assembledLongitude * (1 - breakup);
      const latitudeOffset = assembledLatitude * (1 - breakup);
      const dense = densifyPolygon(
        landmass.points,
        longitudeOffset,
        latitudeOffset,
        landScale,
      );
      const visible = clipVisible(dense);
      if (!traceProjected(visible, globe.x, globe.y, globe.radius)) continue;

      const landGradient = context.createLinearGradient(
        globe.x - globe.radius,
        globe.y - globe.radius,
        globe.x + globe.radius,
        globe.y + globe.radius,
      );
      landGradient.addColorStop(0, `oklch(${0.53 + life * 0.08} ${0.055 + life * 0.045} ${145 + modern * 12} / ${landAlpha})`);
      landGradient.addColorStop(0.55, `oklch(${0.39 + life * 0.08} ${0.07 + life * 0.035} ${137 + modern * 18} / ${landAlpha})`);
      landGradient.addColorStop(1, `oklch(0.27 0.055 150 / ${landAlpha})`);
      context.fillStyle = landGradient;
      context.fill();
    }
    context.restore();
  }

  function drawVolumeShade(globe) {
    context.save();
    context.beginPath();
    context.arc(globe.x, globe.y, globe.radius, 0, TAU);
    context.clip();

    const shade = context.createRadialGradient(
      globe.x - globe.radius * 0.28,
      globe.y - globe.radius * 0.3,
      globe.radius * 0.1,
      globe.x,
      globe.y,
      globe.radius * 1.08,
    );
    shade.addColorStop(0, "oklch(0.03 0 0 / 0)");
    shade.addColorStop(0.58, "oklch(0.03 0 0 / 0.04)");
    shade.addColorStop(0.82, "oklch(0.025 0 0 / 0.34)");
    shade.addColorStop(1, "oklch(0.015 0 0 / 0.82)");
    context.fillStyle = shade;
    context.fillRect(
      globe.x - globe.radius,
      globe.y - globe.radius,
      globe.radius * 2,
      globe.radius * 2,
    );

    context.strokeStyle = "oklch(0.02 0 0 / 0.78)";
    context.lineWidth = Math.max(1, globe.radius * 0.012);
    context.beginPath();
    context.arc(globe.x, globe.y, globe.radius - context.lineWidth * 0.5, 0, TAU);
    context.stroke();
    context.restore();
  }

  function drawCityLights(globe) {
    const humanLight = smoothstep(0.91, 0.995, state.progress);
    if (humanLight <= 0.001) return;

    context.save();
    for (const city of cities) {
      const point = worldPoint(city[0], city[1]);
      if (point.z <= 0) continue;
      const x = globe.x + point.x * globe.radius;
      const y = globe.y - point.y * globe.radius;
      const radius = Math.max(1.2, globe.radius * 0.006);
      const glow = context.createRadialGradient(x, y, 0, x, y, radius * 4);
      glow.addColorStop(0, `oklch(0.92 0.15 88 / ${humanLight * 0.95})`);
      glow.addColorStop(0.25, `oklch(0.82 0.15 82 / ${humanLight * 0.46})`);
      glow.addColorStop(1, "oklch(0.82 0.15 82 / 0)");
      context.fillStyle = glow;
      context.beginPath();
      context.arc(x, y, radius * 4, 0, TAU);
      context.fill();
    }
    context.restore();
  }

  function drawAtmosphere(globe) {
    const atmosphere = smoothstep(0.1, 0.27, state.progress);
    context.save();
    context.strokeStyle = `oklch(0.77 0.10 225 / ${0.15 + atmosphere * 0.42})`;
    context.lineWidth = Math.max(1.5, globe.radius * 0.008);
    context.shadowColor = `oklch(0.69 0.12 225 / ${0.2 + atmosphere * 0.28})`;
    context.shadowBlur = globe.radius * 0.055;
    context.beginPath();
    context.arc(globe.x, globe.y, globe.radius + 1, 0, TAU);
    context.stroke();
    context.restore();

  }

  function getGlobeGeometry() {
    const landscapeShort = state.height <= 500 && state.width > state.height;
    const narrow = state.width < 640;
    const controlClearance = landscapeShort ? 22 : narrow ? 150 : 172;
    const usableHeight = Math.max(220, state.height - controlClearance);
    const radius = Math.min(
      narrow ? state.width * 0.405 : state.width * 0.31,
      usableHeight * (narrow ? 0.41 : 0.44),
      420,
    );
    return {
      x: landscapeShort ? state.width * 0.34 : state.width * 0.5,
      y: landscapeShort ? state.height * 0.47 : usableHeight * 0.5,
      radius: Math.max(92, radius),
    };
  }

  function render(time) {
    const globe = getGlobeGeometry();
    if (renderer) {
      renderer.render({
        time,
        progress: state.progress,
        longitude: state.longitude,
        latitude: state.latitude,
        motion: reduceMotion.matches ? 0 : 1,
        starOffset: state.starOffset,
        continentPhase: continentPhaseForProgress(state.progress),
        globe,
      });
      return;
    }
    drawStars(time, globe);
    drawOrbit(globe);
    drawGlobeBase(globe);
    drawLand(globe);
    drawDirectionalFlows(globe);
    drawVolumeShade(globe);
    drawCityLights(globe);
    drawAtmosphere(globe);
  }

  function tick(time) {
    const delta = Math.min((time - state.lastTime) / 1000, 0.05);
    state.lastTime = time;

    if (state.playing && !state.scrubbing) {
      const playbackRate = (1 / 150) * state.speeds[state.speedIndex];
      const motionScale = reduceMotion.matches ? 0.2 : 1;
      state.targetProgress += delta * playbackRate * state.direction * motionScale;
      if (state.targetProgress >= 1) {
        state.targetProgress = 1;
        state.direction = -1;
      } else if (state.targetProgress <= 0) {
        state.targetProgress = 0;
        state.direction = 1;
      }
    }

    const smoothing = 1 - Math.exp(-delta * 9);
    state.progress += (state.targetProgress - state.progress) * smoothing;
    state.progress = clamp(state.progress, 0, 1);

    if (!state.dragging && !reduceMotion.matches) {
      state.longitude += delta * (0.052 + state.longitudeVelocity);
      state.latitude = clamp(
        state.latitude + state.latitudeVelocity * delta,
        -1.35,
        1.35,
      );
      const dragDecay = Math.pow(0.05, delta);
      state.longitudeVelocity *= dragDecay;
      state.latitudeVelocity *= dragDecay;
    }

    if (!reduceMotion.matches) {
      state.starOffset += delta * STAR_DRIFT_SPEED;
    }

    updateReadout();
    setRangeVisual(state.progress);
    render(time);
    requestAnimationFrame(tick);
  }

  playButton.addEventListener("click", togglePlayback);
  speedButton.addEventListener("click", () => setSpeed(state.speedIndex + 1));

  scrubber.addEventListener("pointerdown", () => {
    state.scrubbing = true;
  });

  scrubber.addEventListener("input", () => {
    state.targetProgress = Number(scrubber.value) / 1000;
    scrubber.style.setProperty("--progress", `${state.targetProgress * 100}%`);
    if (!state.scrubbing) state.progress = state.targetProgress;
    updateReadout();
  });

  const finishScrubbing = () => {
    if (!state.scrubbing) return;
    state.scrubbing = false;
    state.progress = state.targetProgress;
    updateReadout(true);
  };

  scrubber.addEventListener("pointerup", finishScrubbing);
  scrubber.addEventListener("pointercancel", finishScrubbing);
  scrubber.addEventListener("change", finishScrubbing);

  canvas.addEventListener("pointerdown", (event) => {
    state.dragging = true;
    state.lastPointerX = event.clientX;
    state.lastPointerY = event.clientY;
    state.longitudeVelocity = 0;
    state.latitudeVelocity = 0;
    canvas.setPointerCapture(event.pointerId);
  });

  canvas.addEventListener("pointermove", (event) => {
    if (!state.dragging) return;
    const deltaX = event.clientX - state.lastPointerX;
    const deltaY = event.clientY - state.lastPointerY;
    state.lastPointerX = event.clientX;
    state.lastPointerY = event.clientY;
    const longitudeRotation = deltaX * 0.006;
    const latitudeRotation = deltaY * 0.006;
    state.longitude -= longitudeRotation;
    state.latitude = clamp(state.latitude + latitudeRotation, -1.35, 1.35);
    state.longitudeVelocity = -longitudeRotation * 8;
    state.latitudeVelocity = latitudeRotation * 8;
  });

  const finishGlobeDrag = (event) => {
    if (!state.dragging) return;
    state.dragging = false;
    if (canvas.hasPointerCapture(event.pointerId)) {
      canvas.releasePointerCapture(event.pointerId);
    }
  };

  canvas.addEventListener("pointerup", finishGlobeDrag);
  canvas.addEventListener("pointercancel", finishGlobeDrag);

  window.addEventListener("keydown", (event) => {
    const tag = document.activeElement?.tagName;
    if (tag === "INPUT") return;

    if (
      document.activeElement === canvas &&
      ["ArrowRight", "ArrowLeft", "ArrowUp", "ArrowDown"].includes(event.code)
    ) {
      event.preventDefault();
      const step = 0.1;
      if (event.code === "ArrowRight") state.longitude -= step;
      if (event.code === "ArrowLeft") state.longitude += step;
      if (event.code === "ArrowUp") {
        state.latitude = clamp(state.latitude - step, -1.35, 1.35);
      }
      if (event.code === "ArrowDown") {
        state.latitude = clamp(state.latitude + step, -1.35, 1.35);
      }
      status.textContent = "Globe rotated.";
      return;
    }

    if (event.code === "Space") {
      event.preventDefault();
      togglePlayback();
    } else if (event.code === "ArrowRight" || event.code === "ArrowLeft") {
      event.preventDefault();
      const direction = event.code === "ArrowRight" ? 1 : -1;
      state.targetProgress = clamp(state.targetProgress + direction * 0.01, 0, 1);
      state.progress = state.targetProgress;
      updateReadout(true);
    }
  });

  reduceMotion.addEventListener("change", () => {
    state.longitudeVelocity = 0;
    state.latitudeVelocity = 0;
    if (reduceMotion.matches) {
      state.playing = false;
      syncPlaybackButton();
      status.textContent = "History is paused because reduced motion is enabled.";
    }
  });

  window.addEventListener("resize", resizeCanvas);
  resizeCanvas();
  syncPlaybackButton();
  setSpeed(state.speedIndex);
  updateReadout();
  requestAnimationFrame(tick);
})();
