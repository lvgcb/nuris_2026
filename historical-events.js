(() => {
  "use strict";

  // Coordinates are [longitude, latitude]. For deep-time events, modern
  // coordinates are schematic camera anchors only, not claims about ancient
  // coastlines or the exact position of reconstructed continents.
  const PRESENT_YEAR = 2026;
  const ce = (year) => PRESENT_YEAR - year;
  const bce = (year) => PRESENT_YEAR + year - 1;
  const span = (startYearsAgo, endYearsAgo = startYearsAgo) =>
    Object.freeze({ startYearsAgo, endYearsAgo });

  // Spans run from the older boundary to the younger boundary.
  const EVENT_SPANS = Object.freeze({
    "T1-001": span(4_540_000_000),
    "T1-002": span(4_510_000_000, 4_470_000_000),
    "T1-003": span(4_400_000_000, 4_000_000_000),
    "T1-004": span(3_700_000_000, 3_500_000_000),
    "T1-005": span(2_450_000_000, 2_050_000_000),
    "T1-006": span(1_900_000_000, 1_600_000_000),
    "T1-007": span(800_000_000, 635_000_000),
    "T1-008": span(635_000_000, 539_000_000),
    "T1-009": span(538_800_000, 520_000_000),
    "T1-010": span(470_000_000, 430_000_000),
    "T1-011": span(390_000_000, 360_000_000),
    "T1-012": span(335_000_000, 250_000_000),
    "T1-013": span(252_000_000),
    "T1-014": span(200_000_000, 0),
    "T1-015": span(140_000_000, 100_000_000),
    "T1-016": span(66_000_000),
    "T1-017": span(56_000_000),
    "T1-018": span(7_000_000, 5_000_000),
    "T1-019": span(3_300_000, 2_600_000),
    "T1-020": span(1_900_000, 800_000),
    "T1-021": span(300_000),
    "T1-022": span(100_000, 40_000),
    "T1-023": span(70_000, 45_000),
    "T1-024": span(16_000, 14_000),
    "T1-025": span(bce(9700), 0),
    "T1-026": span(bce(10_000), bce(4000)),
    "T1-027": span(bce(4000), bce(3000)),
    "T1-028": span(bce(3300), bce(1200)),
    "T1-029": span(bce(1200), bce(1000)),
    "T1-030": span(bce(800), bce(200)),
    "T1-031": span(bce(550), bce(330)),
    "T1-032": span(bce(334), bce(323)),
    "T1-033": span(bce(221), bce(191)),
    "T1-034": span(bce(130), ce(1453)),
    "T1-035": span(bce(27), ce(1453)),
    "T1-036": span(ce(1), ce(700)),
    "T1-037": span(ce(200), ce(900)),
    "T1-038": span(ce(300), ce(700)),
    "T1-039": span(ce(610), ce(750)),
    "T1-040": span(ce(600), ce(1400)),
    "T1-041": span(ce(1206), ce(1368)),
    "T1-042": span(ce(1346), ce(1353)),
    "T1-043": span(ce(1400), ce(1650)),
    "T1-044": span(ce(1400), ce(1600)),
    "T1-045": span(ce(1492), 0),
    "T1-046": span(ce(1500), ce(1900)),
    "T1-047": span(ce(1517), ce(1648)),
    "T1-048": span(ce(1543), ce(1700)),
    "T1-049": span(ce(1680), ce(1800)),
    "T1-050": span(ce(1760), ce(1914)),
    "T1-051": span(ce(1765), ce(1826)),
    "T1-052": span(ce(1800), ce(1920)),
    "T1-053": span(ce(1830), ce(1914)),
    "T1-054": span(ce(1914), ce(1918)),
    "T1-055": span(ce(1917), ce(1923)),
    "T1-056": span(ce(1918), ce(1920)),
    "T1-057": span(ce(1929), ce(1939)),
    "T1-058": span(ce(1939), ce(1945)),
    "T1-059": span(ce(1945), ce(1991)),
    "T1-060": span(ce(1945), ce(1991)),
    "T1-061": span(ce(1940), 0),
    "T1-062": span(ce(1948), 0),
    "T1-063": span(ce(1950), 0),
    "T1-064": span(ce(1957), 0),
    "T1-065": span(ce(1940), 0),
    "T1-066": span(ce(1969), 0),
    "T1-067": span(ce(1989), ce(1991)),
    "T1-068": span(ce(1981), 0),
    "T1-069": span(ce(1970), 0),
    "T1-070": span(ce(2019), 0),
  });

  const event = (
    id,
    timeLabel,
    title,
    spotlightYearsAgo,
    mode,
    tone,
    global,
    focus,
    sites = [],
    routes = [],
    extra = {},
  ) => {
    const eventSpan = EVENT_SPANS[id];
    if (!eventSpan) {
      throw new Error(`Historical event ${id} is missing its time span.`);
    }
    const { startYearsAgo, endYearsAgo } = eventSpan;
    if (
      !Number.isFinite(startYearsAgo) ||
      !Number.isFinite(endYearsAgo) ||
      !Number.isFinite(spotlightYearsAgo) ||
      startYearsAgo < endYearsAgo ||
      spotlightYearsAgo > startYearsAgo ||
      spotlightYearsAgo < endYearsAgo
    ) {
      throw new Error(
        `Historical event ${id} has an invalid time span.`,
      );
    }
    return {
      id,
      title,
      timeLabel,
      spotlightYearsAgo,
      mode,
      tone,
      global,
      focus,
      sites,
      routes,
      ...extra,
      startYearsAgo,
      endYearsAgo,
    };
  };

  const records = [
    event(
      "T1-001",
      "c. 4.54 billion years ago",
      "Formation of Earth",
      4_540_000_000,
      "planetary",
      "gold",
      true,
      null,
    ),
    event(
      "T1-002",
      "c. 4.51–4.47 billion years ago",
      "Moon-forming giant impact",
      4_490_000_000,
      "planetary",
      "gold",
      true,
      null,
    ),
    event(
      "T1-003",
      "c. 4.4–4.0 billion years ago",
      "Cooling crust and first long-lived oceans",
      4_200_000_000,
      "planetary",
      "cool",
      true,
      null,
    ),
    event(
      "T1-004",
      "at least c. 3.7–3.5 billion years ago",
      "Earliest widely accepted evidence of life",
      3_600_000_000,
      "emergence",
      "gold",
      true,
      [45, 5],
      [
        [-49.8, 65.2],
        [119, -21],
        [31, -25.8],
      ],
    ),
    event(
      "T1-005",
      "c. 2.45–2.05 billion years ago",
      "Great Oxidation Event",
      2_250_000_000,
      "planetary",
      "cool",
      true,
      null,
      [
        [-35, 5],
        [25, -15],
        [105, 5],
      ],
    ),
    event(
      "T1-006",
      "c. 1.9–1.6 billion years ago",
      "Rise of eukaryotic cells",
      1_750_000_000,
      "emergence",
      "gold",
      true,
      null,
    ),
    event(
      "T1-007",
      "c. 800–635 million years ago",
      "Cryogenian “Snowball Earth” glaciations",
      717_500_000,
      "crisis",
      "cool",
      true,
      null,
    ),
    event(
      "T1-008",
      "c. 635–539 million years ago",
      "Ediacaran diversification",
      587_000_000,
      "emergence",
      "gold",
      true,
      null,
      [
        [139, -30],
        [16, -24],
        [-63, 47],
        [40, 65],
      ],
    ),
    event(
      "T1-009",
      "c. 538.8–520 million years ago",
      "Cambrian diversification",
      529_400_000,
      "emergence",
      "gold",
      true,
      null,
      [
        [-116.47, 51.43],
        [102.97, 24.67],
      ],
    ),
    event(
      "T1-010",
      "c. 470–430 million years ago",
      "Plants and fungi establish on land",
      450_000_000,
      "emergence",
      "gold",
      true,
      null,
      [
        [-70, 10],
        [-5, 5],
        [70, 15],
        [135, -10],
      ],
    ),
    event(
      "T1-011",
      "c. 390–360 million years ago",
      "Vertebrate transition onto land",
      375_000_000,
      "emergence",
      "gold",
      false,
      [0, 58],
      [
        [-24, 71],
        [-92, 77],
        [19, 51],
      ],
    ),
    event(
      "T1-012",
      "c. 335–250 million years ago",
      "Assembly of Pangaea",
      292_500_000,
      "movement",
      "neutral",
      true,
      null,
      [],
      [],
      { flow: "converge" },
    ),
    event(
      "T1-013",
      "c. 252 million years ago",
      "Permian–Triassic mass extinction",
      252_000_000,
      "crisis",
      "ash",
      true,
      [95, 67],
      [[95, 67]],
    ),
    event(
      "T1-014",
      "c. 200–175 million years ago onward",
      "Breakup of Pangaea",
      187_500_000,
      "movement",
      "neutral",
      true,
      null,
      [],
      [],
      { flow: "diverge" },
    ),
    event(
      "T1-015",
      "c. 140–100 million years ago",
      "Diversification of flowering plants",
      120_000_000,
      "emergence",
      "gold",
      true,
      null,
      [
        [-100, 35],
        [-55, -10],
        [10, 15],
        [70, 25],
        [115, 30],
        [135, -20],
      ],
    ),
    event(
      "T1-016",
      "66.0 million years ago",
      "Chicxulub impact",
      66_000_000,
      "crisis",
      "ash",
      true,
      [-89.5, 21.3],
      [[-89.5, 21.3]],
      [],
      {
        kind: "impact",
        accessibleTitle: "Cretaceous–Paleogene impact and mass extinction",
        accessibleDescription:
          "The Chicxulub impact is shown at the Yucatán impact site with schematic global shock and atmospheric effects.",
        continent: "Central America",
        latitude: 21.3,
        longitude: -89.5,
      },
    ),
    event(
      "T1-017",
      "c. 56 million years ago",
      "Paleocene–Eocene Thermal Maximum",
      56_000_000,
      "crisis",
      "ash",
      true,
      null,
      [
        [-55, 62],
        [-30, 50],
        [5, 55],
      ],
    ),
    event(
      "T1-018",
      "c. 7–5 million years ago",
      "Earliest hominins after the human–chimpanzee lineage split",
      6_000_000,
      "emergence",
      "gold",
      false,
      [32, 8],
      [
        [18, 16],
        [40, 9],
        [36, 1],
      ],
    ),
    event(
      "T1-019",
      "c. 3.3–2.6 million years ago",
      "Earliest known stone-tool traditions",
      2_950_000,
      "emergence",
      "gold",
      false,
      [38, 7],
      [
        [35.85, 3.87],
        [40.6, 11.1],
      ],
    ),
    event(
      "T1-020",
      "c. 1.9 million–800,000 years ago",
      "Early Homo dispersals beyond Africa",
      1_350_000,
      "movement",
      "neutral",
      false,
      [65, 27],
      [
        [36, 3],
        [35, 32],
        [44.35, 41.32],
        [72, 31],
        [116, 34],
      ],
      [
        [36, 3, 35, 32],
        [35, 32, 44.35, 41.32],
        [44.35, 41.32, 72, 31],
        [72, 31, 116, 34],
      ],
    ),
    event(
      "T1-021",
      "c. 300,000 years ago",
      "Emergence of Homo sapiens in Africa",
      300_000,
      "emergence",
      "gold",
      false,
      [20, 10],
      [
        [-8.87, 31.95],
        [35.9, 5.4],
        [40.5, 10.4],
      ],
      [
        [-8.87, 31.95, 35.9, 5.4],
        [35.9, 5.4, 40.5, 10.4],
      ],
    ),
    event(
      "T1-022",
      "c. 100,000–40,000 years ago",
      "Expansion of symbolic culture and complex social networks",
      70_000,
      "network",
      "gold",
      false,
      [52, 15],
      [
        [21.2, -34.4],
        [121.1, -4.1],
        [4.4, 44.4],
      ],
      [
        [21.2, -34.4, 4.4, 44.4],
        [4.4, 44.4, 121.1, -4.1],
      ],
    ),
    event(
      "T1-023",
      "c. 70,000–45,000 years ago",
      "Major Homo sapiens dispersals across Eurasia and Sahul",
      57_500,
      "movement",
      "neutral",
      false,
      [70, 10],
      [
        [40, 9],
        [45, 20],
        [75, 20],
        [105, 5],
        [135, -15],
      ],
      [
        [40, 9, 45, 20],
        [45, 20, 75, 20],
        [75, 20, 105, 5],
        [105, 5, 135, -15],
      ],
    ),
    event(
      "T1-024",
      "by c. 16,000–14,000 years ago, with earlier dates debated",
      "Peopling of the Americas",
      15_000,
      "movement",
      "neutral",
      false,
      [-110, 35],
      [
        [-170, 65],
        [-150, 62],
        [-122, 47],
        [-103, 35],
        [-73, -41],
      ],
      [
        [-170, 65, -150, 62],
        [-150, 62, -122, 47],
        [-122, 47, -73, -41],
        [-150, 62, -103, 35],
      ],
    ),
    event(
      "T1-025",
      "c. 9700 BCE onward",
      "Holocene climate stabilization",
      11_725,
      "planetary",
      "cool",
      true,
      null,
      [
        [-45, 70],
        [-100, 55],
        [20, 60],
        [90, 55],
      ],
    ),
    event(
      "T1-026",
      "c. 10,000–4000 BCE",
      "Independent origins and spread of agriculture",
      9_025,
      "system",
      "gold",
      true,
      null,
      [
        [36, 34],
        [112, 34],
        [145, -6],
        [-3, 14],
        [-99, 18],
        [-75, -10],
        [-85, 35],
      ],
      [
        [36, 34, 28, 45],
        [112, 34, 120, 42],
        [145, -6, 135, -15],
        [-3, 14, 10, 25],
        [-99, 18, -90, 30],
        [-75, -10, -68, -25],
      ],
    ),
    event(
      "T1-027",
      "c. 4000–3000 BCE",
      "First cities, states, and writing systems",
      5_525,
      "system",
      "gold",
      true,
      null,
      [
        [45.6, 31.3],
        [31.2, 30],
        [68.1, 27.3],
        [112.5, 34.7],
        [-92, 17],
      ],
    ),
    event(
      "T1-028",
      "c. 3300–1200 BCE",
      "Bronze Age interregional systems",
      4_275,
      "network",
      "gold",
      false,
      [60, 30],
      [
        [30, 36],
        [45.6, 31.3],
        [68.1, 27.3],
        [67, 40],
        [112.5, 34.7],
        [10, 37],
      ],
      [
        [10, 37, 30, 36],
        [30, 36, 45.6, 31.3],
        [45.6, 31.3, 68.1, 27.3],
        [68.1, 27.3, 67, 40],
        [67, 40, 112.5, 34.7],
        [30, 36, 68.1, 27.3],
      ],
    ),
    event(
      "T1-029",
      "c. 1200–1000 BCE",
      "Late Bronze Age collapse and Iron Age transition",
      3_125,
      "crisis",
      "ash",
      false,
      [30, 35],
      [
        [29, 40],
        [25, 35],
        [35, 31],
        [34, 35],
        [44, 33],
      ],
    ),
    event(
      "T1-030",
      "c. 800–200 BCE",
      "Expansion of major philosophical and religious traditions",
      2_525,
      "network",
      "gold",
      false,
      [68, 32],
      [
        [112.5, 34.7],
        [80, 25],
        [52, 32],
        [23.7, 38],
        [35.2, 31.8],
      ],
      [
        [80, 25, 112.5, 34.7],
        [52, 32, 80, 25],
        [35.2, 31.8, 23.7, 38],
      ],
    ),
    event(
      "T1-031",
      "c. 550–330 BCE",
      "Achaemenid Persian imperial system",
      2_465,
      "system",
      "neutral",
      false,
      [55, 32],
      [
        [52.9, 29.9],
        [28, 38],
        [31.2, 30],
        [44.4, 32.5],
        [66.9, 36.7],
        [72, 30],
      ],
      [
        [52.9, 29.9, 28, 38],
        [52.9, 29.9, 31.2, 30],
        [52.9, 29.9, 44.4, 32.5],
        [52.9, 29.9, 66.9, 36.7],
        [66.9, 36.7, 72, 30],
      ],
    ),
    event(
      "T1-032",
      "334–323 BCE",
      "Conquests of Alexander and the Hellenistic transition",
      2_353.5,
      "movement",
      "neutral",
      false,
      [50, 32],
      [
        [22.5, 40.8],
        [27.3, 40.2],
        [29.9, 31.2],
        [44.4, 32.5],
        [67, 39.7],
        [72, 30],
      ],
      [
        [22.5, 40.8, 27.3, 40.2],
        [27.3, 40.2, 29.9, 31.2],
        [29.9, 31.2, 44.4, 32.5],
        [44.4, 32.5, 67, 39.7],
        [67, 39.7, 72, 30],
      ],
    ),
    event(
      "T1-033",
      "221 BCE and following decades",
      "Qin unification of China",
      2_246,
      "system",
      "neutral",
      false,
      [108.9, 34.3],
      [
        [108.9, 34.3],
        [114.5, 38],
        [104.1, 30.7],
        [113.3, 23.1],
      ],
      [
        [108.9, 34.3, 114.5, 38],
        [108.9, 34.3, 104.1, 30.7],
        [108.9, 34.3, 113.3, 23.1],
      ],
    ),
    event(
      "T1-034",
      "c. 130 BCE–1453 CE, changing over time",
      "Silk Roads and trans-Eurasian exchange",
      1_426,
      "network",
      "cool",
      false,
      [65, 35],
      [
        [108.9, 34.3],
        [75.9, 39.5],
        [66.9, 39.7],
        [61.8, 37.7],
        [44.4, 33.3],
        [36.2, 36.2],
        [31.2, 30],
        [76, 11],
      ],
      [
        [108.9, 34.3, 75.9, 39.5],
        [75.9, 39.5, 66.9, 39.7],
        [66.9, 39.7, 61.8, 37.7],
        [61.8, 37.7, 44.4, 33.3],
        [44.4, 33.3, 36.2, 36.2],
        [76, 11, 31.2, 30],
      ],
    ),
    event(
      "T1-035",
      "27 BCE–c. 200 CE peak; eastern continuation to 1453",
      "Roman imperial integration",
      1_926,
      "system",
      "neutral",
      false,
      [15, 38],
      [
        [12.5, 41.9],
        [10.3, 36.9],
        [29.9, 31.2],
        [36.2, 36.2],
        [28.98, 41.01],
        [-0.1, 51.5],
        [6.96, 50.94],
        [27.3, 37.9],
      ],
      [
        [12.5, 41.9, 10.3, 36.9],
        [12.5, 41.9, 29.9, 31.2],
        [12.5, 41.9, 36.2, 36.2],
        [12.5, 41.9, -0.1, 51.5],
        [12.5, 41.9, 6.96, 50.94],
        [12.5, 41.9, 28.98, 41.01],
      ],
    ),
    event(
      "T1-036",
      "1st–7th centuries CE and after",
      "Spread and institutionalization of Christianity",
      1_676,
      "network",
      "gold",
      true,
      [25, 36],
      [
        [35.2, 31.8],
        [36.2, 36.2],
        [12.5, 41.9],
        [29.9, 31.2],
        [38.7, 14.1],
        [28.98, 41.01],
        [40.2, 37.2],
      ],
      [
        [35.2, 31.8, 36.2, 36.2],
        [36.2, 36.2, 12.5, 41.9],
        [35.2, 31.8, 29.9, 31.2],
        [29.9, 31.2, 38.7, 14.1],
        [36.2, 36.2, 28.98, 41.01],
      ],
    ),
    event(
      "T1-037",
      "c. 200–900 CE",
      "Classical-era long-distance exchange across the Indian Ocean",
      1_476,
      "network",
      "cool",
      false,
      [70, 5],
      [
        [39.2, -6.2],
        [45, 12.8],
        [56.3, 25.3],
        [76.2, 10.2],
        [80.7, 7.3],
        [103.8, 1.3],
        [113.3, 23.1],
      ],
      [
        [39.2, -6.2, 45, 12.8],
        [45, 12.8, 56.3, 25.3],
        [56.3, 25.3, 76.2, 10.2],
        [76.2, 10.2, 80.7, 7.3],
        [80.7, 7.3, 103.8, 1.3],
        [103.8, 1.3, 113.3, 23.1],
      ],
    ),
    event(
      "T1-038",
      "c. 300–700 CE",
      "Late Antique transformation and major migrations",
      1_526,
      "movement",
      "neutral",
      false,
      [35, 45],
      [
        [12.5, 41.9],
        [28.98, 41.01],
        [44.4, 32.5],
        [7, 50],
        [19, 47],
        [60, 48],
      ],
      [
        [7, 50, 12.5, 41.9],
        [19, 47, 12.5, 41.9],
        [60, 48, 19, 47],
        [60, 48, 44.4, 32.5],
        [44.4, 32.5, 28.98, 41.01],
      ],
    ),
    event(
      "T1-039",
      "610–750 CE and after",
      "Rise and expansion of Islam",
      1_346,
      "movement",
      "gold",
      false,
      [20, 25],
      [
        [39.83, 21.42],
        [39.61, 24.47],
        [36.3, 33.5],
        [44.4, 33.3],
        [31.2, 30],
        [10.2, 36.8],
        [-4.8, 37.9],
        [66.9, 39.7],
      ],
      [
        [39.83, 21.42, 39.61, 24.47],
        [39.61, 24.47, 36.3, 33.5],
        [36.3, 33.5, 44.4, 33.3],
        [36.3, 33.5, 31.2, 30],
        [31.2, 30, 10.2, 36.8],
        [10.2, 36.8, -4.8, 37.9],
      ],
    ),
    event(
      "T1-040",
      "c. 600–1400 CE",
      "Expansion of interconnected African states and trade systems",
      1_026,
      "network",
      "gold",
      false,
      [20, 5],
      [
        [-8, 16],
        [-3, 16.8],
        [38.7, 14.1],
        [31.2, 30],
        [30.9, -20.3],
        [39.2, -6.2],
        [45, 12.8],
      ],
      [
        [-8, 16, -3, 16.8],
        [-3, 16.8, 31.2, 30],
        [31.2, 30, 38.7, 14.1],
        [38.7, 14.1, 45, 12.8],
        [45, 12.8, 39.2, -6.2],
        [39.2, -6.2, 30.9, -20.3],
      ],
    ),
    event(
      "T1-041",
      "1206–1368 CE",
      "Mongol conquests and Eurasian integration",
      739,
      "movement",
      "ash",
      false,
      [70, 45],
      [
        [103, 47],
        [116.4, 39.9],
        [66.9, 39.7],
        [44.4, 33.3],
        [30.5, 50.45],
        [19.9, 50.1],
      ],
      [
        [103, 47, 116.4, 39.9],
        [103, 47, 66.9, 39.7],
        [66.9, 39.7, 44.4, 33.3],
        [66.9, 39.7, 30.5, 50.45],
        [30.5, 50.45, 19.9, 50.1],
      ],
    ),
    event(
      "T1-042",
      "1346–1353, with recurrent waves",
      "Black Death",
      676.5,
      "crisis",
      "ash",
      false,
      [25, 45],
      [
        [33.6, 45.1],
        [28.98, 41.01],
        [31.2, 30],
        [12.3, 45.4],
        [5.4, 43.3],
        [-0.1, 51.5],
        [10.2, 36.8],
        [66.9, 39.7],
      ],
      [
        [66.9, 39.7, 33.6, 45.1],
        [33.6, 45.1, 28.98, 41.01],
        [28.98, 41.01, 12.3, 45.4],
        [28.98, 41.01, 31.2, 30],
        [12.3, 45.4, 5.4, 43.3],
        [5.4, 43.3, -0.1, 51.5],
      ],
    ),
    event(
      "T1-043",
      "c. 1400–1650",
      "Printing revolution",
      501,
      "network",
      "gold",
      false,
      [25, 42],
      [
        [116.4, 39.9],
        [127, 37.5],
        [8.27, 49.99],
        [12.3, 45.4],
        [2.35, 48.86],
        [-0.1, 51.5],
        [-99.1, 19.4],
      ],
      [
        [116.4, 39.9, 127, 37.5],
        [8.27, 49.99, 12.3, 45.4],
        [8.27, 49.99, 2.35, 48.86],
        [8.27, 49.99, -0.1, 51.5],
        [12.3, 45.4, -99.1, 19.4],
      ],
    ),
    event(
      "T1-044",
      "c. 1400–1600",
      "Renaissance and global knowledge exchange",
      526,
      "network",
      "gold",
      false,
      [15, 42],
      [
        [11.3, 43.8],
        [12.3, 45.4],
        [12.5, 41.9],
        [28.98, 41.01],
        [31.2, 30],
        [-9.1, 38.7],
      ],
      [
        [28.98, 41.01, 12.3, 45.4],
        [12.3, 45.4, 11.3, 43.8],
        [11.3, 43.8, 12.5, 41.9],
        [31.2, 30, 12.3, 45.4],
        [-9.1, 38.7, 12.3, 45.4],
      ],
    ),
    event(
      "T1-045",
      "1492 onward",
      "Columbian Exchange",
      534,
      "network",
      "ash",
      true,
      [-35, 15],
      [
        [-9.1, 38.7],
        [-5.99, 37.39],
        [-17, 14],
        [-75, 20],
        [-99.1, 19.4],
        [-77, -12],
        [-39, -13],
      ],
      [
        [-5.99, 37.39, -75, 20],
        [-9.1, 38.7, -39, -13],
        [-17, 14, -75, 20],
        [-75, 20, -5.99, 37.39],
        [-99.1, 19.4, -9.1, 38.7],
        [-77, -12, -9.1, 38.7],
      ],
    ),
    event(
      "T1-046",
      "c. 1500–1900",
      "Atlantic slave trade and plantation complex",
      246,
      "movement",
      "ash",
      false,
      [-30, 5],
      [
        [-17.5, 14.7],
        [2.1, 6.4],
        [13.2, -8.8],
        [-38.5, -12.9],
        [-82.4, 23.1],
        [-75.5, 10.4],
        [-79.9, 32.8],
        [-43.2, -22.9],
      ],
      [
        [-17.5, 14.7, -82.4, 23.1],
        [2.1, 6.4, -75.5, 10.4],
        [13.2, -8.8, -38.5, -12.9],
        [13.2, -8.8, -43.2, -22.9],
        [-17.5, 14.7, -79.9, 32.8],
        [2.1, 6.4, -38.5, -12.9],
      ],
    ),
    event(
      "T1-047",
      "1517–1648 and after",
      "Protestant Reformations and confessional transformation",
      443.5,
      "system",
      "neutral",
      false,
      [15, 51],
      [
        [12.65, 51.87],
        [8.54, 47.38],
        [6.14, 46.2],
        [-0.1, 51.5],
        [12.5, 41.9],
        [19.9, 50.1],
        [18.1, 59.3],
      ],
      [
        [12.65, 51.87, 8.54, 47.38],
        [12.65, 51.87, 6.14, 46.2],
        [12.65, 51.87, -0.1, 51.5],
        [12.65, 51.87, 19.9, 50.1],
        [12.65, 51.87, 18.1, 59.3],
      ],
    ),
    event(
      "T1-048",
      "c. 1543–1700",
      "Scientific Revolution",
      404.5,
      "network",
      "cool",
      true,
      [10, 48],
      [
        [19.68, 54.36],
        [11.88, 45.41],
        [-0.1, 51.5],
        [4.9, 52.37],
        [2.35, 48.86],
        [14.4, 50.1],
        [18.4, -34],
      ],
      [
        [19.68, 54.36, 11.88, 45.41],
        [11.88, 45.41, 14.4, 50.1],
        [14.4, 50.1, 4.9, 52.37],
        [4.9, 52.37, -0.1, 51.5],
        [-0.1, 51.5, 18.4, -34],
      ],
    ),
    event(
      "T1-049",
      "c. 1680–1800",
      "Enlightenment and public-sphere expansion",
      286,
      "network",
      "gold",
      false,
      [-5, 45],
      [
        [-0.1, 51.5],
        [2.35, 48.86],
        [-3.19, 55.95],
        [4.9, 52.37],
        [-75.17, 39.95],
        [18.1, 59.3],
      ],
      [
        [-3.19, 55.95, -0.1, 51.5],
        [-0.1, 51.5, 2.35, 48.86],
        [4.9, 52.37, -75.17, 39.95],
        [2.35, 48.86, -75.17, 39.95],
      ],
    ),
    event(
      "T1-050",
      "c. 1760–1914",
      "Industrial Revolution",
      176,
      "system",
      "ash",
      true,
      null,
      [
        [-2, 53],
        [7, 51],
        [-75, 40],
        [139.7, 35.7],
        [30.3, 59.9],
        [72.9, 19.1],
      ],
      [
        [-2, 53, 7, 51],
        [-2, 53, -75, 40],
        [7, 51, 30.3, 59.9],
        [-75, 40, 139.7, 35.7],
        [-2, 53, 72.9, 19.1],
      ],
    ),
    event(
      "T1-051",
      "1765–1826",
      "Atlantic Revolutions",
      231,
      "movement",
      "gold",
      false,
      [-45, 25],
      [
        [-71.1, 42.4],
        [-75.17, 39.95],
        [2.35, 48.86],
        [-72.3, 19.8],
        [-66.9, 10.5],
        [-58.4, -34.6],
        [-99.1, 19.4],
      ],
      [
        [-71.1, 42.4, -75.17, 39.95],
        [-75.17, 39.95, 2.35, 48.86],
        [2.35, 48.86, -72.3, 19.8],
        [-72.3, 19.8, -66.9, 10.5],
        [-66.9, 10.5, -58.4, -34.6],
        [-99.1, 19.4, -58.4, -34.6],
      ],
    ),
    event(
      "T1-052",
      "c. 1800–1920",
      "Nationalism, state consolidation, and mass politics",
      166,
      "system",
      "neutral",
      false,
      [20, 45],
      [
        [2.35, 48.86],
        [12.5, 41.9],
        [13.4, 52.5],
        [19.1, 47.5],
        [-58.4, -34.6],
        [139.7, 35.7],
      ],
      [
        [2.35, 48.86, 12.5, 41.9],
        [2.35, 48.86, 13.4, 52.5],
        [13.4, 52.5, 19.1, 47.5],
        [12.5, 41.9, -58.4, -34.6],
        [13.4, 52.5, 139.7, 35.7],
      ],
    ),
    event(
      "T1-053",
      "c. 1830–1914",
      "New imperialism and global colonial partition",
      141,
      "system",
      "ash",
      true,
      null,
      [
        [13.4, 52.5],
        [31.2, 30],
        [18.4, -34],
        [77.2, 28.6],
        [105.8, 21],
        [120.98, 14.6],
        [36.8, -1.3],
        [3.4, 6.5],
      ],
      [
        [13.4, 52.5, 31.2, 30],
        [13.4, 52.5, 18.4, -34],
        [-0.1, 51.5, 77.2, 28.6],
        [2.35, 48.86, 105.8, 21],
        [-3, 51, 120.98, 14.6],
        [13.4, 52.5, 36.8, -1.3],
      ],
    ),
    event(
      "T1-054",
      "1914–1918",
      "First World War",
      110,
      "crisis",
      "ash",
      true,
      [15, 38],
      [
        [5, 50],
        [26.3, 40.4],
        [44.4, 33.3],
        [39.3, -5.1],
        [-30, 45],
        [120.3, 36.1],
        [-171.8, -13.8],
      ],
      [
        [-2, 50, 7, 50],
        [26.3, 40.4, 28.98, 41.01],
        [35.2, 31.8, 44.4, 33.3],
        [-70, 43, -10, 49],
        [39.3, -5.1, 36.8, -1.3],
      ],
    ),
    event(
      "T1-055",
      "1917–1923 and after",
      "Russian Revolutions and formation of the Soviet Union",
      106,
      "crisis",
      "ash",
      false,
      [50, 53],
      [
        [30.33, 59.93],
        [37.62, 55.75],
        [30.5, 50.45],
        [49.1, 55.8],
        [131.9, 43.1],
        [69.2, 41.3],
      ],
      [
        [30.33, 59.93, 37.62, 55.75],
        [37.62, 55.75, 30.5, 50.45],
        [37.62, 55.75, 49.1, 55.8],
        [49.1, 55.8, 131.9, 43.1],
        [37.62, 55.75, 69.2, 41.3],
      ],
    ),
    event(
      "T1-056",
      "1918–1920",
      "Influenza pandemic",
      107,
      "crisis",
      "ash",
      true,
      null,
      [
        [-71.1, 42.4],
        [-4.5, 48.4],
        [-13.2, 8.5],
        [72.9, 19.1],
        [121.5, 31.2],
        [151.2, -33.9],
        [-43.2, -22.9],
      ],
      [
        [-71.1, 42.4, -4.5, 48.4],
        [-4.5, 48.4, -13.2, 8.5],
        [-4.5, 48.4, 72.9, 19.1],
        [72.9, 19.1, 121.5, 31.2],
        [121.5, 31.2, 151.2, -33.9],
        [-13.2, 8.5, -43.2, -22.9],
      ],
    ),
    event(
      "T1-057",
      "1929–late 1930s",
      "Great Depression",
      92,
      "crisis",
      "ash",
      true,
      null,
      [
        [-74.01, 40.71],
        [-0.1, 51.5],
        [13.4, 52.5],
        [-87.6, 41.9],
        [-58.4, -34.6],
        [139.7, 35.7],
        [151.2, -33.9],
      ],
      [
        [-74.01, 40.71, -0.1, 51.5],
        [-74.01, 40.71, 13.4, 52.5],
        [-74.01, 40.71, -58.4, -34.6],
        [-74.01, 40.71, 139.7, 35.7],
        [-0.1, 51.5, 151.2, -33.9],
      ],
    ),
    event(
      "T1-058",
      "1939–1945",
      "Second World War",
      84,
      "crisis",
      "ash",
      true,
      [20, 25],
      [
        [21.0122, 52.2297],
        [44.514, 48.708],
        [118.78, 32.06],
        [-177.38, 28.21],
        [-30, 45],
        [28.95, 30.83],
      ],
      [
        [4.377, 52.131, -0.2641, 51.4821],
        [6.312, 52.512, 4.4025, 51.2194],
      ],
      {
        kind: "war",
        accessibleTitle:
          "Second World War, Holocaust, and mass civilian violence",
        accessibleDescription:
          "Schematic damaged areas and two documented late-war V-2 paths are shown: Wassenaar to London and Hessum to Antwerp.",
        theaters: [
          [21.0122, 52.2297],
          [44.514, 48.708],
          [118.78, 32.06],
          [-177.38, 28.21],
          [-30, 45],
          [28.95, 30.83],
        ],
        damagedAreas: [
          [21.0122, 52.2297],
          [44.514, 48.708],
          [118.78, 32.06],
          [28.95, 30.83],
        ],
        // Approximate [start longitude, start latitude, end longitude, end latitude].
        // Sources: Wassenaar municipality and Bunkermuseum Antwerpen.
        missilePaths: [
          [4.377, 52.131, -0.2641, 51.4821],
          [6.312, 52.512, 4.4025, 51.2194],
        ],
      },
    ),
    event(
      "T1-059",
      "1945–1991",
      "Decolonization and end of formal European empires",
      66,
      "movement",
      "gold",
      true,
      null,
      [
        [77.2, 28.6],
        [106.8, -6.2],
        [-0.2, 5.6],
        [3.1, 36.8],
        [15.3, -4.3],
        [-76.8, 18],
        [178.4, -18.1],
      ],
      [
        [77.2, 28.6, 106.8, -6.2],
        [77.2, 28.6, -0.2, 5.6],
        [-0.2, 5.6, 3.1, 36.8],
        [3.1, 36.8, 15.3, -4.3],
        [15.3, -4.3, -76.8, 18],
        [-76.8, 18, 178.4, -18.1],
      ],
    ),
    event(
      "T1-060",
      "1945–1991",
      "Cold War and nuclear age",
      64,
      "system",
      "ash",
      true,
      null,
      [
        [-77, 38.9],
        [37.62, 55.75],
        [-82.4, 23.1],
        [13.4, 52.5],
        [105.8, 21],
        [69.2, 34.5],
        [127, 37.5],
        [17.9, -12.5],
      ],
      [
        [-77, 38.9, 37.62, 55.75],
        [-77, 38.9, -82.4, 23.1],
        [37.62, 55.75, 13.4, 52.5],
        [-77, 38.9, 105.8, 21],
        [37.62, 55.75, 69.2, 34.5],
        [37.62, 55.75, 17.9, -12.5],
      ],
    ),
    event(
      "T1-061",
      "c. 1940s–present",
      "Green Revolution and modern agricultural intensification",
      61,
      "system",
      "gold",
      true,
      null,
      [
        [-100, 19.4],
        [75, 31],
        [121.25, 14.17],
        [113, 34],
        [-47, -15],
        [37, -1],
      ],
      [
        [-100, 19.4, 75, 31],
        [-100, 19.4, 121.25, 14.17],
        [121.25, 14.17, 113, 34],
        [75, 31, -47, -15],
        [121.25, 14.17, 37, -1],
      ],
    ),
    event(
      "T1-062",
      "1948–present",
      "Universal human-rights and international-law architecture",
      78,
      "network",
      "cool",
      true,
      null,
      [
        [-74.01, 40.71],
        [6.14, 46.2],
        [4.3, 52.1],
        [38.75, 9.03],
        [100.5, 13.75],
        [-70.65, -33.45],
      ],
      [
        [-74.01, 40.71, 6.14, 46.2],
        [6.14, 46.2, 4.3, 52.1],
        [6.14, 46.2, 38.75, 9.03],
        [6.14, 46.2, 100.5, 13.75],
        [-74.01, 40.71, -70.65, -33.45],
      ],
    ),
    event(
      "T1-063",
      "c. 1950s–present",
      "Great Acceleration and anthropogenic climate change",
      76,
      "planetary",
      "ash",
      true,
      null,
      [
        [-155.6, 19.5],
        [0, 80],
        [-60, -3],
        [86.9, 28],
        [179, -8],
        [147, -18],
      ],
    ),
    event(
      "T1-064",
      "1957–present",
      "Space Age",
      69,
      "network",
      "cool",
      true,
      null,
      [
        [63.34, 45.92],
        [-80.6, 28.39],
        [-52.8, 5.2],
        [100.3, 40.9],
        [80.2, 13.7],
        [130.96, 30.4],
      ],
      [
        [63.34, 45.92, -80.6, 28.39],
        [-80.6, 28.39, -52.8, 5.2],
        [100.3, 40.9, 130.96, 30.4],
        [80.2, 13.7, 100.3, 40.9],
      ],
    ),
    event(
      "T1-065",
      "c. 1940s–present",
      "Digital computing and information revolution",
      80,
      "network",
      "cool",
      true,
      null,
      [
        [-1.7, 52],
        [-75.2, 40],
        [-122.1, 37.4],
        [139.7, 35.7],
        [121, 24.8],
        [127, 37.5],
        [114, 22.5],
        [77.6, 13],
      ],
      [
        [-1.7, 52, -75.2, 40],
        [-75.2, 40, -122.1, 37.4],
        [-122.1, 37.4, 139.7, 35.7],
        [139.7, 35.7, 121, 24.8],
        [121, 24.8, 127, 37.5],
        [114, 22.5, 77.6, 13],
      ],
    ),
    event(
      "T1-066",
      "1969–present",
      "Internet and World Wide Web",
      57,
      "network",
      "cool",
      true,
      null,
      [
        [-118.45, 34.07],
        [-122.18, 37.43],
        [-119.84, 34.41],
        [-111.84, 40.76],
        [6.05, 46.23],
        [-5.54, 50.12],
        [-74.01, 40.71],
        [139.7, 35.7],
      ],
      [
        [-118.45, 34.07, -122.18, 37.43],
        [-118.45, 34.07, -119.84, 34.41],
        [-118.45, 34.07, -111.84, 40.76],
        [-74.01, 40.71, -5.54, 50.12],
        [-5.54, 50.12, 6.05, 46.23],
        [-74.01, 40.71, 139.7, 35.7],
      ],
    ),
    event(
      "T1-067",
      "1989–1991",
      "Collapse of communist governments in Eastern Europe and dissolution of the USSR",
      36,
      "movement",
      "neutral",
      false,
      [30, 52],
      [
        [18.65, 54.35],
        [13.4, 52.5],
        [14.4, 50.1],
        [26.1, 44.4],
        [37.62, 55.75],
        [30.5, 50.45],
        [76.9, 43.2],
      ],
      [
        [18.65, 54.35, 13.4, 52.5],
        [13.4, 52.5, 14.4, 50.1],
        [14.4, 50.1, 26.1, 44.4],
        [37.62, 55.75, 30.5, 50.45],
        [37.62, 55.75, 76.9, 43.2],
      ],
    ),
    event(
      "T1-068",
      "1981–present",
      "HIV/AIDS pandemic and global response",
      45,
      "crisis",
      "ash",
      true,
      null,
      [
        [18.3, 0],
        [-74.01, 40.71],
        [-122.4, 37.8],
        [31, -29.9],
        [6.14, 46.2],
        [100.5, 13.75],
        [-46.6, -23.6],
      ],
      [
        [18.3, 0, -74.01, 40.71],
        [18.3, 0, 31, -29.9],
        [-74.01, 40.71, -122.4, 37.8],
        [6.14, 46.2, 100.5, 13.75],
        [6.14, 46.2, -46.6, -23.6],
      ],
    ),
    event(
      "T1-069",
      "late 20th century–present",
      "Deep globalization of production, finance, migration, and culture",
      31,
      "network",
      "cool",
      true,
      null,
      [
        [121.5, 31.2],
        [103.8, 1.3],
        [4.5, 51.9],
        [-118.2, 33.7],
        [55.3, 25.2],
        [114, 22.5],
        [-74.01, 40.71],
        [3.4, 6.5],
      ],
      [
        [121.5, 31.2, -118.2, 33.7],
        [103.8, 1.3, 4.5, 51.9],
        [114, 22.5, 55.3, 25.2],
        [4.5, 51.9, -74.01, 40.71],
        [-118.2, 33.7, 3.4, 6.5],
        [55.3, 25.2, 121.5, 31.2],
      ],
    ),
    event(
      "T1-070",
      "2019–2023 emergency phase; continuing disease",
      "COVID-19 pandemic",
      5,
      "crisis",
      "ash",
      true,
      null,
      [
        [114.31, 30.59],
        [9.19, 45.46],
        [-74.01, 40.71],
        [-46.6, -23.6],
        [77.2, 28.6],
        [28, -26.2],
        [-0.1, 51.5],
        [139.7, 35.7],
      ],
    ),
  ];

  const deepFreeze = (value) => {
    if (value && typeof value === "object" && !Object.isFrozen(value)) {
      Object.values(value).forEach(deepFreeze);
      Object.freeze(value);
    }
    return value;
  };

  const stripMarkdown = (value) =>
    String(value || "")
      .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
      .replace(/`([^`]+)`/g, "$1")
      .replace(/[*_]/g, "")
      .replace(/\s+/g, " ")
      .trim();

  const parseHistoricalRows = (markdown) => {
    if (typeof markdown !== "string") return [];

    const rows = [];
    const ids = new Set();
    for (const line of markdown.split(/\r?\n/)) {
      if (!/^\|\s*T[123]-\d{3}\s*\|/.test(line)) continue;
      const cells = line
        .split("|")
        .slice(1, -1)
        .map((cell) => cell.trim());
      if (cells.length !== 5) {
        throw new Error("Historical event row has an invalid column count.");
      }

      const [id, timeLabel, detail, where, animation] = cells;
      const titleMatch = detail.match(/^\*\*(.+?)\*\*\s*(.*)$/);
      if (!titleMatch || ids.has(id)) {
        throw new Error(`Historical event ${id} is malformed or duplicated.`);
      }
      ids.add(id);
      rows.push({
        id,
        timeLabel,
        title: stripMarkdown(titleMatch[1]).replace(/\.([”’"]?)$/, "$1"),
        summary: stripMarkdown(titleMatch[2]),
        where,
        animation: stripMarkdown(animation),
      });
    }
    return rows;
  };

  const makeParsedSpan = (startYearsAgo, endYearsAgo, openEnded = false) => {
    const start = Math.max(startYearsAgo, endYearsAgo, 0);
    const end = openEnded ? 0 : Math.max(Math.min(startYearsAgo, endYearsAgo), 0);
    const spotlightYearsAgo = start === end
      ? start
      : end + (start - end) * (openEnded ? 0.8 : 0.5);
    return { startYearsAgo: start, endYearsAgo: end, spotlightYearsAgo };
  };

  const parseHistoricalSpan = (timeLabel) => {
    const normalized = String(timeLabel)
      .replace(/(\d),(?=\d)/g, "$1")
      .replace(/[−—]/g, "–");
    const openEnded = /\bpresent\b|\bonward\b|\band after\b|consequences continuing|following wars/i.test(
      normalized,
    );

    const yearsAgoMatch = normalized.match(
      /(\d+(?:\.\d+)?)\s*(?:–\s*(\d+(?:\.\d+)?))?\s+years?\s+ago/i,
    );
    if (yearsAgoMatch) {
      const first = Number(yearsAgoMatch[1]);
      const second = Number(yearsAgoMatch[2] || yearsAgoMatch[1]);
      return makeParsedSpan(first, second, openEnded);
    }

    const centuryMatch = normalized.match(
      /\b(early|late)?\s*(\d+)(?:st|nd|rd|th)(?:\s*–\s*(?:(early|late)\s*)?(\d+)(?:st|nd|rd|th))?\s+centur(?:y|ies)\s+(BCE|CE)\b/i,
    );
    if (centuryMatch) {
      const firstCentury = Number(centuryMatch[2]);
      const secondCentury = Number(centuryMatch[4] || centuryMatch[2]);
      const era = centuryMatch[5].toUpperCase();
      let firstYear;
      let lastYear;
      if (era === "BCE") {
        firstYear = firstCentury * 100;
        lastYear = (secondCentury - 1) * 100 + 1;
      } else {
        firstYear = (firstCentury - 1) * 100 + 1;
        lastYear = secondCentury * 100;
        if (!centuryMatch[4] && centuryMatch[1]?.toLowerCase() === "early") {
          lastYear = firstYear + 32;
        } else if (
          !centuryMatch[4] &&
          centuryMatch[1]?.toLowerCase() === "late"
        ) {
          firstYear += 66;
        }
      }
      return makeParsedSpan(
        era === "BCE" ? bce(firstYear) : ce(firstYear),
        era === "BCE" ? bce(lastYear) : ce(lastYear),
        openEnded,
      );
    }

    const markers = [...normalized.matchAll(/\b(BCE|CE)\b/gi)].map(
      (match) => ({ era: match[1].toUpperCase(), index: match.index }),
    );
    let tokens = [...normalized.matchAll(/\b(\d{3,5})(s?)\b/g)];
    if (!tokens.length) {
      tokens = [...normalized.matchAll(/\b(\d{1,2})\s*(?=BCE|CE\b)/gi)];
    }
    if (!tokens.length) {
      throw new Error(`Cannot parse historical date: ${timeLabel}`);
    }

    const onlyEra = markers.length && markers.every(
      (marker) => marker.era === markers[0].era,
    )
      ? markers[0].era
      : null;
    const boundaries = [];
    for (const token of tokens) {
      const year = Number(token[1]);
      const decade = token[2]?.toLowerCase() === "s";
      const era = onlyEra || markers.find(
        (marker) => marker.index >= token.index + token[0].length,
      )?.era || markers.at(-1)?.era || "CE";
      const finalYear = decade ? year + 9 : year;
      if (era === "BCE") {
        boundaries.push(bce(finalYear), bce(year));
      } else {
        boundaries.push(ce(year), Math.max(0, ce(finalYear)));
      }
    }

    if (/following decades/i.test(normalized)) {
      const latestYear = Math.max(...tokens.map((token) => Number(token[1])));
      boundaries.push(Math.max(0, ce(latestYear + 30)));
    } else if (/following campaign/i.test(normalized)) {
      const latestYear = Math.max(...tokens.map((token) => Number(token[1])));
      boundaries.push(Math.max(0, ce(latestYear + 1)));
    }

    return makeParsedSpan(
      Math.max(...boundaries),
      Math.min(...boundaries),
      openEnded,
    );
  };

  const LOCATION_HINTS = [
    [/israel|palestine|gaza|jerusalem|levant/, [35, 31]],
    [/sahara|sahel/, [10, 20]],
    [/cameroon|nigeria|congo basin/, [18, 2]],
    [/south africa/, [25, -29]],
    [/africa/, [20, 5]],
    [/punjab|ganges|south asia|india|pataliputra|ujjain/, [78, 24]],
    [/vietnam|laos|cambodia|southeast asia/, [105, 15]],
    [/korea/, [127, 37]],
    [/japan|tokyo/, [139, 36]],
    [/china|beijing|manchuria|hangzhou|luoyang|chang.an/, [108, 35]],
    [/east asia/, [115, 35]],
    [/syria|anatolia|türkiye/, [38, 36]],
    [/mesopotamia|baghdad|iraq/, [44, 33]],
    [/iran/, [53, 32]],
    [/arabia|mecca/, [45, 24]],
    [/eastern mediterranean|aegean|greece|constantinople/, [25, 38]],
    [/suez|egypt|nile/, [31, 29]],
    [/scandinavia/, [16, 62]],
    [/britain|united kingdom|england|london|cambridge/, [-2, 53]],
    [/ireland/, [-8, 53]],
    [/france|paris/, [2, 47]],
    [/germany|berlin|holy roman/, [11, 51]],
    [/western europe|europe/, [10, 50]],
    [/ukraine|crimea|donbas/, [31, 49]],
    [/balkans|slovenia|croatia|bosnia|serbia|kosovo/, [20, 44]],
    [/moscow|russia|siberia/, [70, 55]],
    [/united states|\bus\b|north america/, [-98, 39]],
    [/mexico|tenochtitlan|tlaxcala/, [-102, 23]],
    [/south america|latin america/, [-61, -15]],
    [/atlantic/, [-30, 20]],
    [/australia/, [134, -25]],
    [/taiwan|oceania|pacific/, [145, 5]],
    [/mali|niani/, [-4, 16]],
  ];

  const coordinatesForRow = (where) => {
    if (/lunar coordinates/i.test(where)) return [];
    return [...where.matchAll(/`\s*(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)\s*`/g)]
      .map((match) => [Number(match[2]), Number(match[1])])
      .filter(([longitude, latitude]) => (
        Math.abs(longitude) <= 180 && Math.abs(latitude) <= 90
      ))
      .slice(0, 8);
  };

  const inferGlobalScope = (where) => {
    if (/\bglobal\b|worldwide|all inhabited continents/i.test(where)) {
      return true;
    }
    const worldRegions = [
      /africa/i,
      /asia/i,
      /europe/i,
      /america/i,
      /australia|oceania|pacific islands/i,
    ];
    return worldRegions.filter((region) => region.test(where)).length >= 3;
  };

  const inferMode = ({ title }) => {
    const text = title.toLowerCase();
    if (/\bwars?\b|battle|massacre|genocide|famine|earthquake|tsunami|eruption|explosion|disaster|collapse|attack|pogrom|crackdown|blockade|bombing|assassination|plague|pandemic|cholera|extinction|forced-labor regime/.test(text)) {
      return "crisis";
    }
    if (/sea-level|climate event|aridification|green sahara|atmospheric|global warming/.test(text)) {
      return "planetary";
    }
    if (/discovery|development|refinement|experiment|improvements|first controlled/.test(text)) {
      return "emergence";
    }
    if (/trade|exchange|network|commercial|communication|scholar|knowledge|paper|publication|scientific|physics|genome|telephone|agreement|declaration|conference|integration|buddhism|library|principia|telescopic|galleon|canal|voyage|satellite|sputnik|apollo|moon landing/.test(text)) {
      return "network";
    }
    if (/migration|dispersal|expansion|conquest|campaign|colonization|march|partition|independence|liberation|uprising|revolution|gold rush|ocean settlement/.test(text)) {
      return "movement";
    }
    return "system";
  };

  const inferSensitivity = ({ title, summary }) => {
    const text = `${title} ${summary}`.toLowerCase();
    const sensitivity = [];
    if (/forced migration|deport|refugee|displacement|expulsion|ethnic cleansing/.test(text)) {
      sensitivity.push("forced_displacement");
    }
    if (/enslav|\bslavery\b|\bslave trade\b/.test(text)) {
      sensitivity.push("enslavement");
    }
    if (/colonial|colonization|colonisation/.test(text)) {
      sensitivity.push("colonialism");
    }
    if (/plague|pandemic|epidemic|cholera|smallpox|disease/.test(text)) {
      sensitivity.push("disease");
    }
    if (/\bwar\b|\bwars\b|battle|massacre|genocide|bombing|attack|atrocit|mass killing|pogrom|crackdown|political violence/.test(text)) {
      sensitivity.push("mass_violence");
    }
    return sensitivity;
  };

  const parsedEvent = (row) => {
    const eventSpan = parseHistoricalSpan(row.timeLabel);
    const global = inferGlobalScope(row.where);
    const coordinates = coordinatesForRow(row.where);
    const inferredFocus = LOCATION_HINTS.find(([pattern]) =>
      pattern.test(row.where.toLowerCase()),
    )?.[1] || null;
    const focus = coordinates[0] || (global ? null : inferredFocus);
    const sites = coordinates.length
      ? coordinates
      : focus
        ? [focus]
        : [];
    const mode = inferMode(row);
    const connectSites = sites.length > 1 && (
      /→|↔/.test(row.where) || mode === "network" || mode === "movement"
    );
    const routes = connectSites
      ? sites.slice(1, 7).map((site, index) => [
        ...sites[index],
        ...site,
      ])
      : [];
    return {
      id: row.id,
      tier: Number(row.id[1]),
      title: row.title,
      timeLabel: row.timeLabel,
      accessibleDescription: row.summary,
      ...eventSpan,
      mode,
      tone: mode === "crisis"
        ? "ash"
        : mode === "planetary" || mode === "network"
          ? "cool"
          : mode === "movement"
            ? "neutral"
            : "gold",
      global,
      focus,
      sites,
      routes,
      flow: mode === "movement" && /spread|expand|radiate|fan out|outward/i.test(
        row.animation,
      )
        ? "diverge"
        : undefined,
      sensitivity: inferSensitivity(row),
      kind: "generic",
    };
  };

  const tierOneById = new Map(records.map((record) => [record.id, record]));

  window.parseHistoricalEvents = (markdown) => {
    const rows = parseHistoricalRows(markdown);
    const rowIds = new Set(rows.map((row) => row.id));
    if (records.some((record) => !rowIds.has(record.id))) {
      throw new Error("The historical source is missing curated Tier 1 events.");
    }
    return deepFreeze(rows.map((row) =>
      tierOneById.get(row.id) || parsedEvent(row),
    ));
  };

  window.parseHistoricalEventSummaries = (markdown) => {
    if (typeof markdown !== "string") return Object.freeze({});

    const summaries = {};
    for (const row of parseHistoricalRows(markdown)) {
      summaries[row.id] = row.summary;
    }
    return Object.freeze(summaries);
  };

  window.WORLD_TIER1_EVENTS = deepFreeze(records);
  window.WORLD_HISTORY_EVENTS = window.WORLD_TIER1_EVENTS;
})();
