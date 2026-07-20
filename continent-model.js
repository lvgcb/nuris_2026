(() => {
  "use strict";

  const continents = [
    {
      name: "North America",
      shift: [78, -18],
      ancientShift: [28, -8],
      points: [
        [-168, 67], [-151, 72], [-132, 70], [-118, 58], [-103, 51], [-84, 49],
        [-66, 47], [-58, 54], [-72, 62], [-88, 68], [-105, 73], [-130, 72],
        [-146, 62], [-158, 58], [-168, 67],
      ],
    },
    {
      name: "Central America",
      shift: [58, -5],
      ancientShift: [15, -4],
      points: [
        [-118, 33], [-105, 30], [-98, 22], [-88, 19], [-83, 10], [-77, 8],
        [-80, 18], [-91, 22], [-101, 29], [-118, 33],
      ],
    },
    {
      name: "South America",
      shift: [32, 3],
      ancientShift: [-28, 15],
      points: [
        [-80, 12], [-68, 10], [-52, 4], [-35, -6], [-42, -21], [-51, -34],
        [-58, -52], [-70, -55], [-74, -38], [-80, -18], [-77, 2], [-80, 12],
      ],
    },
    {
      name: "Africa",
      shift: [-10, -3],
      ancientShift: [55, -6],
      points: [
        [-17, 36], [2, 37], [18, 33], [33, 31], [44, 12], [51, -12],
        [39, -24], [28, -35], [17, -34], [10, -19], [-3, -5], [-14, 8],
        [-17, 24], [-17, 36],
      ],
    },
    {
      name: "Europe",
      shift: [0, -20],
      ancientShift: [-82, -18],
      points: [
        [-11, 36], [1, 44], [12, 45], [23, 54], [39, 56], [31, 66],
        [12, 71], [-5, 59], [-11, 36],
      ],
    },
    {
      name: "Asia",
      shift: [-48, -3],
      ancientShift: [35, -3],
      points: [
        [27, 42], [43, 55], [67, 72], [104, 76], [138, 67], [170, 61],
        [160, 48], [142, 42], [128, 30], [111, 20], [99, 8], [79, 7],
        [66, 24], [48, 30], [38, 39], [27, 42],
      ],
    },
    {
      name: "Arabia",
      shift: [-20, -7],
      ancientShift: [18, 9],
      points: [
        [34, 31], [48, 30], [57, 22], [52, 13], [43, 12], [36, 20], [34, 31],
      ],
    },
    {
      name: "India",
      shift: [-44, -25],
      ancientShift: [-18, -18],
      points: [
        [68, 24], [78, 29], [89, 22], [82, 8], [77, 7], [72, 17], [68, 24],
      ],
    },
    {
      name: "Australia",
      shift: [-82, -10],
      ancientShift: [-75, 20],
      points: [
        [112, -11], [131, -11], [146, -19], [153, -29], [142, -39],
        [123, -35], [113, -25], [112, -11],
      ],
    },
    {
      name: "Greenland",
      shift: [22, -22],
      ancientShift: [78, -14],
      points: [
        [-55, 59], [-38, 60], [-19, 70], [-26, 82], [-48, 84], [-64, 75],
        [-55, 59],
      ],
    },
    {
      name: "Antarctica",
      shift: [0, 8],
      ancientShift: [0, 18],
      points: [
        [-180, -72], [-135, -68], [-90, -72], [-45, -66], [0, -70],
        [45, -67], [90, -72], [135, -68], [180, -72], [180, -90], [-180, -90],
        [-180, -72],
      ],
    },
  ];

  const frameStates = [
    { scale: 0.18, assembly: 0, breakup: 0 },
    { scale: 0.28, assembly: 0, breakup: 0 },
    { scale: 0.42, assembly: 0, breakup: 0 },
    { scale: 0.62, assembly: 0, breakup: 0 },
    { scale: 0.82, assembly: 0, breakup: 0 },
    { scale: 0.95, assembly: 0, breakup: 0 },
    { scale: 1, assembly: 0, breakup: 0 },
    { scale: 1, assembly: 0.45, breakup: 0 },
    { scale: 1, assembly: 0.88, breakup: 0 },
    { scale: 1, assembly: 1, breakup: 0 },
    { scale: 1, assembly: 1, breakup: 0 },
    { scale: 1, assembly: 1, breakup: 0.2 },
    { scale: 1, assembly: 1, breakup: 0.42 },
    { scale: 1, assembly: 1, breakup: 0.67 },
    { scale: 1, assembly: 1, breakup: 0.88 },
    { scale: 1, assembly: 1, breakup: 1 },
  ];

  const atlas = Object.freeze({
    columns: 4,
    rows: 4,
    cellWidth: 512,
    cellHeight: 256,
    frames: frameStates.length,
    progress: Object.freeze([
      0.12, 0.15, 0.18, 0.22,
      0.28, 0.36, 0.44, 0.51,
      0.56, 0.585, 0.61, 0.635,
      0.655, 0.68, 0.71, 0.75,
    ]),
  });

  function interpolate(start, end, amount) {
    return start + (end - start) * amount;
  }

  function getCenter(points) {
    const closesPolygon =
      points.length > 1 &&
      points[0][0] === points[points.length - 1][0] &&
      points[0][1] === points[points.length - 1][1];
    const count = closesPolygon ? points.length - 1 : points.length;
    let longitude = 0;
    let latitude = 0;
    for (let index = 0; index < count; index += 1) {
      longitude += points[index][0];
      latitude += points[index][1];
    }
    return [longitude / count, latitude / count];
  }

  function getOffset(continent, frame) {
    if (frame.breakup > 0) {
      return [
        interpolate(continent.shift[0], 0, frame.breakup),
        interpolate(continent.shift[1], 0, frame.breakup),
      ];
    }
    return [
      interpolate(continent.ancientShift[0], continent.shift[0], frame.assembly),
      interpolate(continent.ancientShift[1], continent.shift[1], frame.assembly),
    ];
  }

  function smootherstep(amount) {
    const value = Math.min(1, Math.max(0, amount));
    return value * value * value * (value * (value * 6 - 15) + 10);
  }

  function getFramePhase(progress) {
    if (progress <= atlas.progress[0]) return 0;
    for (let index = 0; index < atlas.progress.length - 1; index += 1) {
      const start = atlas.progress[index];
      const end = atlas.progress[index + 1];
      if (progress <= end) {
        return index + smootherstep((progress - start) / (end - start));
      }
    }
    return atlas.progress.length - 1;
  }

  function transformPoint(continent, longitude, latitude, frame) {
    const center = getCenter(continent.points);
    const offset = getOffset(continent, frame);
    return {
      longitude:
        center[0] +
        (longitude - center[0]) * frame.scale +
        offset[0],
      latitude:
        center[1] +
        (latitude - center[1]) * frame.scale +
        offset[1],
    };
  }

  function getHistoricalContinentPoint(
    continentName,
    latitude,
    longitude,
    progress,
  ) {
    const continent = continents.find(({ name }) => name === continentName);
    if (!continent) return { latitude, longitude };

    const phase = getFramePhase(progress);
    const firstIndex = Math.floor(phase);
    const secondIndex = Math.min(firstIndex + 1, frameStates.length - 1);
    const blend = smootherstep(phase - firstIndex);
    const first = transformPoint(
      continent,
      longitude,
      latitude,
      frameStates[firstIndex],
    );
    const second = transformPoint(
      continent,
      longitude,
      latitude,
      frameStates[secondIndex],
    );

    return {
      latitude: interpolate(first.latitude, second.latitude, blend),
      longitude: interpolate(first.longitude, second.longitude, blend),
    };
  }

  function drawContinent(context, continent, frame, cellX, cellY) {
    const center = getCenter(continent.points);
    const offset = getOffset(continent, frame);

    for (const wrap of [-360, 0, 360]) {
      context.beginPath();
      for (let index = 0; index < continent.points.length; index += 1) {
        const point = continent.points[index];
        const longitude =
          center[0] +
          (point[0] - center[0]) * frame.scale +
          offset[0] +
          wrap;
        const latitude =
          center[1] +
          (point[1] - center[1]) * frame.scale +
          offset[1];
        const x = cellX + ((longitude + 180) / 360) * atlas.cellWidth;
        const y = cellY + ((90 - latitude) / 180) * atlas.cellHeight;
        if (index === 0) context.moveTo(x, y);
        else context.lineTo(x, y);
      }
      context.closePath();
      context.fill();
    }
  }

  function createContinentAtlas() {
    const canvas = document.createElement("canvas");
    canvas.width = atlas.columns * atlas.cellWidth;
    canvas.height = atlas.rows * atlas.cellHeight;
    const context = canvas.getContext("2d", { alpha: false });
    if (!context) return null;

    context.fillStyle = "#000";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.fillStyle = "#f00";
    context.lineJoin = "round";

    for (let index = 0; index < frameStates.length; index += 1) {
      const column = index % atlas.columns;
      const row = Math.floor(index / atlas.columns);
      const cellX = column * atlas.cellWidth;
      const cellY = row * atlas.cellHeight;

      context.save();
      context.beginPath();
      context.rect(cellX, cellY, atlas.cellWidth, atlas.cellHeight);
      context.clip();
      for (const continent of continents) {
        drawContinent(context, continent, frameStates[index], cellX, cellY);
      }
      context.restore();
    }

    return canvas;
  }

  window.WORLD_CONTINENTS = continents;
  window.WORLD_CONTINENT_ATLAS = atlas;
  window.createContinentAtlas = createContinentAtlas;
  window.getHistoricalContinentPoint = getHistoricalContinentPoint;
})();
