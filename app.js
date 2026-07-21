(() => {
  "use strict";

  const canvas = document.querySelector("#world-canvas");
  const renderer =
    typeof window.createWorldRenderer === "function"
      ? window.createWorldRenderer(canvas)
      : null;
  const context = renderer ? null : canvas.getContext("2d", { alpha: false });
  const playButton = document.querySelector("#play-button");
  const scrubber = document.querySelector("#time-scrubber");
  const speedScrubber = document.querySelector("#speed-scrubber");
  const speedValue = document.querySelector("#speed-value");
  const timeValue = document.querySelector("#time-value");
  const eraValue = document.querySelector("#era-value");
  const activeEvent = document.querySelector("#active-event");
  const activeEventTitle = document.querySelector("#active-event-title");
  const activeEventMeta = document.querySelector("#active-event-meta");
  const status = document.querySelector("#history-status");
  const eventSearch = document.querySelector("#event-search");
  const eventSearchInput = document.querySelector("#event-search-input");
  const eventSearchResults = document.querySelector("#event-search-results");
  const eventSearchClear = document.querySelector("#event-search-clear");
  const eventPanel = document.querySelector("#event-panel");
  const eventPanelClose = document.querySelector("#event-panel-close");
  const eventPanelTime = document.querySelector("#event-panel-time");
  const eventPanelTitle = document.querySelector("#event-panel-title");
  const eventPanelSummary = document.querySelector("#event-panel-summary");
  const eventPanelScope = document.querySelector("#event-panel-scope");
  const eventPanelType = document.querySelector("#event-panel-type");
  const eventPanelMap = document.querySelector("#event-panel-map");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  const TAU = Math.PI * 2;
  const DEG = Math.PI / 180;
  const STAR_DRIFT_SPEED = 3;
  const MIN_ZOOM = 0.72;
  const MAX_ZOOM = 2.4;
  const KEYBOARD_ZOOM_STEP = 1.18;
  const PRESENT_YEAR = 2026;
  const HISTORY_DURATION_SECONDS = 1200;
  const POINT_EVENT_VISIBILITY_SECONDS = 1.4;
  const EVENT_FADE_SECONDS = 0.45;
  const SCRUBBER_SCALE = Number(scrubber.max) || 10_000;
  const SPEED_SCRUBBER_SCALE = Number(speedScrubber.max) || 1_000;
  const integerFormatter = new Intl.NumberFormat("en-US");
  const eventModeDescriptions = Object.freeze({
    planetary: "Shown as globe-wide 3D shells changing.",
    emergence: "Shown as volumetric branches growing from documented sites.",
    network: "Shown as separate places connecting from both ends along raised links.",
    movement: "Shown as open route fronts moving along raised paths.",
    crisis: "Shown as a dim veil and segmented broken rings contracting.",
    system: "Shown as pylons and cross-braces assembling.",
  });
  const eventModeLabels = Object.freeze({
    planetary: "Planetary change",
    emergence: "Emergence",
    network: "Exchange network",
    movement: "Movement and expansion",
    crisis: "Crisis and disruption",
    system: "System and institution",
  });
  const eventSummaryFallbacks = Object.freeze({
    planetary: "A long-term change to Earth systems whose effects are shown across the globe.",
    emergence: "A development that appeared in several places or spread from documented evidence sites.",
    network: "A connected historical system that linked people, places, goods, or ideas.",
    movement: "A historical expansion or movement shown along documented or schematic routes.",
    crisis: "A major disruption that changed societies, environments, or both.",
    system: "A historical system or institution that formed, expanded, or changed over time.",
  });
  const eventSceneDescriptions = Object.freeze({
    planetary_fragments: "Rocky fragments gather around the young Earth.",
    tectonic_assembly: "Crustal pieces gather or separate across the globe.",
    ocean_spread: "A low ocean surface spreads across the globe.",
    ice_advance: "Ice sheets advance across the globe.",
    climate_shift: "A globe-wide atmospheric layer changes.",
    cell_colony: "Small cell colonies emerge and divide.",
    biosphere_growth: "Plant-like forms rise from the surface.",
    population_emergence: "Small human cohorts emerge at schematic anchors.",
    material_culture: "Tool-like forms assemble at schematic anchors.",
    exchange_network: "Goods meet along documented exchange routes.",
    knowledge_diffusion: "Page-like forms move through documented networks.",
    maritime_exchange: "Vessels travel along documented sea routes.",
    orbital_system: "Satellites assemble and orbit above Earth.",
    population_flow: "Human cohorts move along schematic routes.",
    settlement_growth: "Settlements assemble and rise.",
    agricultural_spread: "Cultivated fields spread near settlements.",
    industrial_rise: "Factory forms assemble near documented sites.",
    institutional_assembly: "Civic structures assemble into a system.",
    system_contraction: "Distributed structures contract and dim.",
    epidemic_response: "Communities dim while response hubs remain visible.",
    settlement_damage: "Settlements become interrupted and damaged.",
  });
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
  const MIN_PRESENT_YEARS_PER_SECOND = 0.5;
  const MAX_PLAYBACK_MULTIPLIER = 100;
  const presentSegmentStart = milestones.at(-2);
  const presentSegmentEnd = milestones.at(-1);
  const PRESENT_YEARS_PER_SECOND_AT_1X =
    (presentSegmentStart.years - presentSegmentEnd.years) /
    (
      (presentSegmentEnd.p - presentSegmentStart.p) *
      HISTORY_DURATION_SECONDS
    );
  const MIN_PLAYBACK_MULTIPLIER =
    MIN_PRESENT_YEARS_PER_SECOND / PRESENT_YEARS_PER_SECOND_AT_1X;

  let historicalEvents = Object.freeze([]);
  let activeChoreographyEventId = null;
  let activeChoreography = null;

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

  const eventToneStyles = Object.freeze({
    cool: Object.freeze({
      core: "oklch(0.94 0.05 225)",
      halo: "oklch(0.78 0.085 225)",
      route: "oklch(0.84 0.07 225)",
    }),
    gold: Object.freeze({
      core: "oklch(0.95 0.07 84)",
      halo: "oklch(0.84 0.105 82)",
      route: "oklch(0.88 0.08 82)",
    }),
    ash: Object.freeze({
      core: "oklch(0.88 0.03 42)",
      halo: "oklch(0.72 0.05 42)",
      route: "oklch(0.78 0.045 42)",
    }),
    neutral: Object.freeze({
      core: "oklch(0.96 0.01 230)",
      halo: "oklch(0.78 0.022 230)",
      route: "oklch(0.84 0.018 230)",
    }),
  });

  const state = {
    width: 0,
    height: 0,
    ratio: 1,
    progress: 0,
    targetProgress: 0,
    playing: !reduceMotion.matches,
    direction: 1,
    speed: 1,
    longitude: -0.35,
    latitude: -0.16,
    starOffset: 0,
    zoom: 1,
    targetZoom: 1,
    dragging: false,
    pinching: false,
    scrubbing: false,
    lastPointerX: 0,
    lastPointerY: 0,
    lastTime: performance.now(),
    lastAnnouncement: -1,
    selectedEventId: null,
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
  const activePointers = new Map();
  let pinchStartDistance = 0;
  let pinchStartZoom = 1;

  function clamp(value, minimum, maximum) {
    return Math.min(maximum, Math.max(minimum, value));
  }

  function setZoom(nextZoom, announce = false) {
    state.targetZoom = clamp(nextZoom, MIN_ZOOM, MAX_ZOOM);
    state.zoom = state.targetZoom;
    if (announce) {
      status.textContent =
        `Globe zoom: ${Math.round(state.targetZoom * 100)}%.`;
    }
  }

  function distanceBetweenPointers() {
    const pointers = Array.from(activePointers.values());
    if (pointers.length < 2) return 0;
    return Math.hypot(
      pointers[1].x - pointers[0].x,
      pointers[1].y - pointers[0].y,
    );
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

  function progressForYearsAgo(years) {
    const boundedYears = clamp(
      Number(years) || 0,
      0,
      milestones[0].years,
    );

    for (let index = 0; index < milestones.length - 1; index += 1) {
      const start = milestones[index];
      const end = milestones[index + 1];
      if (boundedYears <= start.years && boundedYears >= end.years) {
        const span = start.years - end.years;
        const local = span > 0
          ? (start.years - boundedYears) / span
          : 0;
        return start.p + (end.p - start.p) * local;
      }
    }

    return boundedYears <= 0 ? 1 : 0;
  }

  function prepareHistoricalEvents(records) {
    return Object.freeze(
      records
        .map((record) => {
          const progress = progressForYearsAgo(
            record.spotlightYearsAgo,
          );
          const startProgress = progressForYearsAgo(
            record.startYearsAgo,
          );
          const endProgress = progressForYearsAgo(
            record.endYearsAgo,
          );
          const pointEvent =
            Math.abs(endProgress - startProgress) < Number.EPSILON;
          const pointHalfWindow =
            POINT_EVENT_VISIBILITY_SECONDS /
            HISTORY_DURATION_SECONDS /
            2;
          let activeStart = startProgress;
          let activeEnd = endProgress;
          if (pointEvent) {
            activeStart = progress - pointHalfWindow;
            activeEnd = progress + pointHalfWindow;
            if (activeStart < 0) {
              activeEnd -= activeStart;
              activeStart = 0;
            } else if (activeEnd > 1) {
              activeStart -= activeEnd - 1;
              activeEnd = 1;
            }
          }

          return Object.freeze({
            ...record,
            kind: record.kind || "generic",
            progress,
            startProgress,
            endProgress,
            activeStart,
            activeEnd,
            pointEvent,
            fadeWindow:
              EVENT_FADE_SECONDS / HISTORY_DURATION_SECONDS,
          });
        })
        .sort(
          (first, second) =>
            first.progress - second.progress ||
            first.id.localeCompare(second.id),
        ),
    );
  }

  function getEventTiming(event, progress) {
    const duration = Math.max(
      event.activeEnd - event.activeStart,
      Number.EPSILON,
    );
    const phase = clamp(
      (progress - event.activeStart) / duration,
      0,
      1,
    );
    let presence = 0;

    if (
      progress >= event.activeStart &&
      progress <= event.activeEnd
    ) {
      presence = 1;
    } else if (
      progress >= event.activeStart - event.fadeWindow &&
      progress < event.activeStart
    ) {
      presence = smootherstep(
        event.activeStart - event.fadeWindow,
        event.activeStart,
        progress,
      );
    } else if (
      progress > event.activeEnd &&
      progress <= event.activeEnd + event.fadeWindow
    ) {
      presence =
        1 -
        smootherstep(
          event.activeEnd,
          event.activeEnd + event.fadeWindow,
          progress,
        );
    }

    return { presence, phase };
  }

  function getActiveHistoricalEvents(progress) {
    return historicalEvents
      .map((event) => ({
        event,
        timing: getEventTiming(event, progress),
      }))
      .filter(({ timing }) => timing.presence > 0.001)
      .sort((first, second) => {
        const selectedOrder =
          Number(second.event.id === state.selectedEventId) -
          Number(first.event.id === state.selectedEventId);
        const firstDistance = Math.abs(
          progress - first.event.progress,
        );
        const secondDistance = Math.abs(
          progress - second.event.progress,
        );
        return (
          selectedOrder ||
          firstDistance - secondDistance ||
          (
            first.event.activeEnd - first.event.activeStart
          ) -
          (
            second.event.activeEnd - second.event.activeStart
          ) ||
          first.event.id.localeCompare(second.event.id)
        );
      });
  }

  historicalEvents = prepareHistoricalEvents(
    window.WORLD_HISTORY_EVENTS || window.WORLD_TIER1_EVENTS || [],
  );
  eventSearchInput.placeholder =
    `Search ${historicalEvents.length} historical events`;

  let searchMatches = [];
  let highlightedSearchIndex = -1;
  let eventPanelAnimation = null;

  function normalizeEventSearch(value) {
    return String(value || "")
      .normalize("NFKD")
      .replace(/\p{Diacritic}/gu, "")
      .toLocaleLowerCase("en")
      .replace(/[^\p{Letter}\p{Number}]+/gu, " ")
      .trim();
  }

  function eventSearchScore(event, query) {
    const titles = [event.accessibleTitle, event.title]
      .filter(Boolean)
      .map(normalizeEventSearch);
    const time = normalizeEventSearch(event.timeLabel);
    const id = normalizeEventSearch(event.id);
    if (titles.includes(query) || id === query) return 0;
    if (titles.some((title) => title.startsWith(query))) return 1;
    if (titles.some((title) => title.includes(query))) return 2;
    if (time.includes(query) || id.includes(query)) return 3;
    return Number.POSITIVE_INFINITY;
  }

  function closeSearchResults() {
    searchMatches = [];
    highlightedSearchIndex = -1;
    eventSearchResults.hidden = true;
    eventSearchResults.replaceChildren();
    eventSearchInput.setAttribute("aria-expanded", "false");
    eventSearchInput.removeAttribute("aria-activedescendant");
  }

  function setHighlightedSearchIndex(index) {
    if (!searchMatches.length) return;
    highlightedSearchIndex =
      (index + searchMatches.length) % searchMatches.length;
    const options = eventSearchResults.children;
    for (let optionIndex = 0; optionIndex < options.length; optionIndex += 1) {
      const selected = optionIndex === highlightedSearchIndex;
      options[optionIndex].setAttribute("aria-selected", String(selected));
      if (selected) {
        eventSearchInput.setAttribute(
          "aria-activedescendant",
          options[optionIndex].id,
        );
        options[optionIndex].scrollIntoView?.({ block: "nearest" });
      }
    }
  }

  function renderEventSearchResults() {
    const query = normalizeEventSearch(eventSearchInput.value);
    eventSearchClear.hidden = !query;
    eventSearchResults.replaceChildren();
    highlightedSearchIndex = -1;

    if (!query) {
      closeSearchResults();
      return;
    }

    searchMatches = historicalEvents
      .map((event) => ({ event, score: eventSearchScore(event, query) }))
      .filter(({ score }) => Number.isFinite(score))
      .sort(
        (first, second) =>
          first.score - second.score ||
          first.event.progress - second.event.progress,
      )
      .slice(0, 7)
      .map(({ event }) => event);

    if (!searchMatches.length) {
      const empty = document.createElement("li");
      empty.className = "event-search-empty";
      empty.textContent = "No matching event in the current catalog.";
      eventSearchResults.append(empty);
      eventSearchResults.hidden = false;
      eventSearchInput.setAttribute("aria-expanded", "true");
      return;
    }

    searchMatches.forEach((event, index) => {
      const option = document.createElement("li");
      option.className = "event-search-option";
      option.id = `event-search-option-${event.id}`;
      option.setAttribute("role", "option");
      option.setAttribute("aria-selected", "false");

      const title = document.createElement("span");
      title.className = "event-search-option-title";
      title.textContent = event.accessibleTitle || event.title;
      const time = document.createElement("span");
      time.className = "event-search-option-time";
      time.textContent = `${event.id} · ${event.timeLabel}`;
      option.append(title, time);
      option.addEventListener("pointerdown", (pointerEvent) => {
        pointerEvent.preventDefault();
      });
      option.addEventListener("click", () => selectHistoricalEvent(event));
      eventSearchResults.append(option);
    });

    eventSearchResults.hidden = false;
    eventSearchInput.setAttribute("aria-expanded", "true");
  }

  function getEventMapDescription(event) {
    const descriptions = [];
    if (event.global) descriptions.push("Global view");
    if (event.sites?.length) {
      descriptions.push(
        `${event.sites.length} mapped ${event.sites.length === 1 ? "anchor" : "anchors"}`,
      );
    }
    if (event.routes?.length) {
      descriptions.push(
        `${event.routes.length} ${event.routes.length === 1 ? "route" : "routes"}`,
      );
    }
    return descriptions.length
      ? descriptions.join(" · ")
      : "Earth-system overview";
  }

  function showEventPanel(event) {
    const title = event.accessibleTitle || event.title;
    eventPanelTime.textContent = `Selected event · ${event.id} · ${event.timeLabel}`;
    eventPanelTitle.textContent = title;
    eventPanelSummary.textContent =
      window.WORLD_EVENT_SUMMARIES?.[event.id] ||
      event.accessibleDescription ||
      eventSummaryFallbacks[event.mode] ||
      "A major turning point in the model's historical timeline.";
    eventPanelScope.textContent = event.global
      ? "Planetary or global"
      : "Regional or connected regions";
    eventPanelType.textContent = eventModeLabels[event.mode] || "Historical event";
    eventPanelMap.textContent = getEventMapDescription(event);
    eventPanel.hidden = false;
    eventPanelAnimation?.cancel();
    if (!reduceMotion.matches && typeof eventPanel.animate === "function") {
      eventPanelAnimation = eventPanel.animate(
        [
          { opacity: 0, transform: "translateX(0.75rem)" },
          { opacity: 1, transform: "translateX(0)" },
        ],
        {
          duration: 220,
          easing: "cubic-bezier(0.16, 1, 0.3, 1)",
        },
      );
    }
    eventPanel.focus({ preventScroll: true });
  }

  function closeEventPanel({ restoreFocus = false } = {}) {
    state.selectedEventId = null;
    activeEvent.hidden = true;
    eventPanelAnimation?.cancel();
    eventPanelAnimation =
      !reduceMotion.matches && typeof eventPanel.animate === "function"
        ? eventPanel.animate(
          [
            { opacity: 1, transform: "translateX(0)" },
            { opacity: 0, transform: "translateX(0.5rem)" },
          ],
          {
            duration: 150,
            easing: "cubic-bezier(0.55, 0.085, 0.68, 0.53)",
          },
        )
        : null;
    if (eventPanelAnimation) {
      const closingAnimation = eventPanelAnimation;
      closingAnimation.onfinish = () => {
        if (eventPanelAnimation !== closingAnimation) return;
        eventPanelAnimation = null;
        if (!state.selectedEventId) eventPanel.hidden = true;
      };
    } else {
      eventPanel.hidden = true;
    }
    if (restoreFocus) eventSearchInput.focus({ preventScroll: true });
  }

  function selectHistoricalEvent(event) {
    if (!event) return;
    state.playing = false;
    state.scrubbing = false;
    state.direction = 1;
    state.progress = event.progress;
    state.targetProgress = event.progress;
    state.lastAnnouncement = -1;
    state.selectedEventId = event.id;
    eventSearchInput.value = event.accessibleTitle || event.title;
    eventSearchClear.hidden = false;
    closeSearchResults();
    syncPlaybackButton();
    setRangeVisual(state.progress);
    updateReadout(true);
    window.primeEventChoreography?.(event);
    showEventPanel(event);
    status.textContent =
      `${event.accessibleTitle || event.title}. Timeline moved to the event spotlight: ${event.timeLabel}.`;
  }

  window.addEventListener(
    "world:choreography-ready",
    (message) => {
      const eventId = message?.detail?.eventId;
      if (!eventId || eventId !== activeChoreographyEventId) {
        return;
      }
      const event = historicalEvents.find(
        (candidate) => candidate.id === eventId,
      );
      if (!event) return;
      const { presence } = getEventTiming(event, state.progress);
      if (
        state.scrubbing ||
        !state.playing ||
        presence < 0.2
      ) {
        activeChoreography =
          window.getEventChoreography?.(event) ||
          activeChoreography;
      }
    },
  );

  function createHistoricalEventFrame(
    selectedEvent,
    timing,
    progress,
    detailed = false,
  ) {
    const selectedPresence = timing.presence;
    const selectedRelative = timing.phase * 2 - 1;

    if (selectedEvent.kind === "impact") {
      const motion = !reduceMotion.matches;
      const flash = motion
        ? 1 - smootherstep(0, 0.2, Math.abs(selectedRelative))
        : 0;
      const shockPhase = motion
        ? smootherstep(-0.25, 0.55, selectedRelative)
        : 1;
      const aftermath = motion
        ? smootherstep(0.02, 0.28, selectedRelative) *
          (1 - smootherstep(0.48, 1, selectedRelative))
        : 0;
      const anchor =
        typeof window.getHistoricalContinentPoint === "function"
          ? window.getHistoricalContinentPoint(
            selectedEvent.continent,
            selectedEvent.latitude,
            selectedEvent.longitude,
            progress,
          )
          : {
            latitude: selectedEvent.latitude,
            longitude: selectedEvent.longitude,
          };

      return {
        id: selectedEvent.id,
        kind: selectedEvent.kind,
        title: selectedEvent.title,
        mode: selectedEvent.mode,
        tone: selectedEvent.tone,
        global: Boolean(selectedEvent.global),
        focus: selectedEvent.focus || null,
        sites: selectedEvent.sites || [],
        latitude: anchor.latitude,
        longitude: anchor.longitude,
        presence: selectedPresence,
        flash,
        shockPhase,
        aftermath,
      };
    }

    if (selectedEvent.kind === "war") {
      return {
        id: selectedEvent.id,
        kind: selectedEvent.kind,
        title: selectedEvent.title,
        mode: selectedEvent.mode,
        tone: selectedEvent.tone,
        global: Boolean(selectedEvent.global),
        focus: selectedEvent.focus,
        sites: selectedEvent.sites || [],
        theaters: selectedEvent.theaters,
        damagedAreas: selectedEvent.damagedAreas,
        missilePaths: selectedEvent.missilePaths,
        presence: selectedPresence,
        phase: reduceMotion.matches ? 1 : timing.phase,
        yearPhase: timing.phase,
      };
    }

    const phase = reduceMotion.matches
      ? 1
      : timing.phase;
    if (
      detailed &&
      activeChoreographyEventId !== selectedEvent.id
    ) {
      activeChoreographyEventId = selectedEvent.id;
      activeChoreography =
        window.getEventChoreography?.(selectedEvent) || null;
    }
    const choreography = detailed
      ? activeChoreography
      : null;
    if (detailed) {
      window.primeEventChoreography?.(selectedEvent);
    }

    return {
      id: selectedEvent.id,
      kind: "generic",
      title: selectedEvent.title,
      mode: selectedEvent.mode || "system",
      tone: selectedEvent.tone || "neutral",
      global: Boolean(selectedEvent.global),
      focus: selectedEvent.focus || null,
      flow: selectedEvent.flow || null,
      sites:
        selectedEvent.sites?.length
          ? selectedEvent.sites
          : selectedEvent.global
            ? []
            : selectedEvent.focus
              ? [selectedEvent.focus]
              : [],
      routes: selectedEvent.routes || [],
      presence: selectedPresence,
      phase,
      choreography,
    };
  }

  function getHistoricalEventFrames(progress) {
    const activeEvents = getActiveHistoricalEvents(progress);
    if (!activeEvents.length) {
      activeChoreographyEventId = null;
      activeChoreography = null;
      return [];
    }

    const frames = activeEvents.map(
      ({ event, timing }, index) =>
        createHistoricalEventFrame(
          event,
          timing,
          progress,
          index === 0,
        ),
    );
    if (frames[0]?.kind !== "generic") {
      activeChoreographyEventId = null;
      activeChoreography = null;
    }
    return frames;
  }

  function continentPhaseForProgress(progress) {
    if (progress <= continentFrameProgress[0]) return 0;
    for (let index = 0; index < continentFrameProgress.length - 1; index += 1) {
      const start = continentFrameProgress[index];
      const end = continentFrameProgress[index + 1];
      if (progress <= end) {
        return index + (progress - start) / (end - start);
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
    const activeEvents = getActiveHistoricalEvents(state.progress);
    const event = activeEvents[0]?.event || null;
    const otherEventCount = activeEvents.length - 1;
    const years = moment.years;
    const era = moment.era;
    const timeText = formatTime(years);
    timeValue.textContent = timeText;
    eraValue.textContent = era;
    activeEvent.hidden = !event || event.id !== state.selectedEventId;
    if (!activeEvent.hidden) {
      activeEventTitle.textContent = event.title;
      activeEventMeta.textContent = [
        event.timeLabel,
        eventModeLabels[event.mode] || "Historical event",
        otherEventCount
          ? `${otherEventCount} other ${otherEventCount === 1 ? "event" : "events"} also visible`
          : "",
      ]
        .filter(Boolean)
        .join(" · ");
    }
    scrubber.setAttribute(
      "aria-valuetext",
      `${timeText}, ${era}`,
    );

    const announcementBucket = Math.floor(state.progress * 20);
    const announcementKey = event
      ? `event:${event.id}`
      : `period:${announcementBucket}`;
    if (forceAnnouncement || announcementKey !== state.lastAnnouncement) {
      const choreography =
        event && event.kind === "generic"
          ? event.id === activeChoreographyEventId
            ? activeChoreography
            : window.getEventChoreography?.(event)
          : null;
      const description = event?.accessibleDescription
        ? ` ${event.accessibleDescription}`
        : event
          ? [
            choreography &&
            eventSceneDescriptions[choreography.scene]
              ? ` ${eventSceneDescriptions[choreography.scene]}`
              : eventModeDescriptions[event.mode]
                ? ` ${eventModeDescriptions[event.mode]}`
              : "",
            event.sites?.length || event.routes?.length
              ? " Map positions and routes are schematic classroom anchors."
              : "",
          ].join("")
          : "";
      const eventAnnouncement = event
        ? ` Main animated event: ${
          event.accessibleTitle || event.title
        }.${otherEventCount
          ? ` ${otherEventCount} other ${
            otherEventCount === 1 ? "event is" : "events are"
          } also visible.`
          : ""}`
        : "";
      status.textContent =
        `${timeText}. ${era}.${eventAnnouncement}${description}`;
      state.lastAnnouncement = announcementKey;
    }
  }

  function setRangeVisual(progress) {
    const percent = `${clamp(progress, 0, 1) * 100}%`;
    scrubber.style.setProperty("--progress", percent);
    if (!state.scrubbing) {
      scrubber.value = String(Math.round(progress * SCRUBBER_SCALE));
    }
  }

  function advanceTimeline(elapsedSeconds) {
    const playbackDistance =
      elapsedSeconds *
      (1 / HISTORY_DURATION_SECONDS) *
      state.speed;
    let nextProgress =
      state.targetProgress + playbackDistance * state.direction;

    while (nextProgress > 1 || nextProgress < 0) {
      if (nextProgress > 1) {
        nextProgress = 2 - nextProgress;
        state.direction = -1;
      } else {
        nextProgress = -nextProgress;
        state.direction = 1;
      }
    }

    state.targetProgress = nextProgress;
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

  function speedForSliderValue(value) {
    const position = clamp(Number(value) / SPEED_SCRUBBER_SCALE, 0, 1);
    return MIN_PLAYBACK_MULTIPLIER *
      Math.pow(MAX_PLAYBACK_MULTIPLIER / MIN_PLAYBACK_MULTIPLIER, position);
  }

  function sliderValueForSpeed(speed) {
    const boundedSpeed = clamp(
      speed,
      MIN_PLAYBACK_MULTIPLIER,
      MAX_PLAYBACK_MULTIPLIER,
    );
    return SPEED_SCRUBBER_SCALE *
      Math.log(boundedSpeed / MIN_PLAYBACK_MULTIPLIER) /
      Math.log(MAX_PLAYBACK_MULTIPLIER / MIN_PLAYBACK_MULTIPLIER);
  }

  function formatPlaybackSpeed(speed) {
    if (Math.abs(speed - MIN_PLAYBACK_MULTIPLIER) < 0.000001) {
      return "½ yr/s";
    }
    if (speed < 1) return `${speed.toFixed(2).replace(/0+$/, "")}×`;
    if (speed < 10) return `${speed.toFixed(1).replace(/\.0$/, "")}×`;
    return `${Math.round(speed)}×`;
  }

  function syncSpeedControl({ announce = false } = {}) {
    const sliderValue = sliderValueForSpeed(state.speed);
    const progress = sliderValue / SPEED_SCRUBBER_SCALE;
    const label = formatPlaybackSpeed(state.speed);
    const atMinimum =
      Math.abs(state.speed - MIN_PLAYBACK_MULTIPLIER) < 0.000001;
    const accessibleValue = atMinimum
      ? "1 historical year every 2 seconds near the present"
      : `${label} normal timeline speed`;

    speedScrubber.value = String(sliderValue);
    speedScrubber.style.setProperty("--speed-progress", `${progress * 100}%`);
    speedScrubber.setAttribute("aria-valuetext", accessibleValue);
    speedValue.textContent = label;
    if (announce) status.textContent = `Playback speed: ${accessibleValue}.`;
  }

  function setSpeedFromControl({ announce = false } = {}) {
    state.speed = speedForSliderValue(speedScrubber.value);
    syncSpeedControl({ announce });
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

  function drawDirectionalFlows(globe, eventPresence = 0) {
    const alpha =
      smoothstep(0.14, 0.32, state.progress) *
      0.52 *
      (1 - clamp(eventPresence, 0, 1) * 0.88);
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

  function getSurfaceRingPoints(longitude, latitude, angularRadius) {
    const centerLongitude = longitude * DEG;
    const centerLatitude = latitude * DEG;
    const sinCenterLatitude = Math.sin(centerLatitude);
    const cosCenterLatitude = Math.cos(centerLatitude);
    const sinRadius = Math.sin(angularRadius);
    const cosRadius = Math.cos(angularRadius);
    const points = [];

    for (let index = 0; index <= 96; index += 1) {
      const bearing = (index / 96) * TAU;
      const latitudeAtBearing = Math.asin(
        sinCenterLatitude * cosRadius +
        cosCenterLatitude * sinRadius * Math.cos(bearing),
      );
      const longitudeAtBearing =
        centerLongitude +
        Math.atan2(
          Math.sin(bearing) * sinRadius * cosCenterLatitude,
          cosRadius - sinCenterLatitude * Math.sin(latitudeAtBearing),
        );
      points.push(
        worldPoint(longitudeAtBearing / DEG, latitudeAtBearing / DEG),
      );
    }

    return points;
  }

  function strokeVisibleSurfaceRing(points, globe) {
    const firstHidden = points.findIndex((point) => point.z <= 0.01);
    context.beginPath();

    if (firstHidden === -1) {
      context.moveTo(
        globe.x + points[0].x * globe.radius,
        globe.y - points[0].y * globe.radius,
      );
      for (let index = 1; index < points.length; index += 1) {
        context.lineTo(
          globe.x + points[index].x * globe.radius,
          globe.y - points[index].y * globe.radius,
        );
      }
      context.closePath();
      context.stroke();
      return;
    }

    let drawing = false;
    for (let offset = 1; offset <= points.length; offset += 1) {
      const point = points[(firstHidden + offset) % points.length];
      if (point.z <= 0.01) {
        drawing = false;
        continue;
      }
      const x = globe.x + point.x * globe.radius;
      const y = globe.y - point.y * globe.radius;
      if (!drawing) {
        context.moveTo(x, y);
        drawing = true;
      } else {
        context.lineTo(x, y);
      }
    }
    context.stroke();
  }

  function drawImpactEvent(globe, event) {
    const motion = reduceMotion.matches ? 0 : 1;
    const visibleEffect = Math.max(
      event.presence,
      event.flash,
      event.aftermath * motion,
    );
    if (visibleEffect <= 0.001) return;

    context.save();
    context.beginPath();
    context.arc(globe.x, globe.y, globe.radius - 0.5, 0, TAU);
    context.clip();

    if (event.aftermath > 0.001 && motion > 0) {
      context.fillStyle =
        `oklch(0.035 0.008 75 / ${event.aftermath * 0.34})`;
      context.fillRect(
        globe.x - globe.radius,
        globe.y - globe.radius,
        globe.radius * 2,
        globe.radius * 2,
      );
    }

    const site = worldPoint(event.longitude, event.latitude);
    if (site.z > 0.01) {
      const x = globe.x + site.x * globe.radius;
      const y = globe.y - site.y * globe.radius;
      const glowRadius = globe.radius * (0.025 + event.flash * 0.07);
      const glow = context.createRadialGradient(x, y, 0, x, y, glowRadius);
      glow.addColorStop(
        0,
        `oklch(0.97 0.035 84 / ${Math.min(1, event.flash + event.presence * 0.38)})`,
      );
      glow.addColorStop(
        0.18,
        `oklch(0.82 0.15 82 / ${event.flash * 0.88})`,
      );
      glow.addColorStop(1, "oklch(0.82 0.15 82 / 0)");
      context.globalCompositeOperation = "screen";
      context.fillStyle = glow;
      context.beginPath();
      context.arc(x, y, glowRadius, 0, TAU);
      context.fill();
    }

    const ringStrength =
      event.presence *
      motion *
      smootherstep(0.035, 0.22, event.shockPhase);
    if (ringStrength > 0.001) {
      context.globalCompositeOperation = "screen";
      context.lineCap = "round";
      context.lineWidth = Math.max(0.9, globe.radius * 0.0035);
      context.strokeStyle =
        `oklch(0.82 0.15 82 / ${ringStrength * 0.46})`;
      strokeVisibleSurfaceRing(
        getSurfaceRingPoints(
          event.longitude,
          event.latitude,
          0.025 + event.shockPhase * 0.42,
        ),
        globe,
      );
      context.lineWidth = Math.max(0.7, globe.radius * 0.002);
      context.strokeStyle =
        `oklch(0.88 0.08 82 / ${ringStrength * 0.18})`;
      strokeVisibleSurfaceRing(
        getSurfaceRingPoints(
          event.longitude,
          event.latitude,
          0.02 + event.shockPhase * 0.72,
        ),
        globe,
      );
    }

    context.restore();
  }

  function drawWarEvent(globe, event) {
    if (event.presence <= 0.001) return;
    const damageGrowth = smootherstep(0.04, 0.86, event.yearPhase);

    context.save();
    context.beginPath();
    context.arc(globe.x, globe.y, globe.radius - 0.5, 0, TAU);
    context.clip();

    context.fillStyle =
      `oklch(0.16 0.006 230 / ${event.presence * 0.12})`;
    context.fillRect(
      globe.x - globe.radius,
      globe.y - globe.radius,
      globe.radius * 2,
      globe.radius * 2,
    );

    context.globalCompositeOperation = "source-over";
    for (const [areaIndex, area] of event.damagedAreas.entries()) {
      const point = worldPoint(area[0], area[1]);
      if (point.z <= 0.01) continue;
      const x = globe.x + point.x * globe.radius;
      const y = globe.y - point.y * globe.radius;
      const perspective = 0.55 + point.z * 0.45;
      const radius =
        globe.radius *
        (0.038 + damageGrowth * 0.078) *
        perspective;
      const shadow = context.createRadialGradient(
        x,
        y,
        radius * 0.08,
        x,
        y,
        radius,
      );
      shadow.addColorStop(
        0,
        `oklch(0.09 0.012 45 / ${event.presence * damageGrowth * 0.66})`,
      );
      shadow.addColorStop(
        0.54,
        `oklch(0.14 0.010 45 / ${event.presence * damageGrowth * 0.34})`,
      );
      shadow.addColorStop(1, "oklch(0.12 0.008 45 / 0)");
      context.fillStyle = shadow;
      context.beginPath();
      context.arc(x, y, radius, 0, TAU);
      context.fill();

      for (let blotchIndex = 0; blotchIndex < 7; blotchIndex += 1) {
        const seed = areaIndex * 11.7 + blotchIndex * 2.41;
        const angle = seed * 2.17;
        const distance =
          radius * (0.12 + (Math.sin(seed * 1.73) * 0.5 + 0.5) * 0.52);
        const blotchX = x + Math.cos(angle) * distance;
        const blotchY = y + Math.sin(angle) * distance * 0.72;
        const blotchRadius =
          radius * (0.10 + (Math.cos(seed * 1.31) * 0.5 + 0.5) * 0.14);
        const blotch = context.createRadialGradient(
          blotchX,
          blotchY,
          0,
          blotchX,
          blotchY,
          blotchRadius,
        );
        blotch.addColorStop(
          0,
          `oklch(0.065 0.014 45 / ${event.presence * damageGrowth * 0.58})`,
        );
        blotch.addColorStop(1, "oklch(0.10 0.010 45 / 0)");
        context.fillStyle = blotch;
        context.beginPath();
        context.arc(blotchX, blotchY, blotchRadius, 0, TAU);
        context.fill();
      }
    }

    const missilePresence =
      event.presence * smoothstep(0.72, 0.82, event.yearPhase);
    if (missilePresence > 0.001) {
      context.globalCompositeOperation = "screen";
      context.lineCap = "round";
      context.lineJoin = "round";

      for (const [routeIndex, route] of event.missilePaths.entries()) {
        const travel = reduceMotion.matches
          ? 1
          : routeIndex === 0
            ? smootherstep(0.72, 0.93, event.yearPhase)
            : smootherstep(0.88, 1, event.yearPhase);
        context.beginPath();
        let pathVisible = false;
        const steps = 36;
        const finalStep = Math.max(1, Math.ceil(steps * travel));

        for (let step = 0; step <= finalStep; step += 1) {
          const amount = Math.min(step / steps, travel);
          const longitude = route[0] + (route[2] - route[0]) * amount;
          const latitude = route[1] + (route[3] - route[1]) * amount;
          const point = worldPoint(longitude, latitude);
          if (point.z <= 0.01) {
            pathVisible = false;
            continue;
          }

          const x = globe.x + point.x * globe.radius;
          const y = globe.y - point.y * globe.radius;
          if (pathVisible) {
            context.lineTo(x, y);
          } else {
            context.moveTo(x, y);
            pathVisible = true;
          }
        }

        context.lineWidth = Math.max(2.8, globe.radius * 0.009);
        context.strokeStyle =
          `oklch(0.64 0.09 45 / ${missilePresence * 0.15})`;
        context.stroke();
        context.lineWidth = Math.max(1.1, globe.radius * 0.0034);
        context.strokeStyle =
          `oklch(0.72 0.10 45 / ${missilePresence * 0.74})`;
        context.stroke();

        const headLongitude = route[0] + (route[2] - route[0]) * travel;
        const headLatitude = route[1] + (route[3] - route[1]) * travel;
        const head = worldPoint(headLongitude, headLatitude);
        if (head.z <= 0.01) continue;

        const previousAmount = Math.max(0, travel - 0.04);
        const previous = worldPoint(
          route[0] + (route[2] - route[0]) * previousAmount,
          route[1] + (route[3] - route[1]) * previousAmount,
        );
        const headX = globe.x + head.x * globe.radius;
        const headY = globe.y - head.y * globe.radius;
        const previousX = globe.x + previous.x * globe.radius;
        const previousY = globe.y - previous.y * globe.radius;
        const angle = Math.atan2(headY - previousY, headX - previousX);
        const headSize = Math.max(2.8, globe.radius * 0.008);
        const headGlow = context.createRadialGradient(
          headX,
          headY,
          0,
          headX,
          headY,
          headSize * 2.8,
        );
        headGlow.addColorStop(
          0,
          `oklch(0.78 0.11 45 / ${missilePresence * 0.72})`,
        );
        headGlow.addColorStop(1, "oklch(0.64 0.09 45 / 0)");
        context.fillStyle = headGlow;
        context.beginPath();
        context.arc(headX, headY, headSize * 2.8, 0, TAU);
        context.fill();

        context.save();
        context.translate(headX, headY);
        context.rotate(angle);
        context.fillStyle =
          `oklch(0.86 0.06 45 / ${missilePresence * 0.92})`;
        context.beginPath();
        context.moveTo(headSize, 0);
        context.lineTo(-headSize * 0.62, headSize * 0.42);
        context.lineTo(-headSize * 0.36, 0);
        context.lineTo(-headSize * 0.62, -headSize * 0.42);
        context.closePath();
        context.fill();
        context.restore();
      }
    }

    context.restore();
  }

  function greatCircleCoordinate(route, amount) {
    const startLongitude = route[0] * DEG;
    const startLatitude = route[1] * DEG;
    const endLongitude = route[2] * DEG;
    const endLatitude = route[3] * DEG;
    const start = [
      Math.sin(startLongitude) * Math.cos(startLatitude),
      Math.sin(startLatitude),
      Math.cos(startLongitude) * Math.cos(startLatitude),
    ];
    const end = [
      Math.sin(endLongitude) * Math.cos(endLatitude),
      Math.sin(endLatitude),
      Math.cos(endLongitude) * Math.cos(endLatitude),
    ];
    const angle = Math.acos(
      clamp(
        start[0] * end[0] +
        start[1] * end[1] +
        start[2] * end[2],
        -1,
        1,
      ),
    );
    const sinAngle = Math.sin(angle);
    const firstWeight = sinAngle > 0.0001
      ? Math.sin((1 - amount) * angle) / sinAngle
      : 1 - amount;
    const secondWeight = sinAngle > 0.0001
      ? Math.sin(amount * angle) / sinAngle
      : amount;
    const vector = [
      start[0] * firstWeight + end[0] * secondWeight,
      start[1] * firstWeight + end[1] * secondWeight,
      start[2] * firstWeight + end[2] * secondWeight,
    ];
    const length = Math.hypot(vector[0], vector[1], vector[2]) || 1;
    const normalized = vector.map((component) => component / length);

    return [
      Math.atan2(normalized[0], normalized[2]) / DEG,
      Math.asin(clamp(normalized[1], -1, 1)) / DEG,
    ];
  }

  function eventColor(color, opacity) {
    return color.replace(")", ` / ${clamp(opacity, 0, 1)})`);
  }

  function projectEventSite(globe, site) {
    const point = worldPoint(site[0], site[1]);
    if (point.z <= 0.012) return null;
    return {
      x: globe.x + point.x * globe.radius,
      y: globe.y - point.y * globe.radius,
      z: point.z,
      perspective: 0.72 + point.z * 0.28,
    };
  }

  function drawEventSphere(
    x,
    y,
    radius,
    coreColor,
    haloColor,
    opacity,
  ) {
    if (radius <= 0 || opacity <= 0.001) return;
    context.save();
    context.globalCompositeOperation = "source-over";
    context.fillStyle = `oklch(0.018 0 0 / ${opacity * 0.52})`;
    context.beginPath();
    context.arc(
      x + radius * 0.16,
      y + radius * 0.18,
      radius,
      0,
      TAU,
    );
    context.fill();

    context.globalCompositeOperation = "screen";
    const volume = context.createRadialGradient(
      x - radius * 0.34,
      y - radius * 0.38,
      Math.max(0.5, radius * 0.06),
      x,
      y,
      radius,
    );
    volume.addColorStop(0, eventColor(coreColor, opacity));
    volume.addColorStop(
      0.48,
      eventColor(haloColor, opacity * 0.72),
    );
    volume.addColorStop(
      1,
      eventColor(haloColor, opacity * 0.08),
    );
    context.fillStyle = volume;
    context.beginPath();
    context.arc(x, y, radius, 0, TAU);
    context.fill();
    context.restore();
  }

  function drawEventField(globe, color, opacity, dark = false) {
    const field = context.createRadialGradient(
      globe.x - globe.radius * 0.2,
      globe.y - globe.radius * 0.25,
      globe.radius * 0.08,
      globe.x,
      globe.y,
      globe.radius,
    );
    field.addColorStop(
      0,
      dark
        ? `oklch(0.055 0.008 45 / ${opacity})`
        : eventColor(color, opacity),
    );
    field.addColorStop(
      1,
      dark
        ? `oklch(0.02 0.004 45 / ${opacity * 0.72})`
        : eventColor(color, 0),
    );
    context.fillStyle = field;
    context.fillRect(
      globe.x - globe.radius,
      globe.y - globe.radius,
      globe.radius * 2,
      globe.radius * 2,
    );
  }

  function strokeEventRoute(
    globe,
    route,
    progress,
    color,
    opacity,
    width,
    dash = [],
    reverse = false,
  ) {
    const boundedProgress = clamp(progress, 0, 1);
    const steps = 48;
    const finalStep = Math.max(
      2,
      Math.ceil(steps * boundedProgress),
    );
    let drawing = false;
    let head = null;
    let previousHead = null;

    context.beginPath();
    context.setLineDash(dash);
    for (let step = 0; step <= finalStep; step += 1) {
      const routeAmount = Math.min(
        step / steps,
        boundedProgress,
      );
      const amount = reverse ? 1 - routeAmount : routeAmount;
      const coordinate = greatCircleCoordinate(route, amount);
      const point = worldPoint(coordinate[0], coordinate[1]);
      if (point.z <= 0.012) {
        drawing = false;
        continue;
      }
      const projected = {
        x: globe.x + point.x * globe.radius,
        y: globe.y - point.y * globe.radius,
      };
      if (drawing) {
        context.lineTo(projected.x, projected.y);
      } else {
        context.moveTo(projected.x, projected.y);
        drawing = true;
      }
      previousHead = head;
      head = projected;
    }
    context.save();
    context.globalCompositeOperation = "source-over";
    context.strokeStyle = `oklch(0.018 0 0 / ${opacity * 0.68})`;
    context.lineWidth = width * 2.45;
    context.shadowColor = eventColor(color, opacity * 0.2);
    context.shadowBlur = width * 2.8;
    context.stroke();
    context.restore();

    context.strokeStyle = eventColor(color, opacity);
    context.lineWidth = width * 1.18;
    context.stroke();
    context.save();
    context.translate(-width * 0.18, -width * 0.22);
    context.strokeStyle = eventColor(color, opacity * 0.46);
    context.lineWidth = Math.max(0.75, width * 0.34);
    context.stroke();
    context.restore();
    context.setLineDash([]);

    if (!head || !previousHead) return null;
    return {
      ...head,
      angle: Math.atan2(
        head.y - previousHead.y,
        head.x - previousHead.x,
      ),
    };
  }

  function drawPlanetaryEvent(globe, event, tone) {
    context.globalCompositeOperation = "screen";
    const breath = Math.sin(event.phase * Math.PI);
    drawEventField(
      globe,
      tone.halo,
      event.presence * (0.075 + breath * 0.085),
    );

    const sweepX =
      globe.x -
      globe.radius * 1.35 +
      globe.radius * 2.7 * event.phase;
    const sweep = context.createLinearGradient(
      sweepX - globe.radius * 0.28,
      globe.y,
      sweepX + globe.radius * 0.28,
      globe.y,
    );
    sweep.addColorStop(0, eventColor(tone.halo, 0));
    sweep.addColorStop(
      0.5,
      eventColor(tone.core, event.presence * 0.3),
    );
    sweep.addColorStop(1, eventColor(tone.halo, 0));
    context.fillStyle = sweep;
    context.fillRect(
      globe.x - globe.radius,
      globe.y - globe.radius,
      globe.radius * 2,
      globe.radius * 2,
    );

    context.strokeStyle = eventColor(
      tone.halo,
      event.presence * (0.28 + breath * 0.12),
    );
    context.lineWidth = Math.max(1.5, globe.radius * 0.007);
    context.beginPath();
    context.arc(
      globe.x,
      globe.y,
      globe.radius * (0.965 + event.phase * 0.025),
      0,
      TAU,
    );
    context.stroke();
  }

  function drawEmergenceEvent(globe, event, tone) {
    context.globalCompositeOperation = "screen";
    if (event.global) {
      drawEventField(globe, tone.halo, event.presence * 0.04);
    }

    const reveal = smootherstep(0.02, 0.48, event.phase);
    if (!event.sites.length) {
      const radius = globe.radius * 0.105;
      const separation = radius * 0.72 * reveal;
      for (const direction of [-1, 1]) {
        drawEventSphere(
          globe.x + separation * direction,
          globe.y,
          radius * (0.5 + reveal * 0.5),
          tone.core,
          tone.halo,
          event.presence * reveal * 0.82,
        );
        drawEventSphere(
          globe.x + separation * direction,
          globe.y,
          Math.max(2, globe.radius * 0.008),
          tone.core,
          tone.core,
          event.presence * reveal,
        );
      }
    }

    for (const site of event.sites) {
      const point = projectEventSite(globe, site);
      if (!point || reveal <= 0.001) continue;
      const opacity = event.presence * reveal;
      const coreRadius =
        Math.max(3, globe.radius * 0.01) * point.perspective;
      const branchLength =
        globe.radius * 0.055 * point.perspective * reveal;
      context.strokeStyle = eventColor(
        tone.halo,
        opacity * 0.95,
      );
      context.lineWidth = Math.max(1.5, globe.radius * 0.004);
      for (let branch = 0; branch < 3; branch += 1) {
        const angle = branch * TAU / 3 - Math.PI * 0.5;
        const endX = point.x + Math.cos(angle) * branchLength;
        const endY = point.y + Math.sin(angle) * branchLength;
        context.beginPath();
        context.moveTo(point.x, point.y);
        context.lineTo(endX, endY);
        context.stroke();
        drawEventSphere(
          endX,
          endY,
          Math.max(1.8, coreRadius * 0.48),
          tone.core,
          tone.halo,
          opacity * 0.76,
        );
      }
      drawEventSphere(
        point.x,
        point.y,
        coreRadius * (0.28 + reveal * 0.72),
        tone.core,
        tone.halo,
        opacity,
      );
    }

    const branchReveal = smootherstep(0.42, 0.72, event.phase);
    for (const route of event.routes) {
      strokeEventRoute(
        globe,
        route,
        1,
        tone.route,
        event.presence * branchReveal * 0.5,
        Math.max(1.5, globe.radius * 0.0038),
      );
    }
  }

  function drawNetworkEvent(globe, event, tone) {
    context.globalCompositeOperation = "screen";
    if (event.global) {
      drawEventField(globe, tone.halo, event.presence * 0.03);
    }

    const connection = smootherstep(0.08, 0.54, event.phase);
    for (const route of event.routes) {
      strokeEventRoute(
        globe,
        route,
        connection * 0.5,
        tone.route,
        event.presence * 0.74,
        Math.max(1.5, globe.radius * 0.004),
      );
      strokeEventRoute(
        globe,
        route,
        connection * 0.5,
        tone.route,
        event.presence * 0.74,
        Math.max(1.5, globe.radius * 0.004),
        [],
        true,
      );

      const joined = smootherstep(0.42, 0.62, event.phase);
      const midpoint = projectEventSite(
        globe,
        greatCircleCoordinate(route, 0.5),
      );
      if (midpoint && joined > 0.001) {
        const size =
          Math.max(3.5, globe.radius * 0.009) *
          midpoint.perspective *
          (1.7 - joined * 0.7);
        context.strokeStyle = eventColor(
          tone.core,
          event.presence * joined * 0.98,
        );
        context.lineWidth = Math.max(1.5, globe.radius * 0.004);
        context.beginPath();
        context.moveTo(midpoint.x, midpoint.y - size);
        context.lineTo(midpoint.x + size, midpoint.y);
        context.lineTo(midpoint.x, midpoint.y + size);
        context.lineTo(midpoint.x - size, midpoint.y);
        context.closePath();
        context.stroke();
      }
    }

    for (const site of event.sites) {
      const point = projectEventSite(globe, site);
      if (!point) continue;
      const radius =
        Math.max(3.4, globe.radius * 0.011) * point.perspective;
      const nodeOpacity =
        event.presence *
        smootherstep(0.02, 0.2, event.phase);
      context.save();
      context.translate(point.x, point.y);
      context.scale(1, 0.62);
      context.globalCompositeOperation = "source-over";
      context.strokeStyle = `oklch(0.018 0 0 / ${nodeOpacity * 0.7})`;
      context.lineWidth = Math.max(3, globe.radius * 0.009);
      context.beginPath();
      context.arc(0, 0, radius, 0, TAU);
      context.stroke();
      context.globalCompositeOperation = "screen";
      context.strokeStyle = eventColor(
        tone.halo,
        nodeOpacity * 0.95,
      );
      context.lineWidth = Math.max(1.5, globe.radius * 0.004);
      context.stroke();
      context.restore();
      drawEventSphere(
        point.x,
        point.y,
        radius * 0.34,
        tone.core,
        tone.halo,
        nodeOpacity * 0.9,
      );
    }
  }

  function drawMovementEvent(globe, event, tone) {
    context.globalCompositeOperation = "screen";
    if (event.global) {
      drawEventField(globe, tone.halo, event.presence * 0.03);
    }

    if (!event.routes.length) {
      const diverging = event.flow === "diverge";
      for (const yFactor of [-0.28, 0.28]) {
        for (const side of [-1, 1]) {
          const startX = diverging ? 0.18 * side : 0.82 * side;
          const endX = diverging ? 0.82 * side : 0.18 * side;
          const x = globe.x + globe.radius * (
            startX + (endX - startX) * event.phase
          );
          const y = globe.y + globe.radius * yFactor;
          const direction = Math.sign(endX - startX);
          const size = Math.max(8, globe.radius * 0.038);
          context.strokeStyle = eventColor(
            tone.route,
            event.presence * 0.9,
          );
          context.lineWidth = Math.max(1.75, globe.radius * 0.005);
          context.beginPath();
          context.moveTo(
            x - direction * size,
            y - size * 0.62,
          );
          context.lineTo(x, y);
          context.lineTo(
            x - direction * size,
            y + size * 0.62,
          );
          context.save();
          context.globalCompositeOperation = "source-over";
          context.strokeStyle =
            `oklch(0.018 0 0 / ${event.presence * 0.72})`;
          context.lineWidth = Math.max(
            4,
            globe.radius * 0.012,
          );
          context.stroke();
          context.restore();
          context.strokeStyle = eventColor(
            tone.route,
            event.presence * 0.9,
          );
          context.lineWidth = Math.max(
            1.75,
            globe.radius * 0.005,
          );
          context.stroke();
        }
      }
    }

    for (const [routeIndex, route] of event.routes.entries()) {
      const travel = smootherstep(
        0.02 + routeIndex * 0.025,
        Math.min(0.82, 0.62 + routeIndex * 0.025),
        event.phase,
      );
      const head = strokeEventRoute(
        globe,
        route,
        travel,
        tone.route,
        event.presence * 0.84,
        Math.max(1.75, globe.radius * 0.0055),
      );
      if (!head) continue;
      const frontSize = Math.max(6, globe.radius * 0.02);
      context.strokeStyle = eventColor(
        tone.core,
        event.presence * 0.88,
      );
      context.lineWidth = Math.max(1.75, globe.radius * 0.005);
      const backX =
        head.x - Math.cos(head.angle) * frontSize;
      const backY =
        head.y - Math.sin(head.angle) * frontSize;
      const sideX =
        Math.cos(head.angle + Math.PI * 0.5) * frontSize * 0.62;
      const sideY =
        Math.sin(head.angle + Math.PI * 0.5) * frontSize * 0.62;
      context.beginPath();
      context.moveTo(backX + sideX, backY + sideY);
      context.lineTo(head.x, head.y);
      context.lineTo(backX - sideX, backY - sideY);
      context.save();
      context.globalCompositeOperation = "source-over";
      context.strokeStyle =
        `oklch(0.018 0 0 / ${event.presence * 0.72})`;
      context.lineWidth = Math.max(4, globe.radius * 0.012);
      context.stroke();
      context.restore();
      context.strokeStyle = eventColor(
        tone.core,
        event.presence * 0.92,
      );
      context.lineWidth = Math.max(
        1.75,
        globe.radius * 0.005,
      );
      context.stroke();
    }

    const destinationReveal = smootherstep(0.52, 0.72, event.phase);
    for (const site of event.sites) {
      const point = projectEventSite(globe, site);
      if (!point) continue;
      context.strokeStyle = eventColor(
        tone.halo,
        event.presence * destinationReveal * 0.72,
      );
      context.lineWidth = Math.max(1.5, globe.radius * 0.004);
      context.beginPath();
      context.arc(
        point.x,
        point.y,
        Math.max(4.5, globe.radius * 0.016) * point.perspective,
        0,
        TAU,
      );
      context.stroke();
    }
  }

  function drawCrisisEvent(globe, event, tone) {
    context.globalCompositeOperation = "source-over";
    drawEventField(
      globe,
      tone.halo,
      event.presence * (
        event.global
          ? 0.12 + smootherstep(0.12, 0.56, event.phase) * 0.08
          : 0.055
      ),
      true,
    );

    const routeWithdrawal =
      1 - smootherstep(0.46, 0.92, event.phase);
    for (const route of event.routes) {
      strokeEventRoute(
        globe,
        route,
        1,
        tone.route,
        event.presence * (0.28 + routeWithdrawal * 0.24),
        Math.max(1.75, globe.radius * 0.0045),
        [Math.max(2, globe.radius * 0.012), Math.max(3, globe.radius * 0.018)],
      );
    }

    const collapse = smootherstep(0.04, 0.6, event.phase);
    if (!event.sites.length) {
      const globalRadius =
        globe.radius * (0.72 - collapse * 0.3);
      context.strokeStyle = eventColor(
        tone.core,
        event.presence * 0.82,
      );
      context.lineWidth = Math.max(2, globe.radius * 0.006);
      for (let section = 0; section < 4; section += 1) {
        context.beginPath();
        context.arc(
          globe.x,
          globe.y,
          globalRadius,
          section * Math.PI * 0.5 + 0.18,
          (section + 1) * Math.PI * 0.5 - 0.18,
        );
        context.save();
        context.strokeStyle =
          `oklch(0.018 0 0 / ${event.presence * 0.76})`;
        context.lineWidth = Math.max(5, globe.radius * 0.014);
        context.stroke();
        context.restore();
        context.strokeStyle = eventColor(
          tone.core,
          event.presence * 0.82,
        );
        context.lineWidth = Math.max(2, globe.radius * 0.006);
        context.stroke();
      }
    }

    for (const site of event.sites) {
      const point = projectEventSite(globe, site);
      if (!point) continue;
      const scale = 3 - collapse * 2.15;
      const contractionRadius =
        Math.max(3, globe.radius * 0.026 * scale) *
        point.perspective;
      context.strokeStyle = eventColor(
        tone.halo,
        event.presence * 0.95,
      );
      context.lineWidth = Math.max(2, globe.radius * 0.005);
      for (let section = 0; section < 4; section += 1) {
        const start = section * Math.PI * 0.5 + 0.2;
        const end = (section + 1) * Math.PI * 0.5 - 0.2;
        context.beginPath();
        context.arc(
          point.x,
          point.y,
          contractionRadius,
          start,
          end,
        );
        context.save();
        context.strokeStyle =
          `oklch(0.018 0 0 / ${event.presence * 0.72})`;
        context.lineWidth = Math.max(5, globe.radius * 0.013);
        context.stroke();
        context.restore();
        context.strokeStyle = eventColor(
          tone.halo,
          event.presence * 0.95,
        );
        context.lineWidth = Math.max(2, globe.radius * 0.005);
        context.stroke();
      }
    }
  }

  function drawSystemEvent(globe, event, tone) {
    context.globalCompositeOperation = "screen";
    if (event.global) {
      drawEventField(globe, tone.halo, event.presence * 0.03);
    }
    const connectionReveal = smootherstep(0.1, 0.5, event.phase);
    for (const route of event.routes) {
      strokeEventRoute(
        globe,
        route,
        1,
        tone.route,
        event.presence * connectionReveal * 0.66,
        Math.max(1.5, globe.radius * 0.004),
      );
      const braceReveal = smootherstep(0.38, 0.64, event.phase);
      for (const amount of [0.34, 0.66]) {
        const coordinate = greatCircleCoordinate(route, amount);
        const before = projectEventSite(
          globe,
          greatCircleCoordinate(route, amount - 0.012),
        );
        const after = projectEventSite(
          globe,
          greatCircleCoordinate(route, amount + 0.012),
        );
        const point = projectEventSite(globe, coordinate);
        if (!point || !before || !after) continue;
        const angle = Math.atan2(
          after.y - before.y,
          after.x - before.x,
        ) + Math.PI * 0.5;
        const half = Math.max(4, globe.radius * 0.012);
        context.strokeStyle = eventColor(
          tone.core,
          event.presence * braceReveal,
        );
        context.lineWidth = Math.max(1.5, globe.radius * 0.004);
        context.beginPath();
        context.moveTo(
          point.x - Math.cos(angle) * half,
          point.y - Math.sin(angle) * half,
        );
        context.lineTo(
          point.x + Math.cos(angle) * half,
          point.y + Math.sin(angle) * half,
        );
        context.stroke();
      }
    }

    const fieldGrowth = smootherstep(0.04, 0.74, event.phase);
    for (const site of event.sites) {
      const point = projectEventSite(globe, site);
      if (!point) continue;
      const fieldRadius =
        globe.radius *
        (0.025 + fieldGrowth * 0.105) *
        point.perspective;
      const influence = context.createRadialGradient(
        point.x,
        point.y,
        0,
        point.x,
        point.y,
        fieldRadius,
      );
      influence.addColorStop(
        0,
        eventColor(tone.halo, event.presence * 0.38),
      );
      influence.addColorStop(
        0.62,
        eventColor(tone.halo, event.presence * 0.14),
      );
      influence.addColorStop(1, eventColor(tone.halo, 0));
      context.fillStyle = influence;
      context.beginPath();
      context.arc(point.x, point.y, fieldRadius, 0, TAU);
      context.fill();

      const projectedRadius = Math.hypot(
        point.x - globe.x,
        point.y - globe.y,
      );
      const outwardX = projectedRadius > 0.001
        ? (point.x - globe.x) / projectedRadius
        : 0;
      const outwardY = projectedRadius > 0.001
        ? (point.y - globe.y) / projectedRadius
        : -1;
      const pylonLength =
        Math.max(7, globe.radius * 0.045) *
        point.perspective *
        fieldGrowth;
      const frameX = point.x + outwardX * pylonLength;
      const frameY = point.y + outwardY * pylonLength;
      context.beginPath();
      context.moveTo(point.x, point.y);
      context.lineTo(frameX, frameY);
      context.save();
      context.globalCompositeOperation = "source-over";
      context.strokeStyle =
        `oklch(0.018 0 0 / ${event.presence * 0.72})`;
      context.lineWidth = Math.max(5, globe.radius * 0.014);
      context.stroke();
      context.restore();
      context.strokeStyle = eventColor(
        tone.halo,
        event.presence * fieldGrowth * 0.9,
      );
      context.lineWidth = Math.max(2, globe.radius * 0.006);
      context.stroke();
      drawEventSphere(
        frameX,
        frameY,
        Math.max(2.5, globe.radius * 0.009),
        tone.core,
        tone.halo,
        event.presence * fieldGrowth,
      );

      const bracketSize =
        Math.max(6, globe.radius * 0.021) *
        point.perspective *
        (1.7 - fieldGrowth * 0.7);
      const bracketInner = bracketSize * 0.48;
      context.strokeStyle = eventColor(
        tone.core,
        event.presence * smootherstep(0.1, 0.42, event.phase),
      );
      context.lineWidth = Math.max(1.5, globe.radius * 0.004);
      for (const xSign of [-1, 1]) {
        for (const ySign of [-1, 1]) {
          const cornerX = frameX + bracketSize * xSign;
          const cornerY = frameY + bracketSize * ySign;
          context.beginPath();
          context.moveTo(
            frameX + bracketInner * xSign,
            cornerY,
          );
          context.lineTo(cornerX, cornerY);
          context.lineTo(
            cornerX,
            frameY + bracketInner * ySign,
          );
          context.stroke();
        }
      }
    }
  }

  function drawGenericEvent(globe, event) {
    if (event.presence <= 0.001) return;
    const tone = eventToneStyles[event.tone] || eventToneStyles.neutral;

    context.save();
    context.beginPath();
    context.arc(globe.x, globe.y, globe.radius - 0.5, 0, TAU);
    context.clip();
    context.lineCap = "round";
    context.lineJoin = "round";

    if (event.mode === "planetary") {
      drawPlanetaryEvent(globe, event, tone);
    } else if (event.mode === "emergence") {
      drawEmergenceEvent(globe, event, tone);
    } else if (event.mode === "network") {
      drawNetworkEvent(globe, event, tone);
    } else if (event.mode === "movement") {
      drawMovementEvent(globe, event, tone);
    } else if (event.mode === "crisis") {
      drawCrisisEvent(globe, event, tone);
    } else {
      drawSystemEvent(globe, event, tone);
    }

    context.restore();
  }

  function drawHistoricalEvent(globe, event) {
    if (!event) return;
    if (event.kind === "impact") {
      drawImpactEvent(globe, event);
    } else if (event.kind === "war") {
      drawWarEvent(globe, event);
    } else if (event.kind === "generic") {
      drawGenericEvent(globe, event);
    }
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
    const controlClearance = landscapeShort ? 22 : narrow ? 182 : 204;
    const usableHeight = Math.max(220, state.height - controlClearance);
    const radius = Math.min(
      narrow ? state.width * 0.405 : state.width * 0.31,
      usableHeight * (narrow ? 0.41 : 0.44),
      420,
    );
    return {
      x: landscapeShort ? state.width * 0.34 : state.width * 0.5,
      y: landscapeShort ? state.height * 0.47 : usableHeight * 0.5,
      radius: Math.max(92, radius) * state.zoom,
    };
  }

  function render(time) {
    const globe = getGlobeGeometry();
    const historicalEvents = getHistoricalEventFrames(state.progress);
    const historicalEvent = historicalEvents[0] || null;
    if (renderer) {
      renderer.render({
        time,
        progress: state.progress,
        longitude: state.longitude,
        latitude: state.latitude,
        motion: reduceMotion.matches ? 0 : 1,
        starOffset: state.starOffset,
        continentPhase: continentPhaseForProgress(state.progress),
        historicalEvent,
        historicalEvents,
        globe,
      });
      return;
    }
    drawStars(time, globe);
    drawOrbit(globe);
    drawGlobeBase(globe);
    drawLand(globe);
    drawDirectionalFlows(
      globe,
      Math.max(
        0,
        ...historicalEvents.map((event) => event.presence || 0),
      ),
    );
    drawVolumeShade(globe);
    drawCityLights(globe);
    for (const event of [...historicalEvents].reverse()) {
      drawHistoricalEvent(globe, event);
    }
    drawAtmosphere(globe);
  }

  function tick(time) {
    const elapsed = Math.max(0, (time - state.lastTime) / 1000);
    const delta = Math.min(elapsed, 0.05);
    state.lastTime = time;

    if (state.playing && !state.scrubbing) {
      advanceTimeline(elapsed);
    }

    const smoothing = 1 - Math.exp(-elapsed * 9);
    state.progress += (state.targetProgress - state.progress) * smoothing;
    state.progress = clamp(state.progress, 0, 1);

    if (!reduceMotion.matches) {
      state.starOffset += delta * STAR_DRIFT_SPEED;
    }

    updateReadout();
    setRangeVisual(state.progress);
    render(time);
    requestAnimationFrame(tick);
  }

  eventSearch.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!searchMatches.length) renderEventSearchResults();
    selectHistoricalEvent(
      searchMatches[Math.max(0, highlightedSearchIndex)] || null,
    );
  });

  eventSearchInput.addEventListener("input", renderEventSearchResults);
  eventSearchInput.addEventListener("focus", () => {
    if (normalizeEventSearch(eventSearchInput.value)) {
      renderEventSearchResults();
    }
  });
  eventSearchInput.addEventListener("keydown", (event) => {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      if (!searchMatches.length) renderEventSearchResults();
      if (searchMatches.length) {
        setHighlightedSearchIndex(
          highlightedSearchIndex + (event.key === "ArrowDown" ? 1 : -1),
        );
      }
      return;
    }

    if (event.key === "Enter" && searchMatches.length) {
      event.preventDefault();
      selectHistoricalEvent(
        searchMatches[Math.max(0, highlightedSearchIndex)],
      );
      return;
    }

    if (event.key === "Escape") {
      event.preventDefault();
      if (!eventSearchResults.hidden) {
        closeSearchResults();
      } else if (!eventPanel.hidden) {
        closeEventPanel();
      }
    }
  });

  eventSearchClear.addEventListener("click", () => {
    eventSearchInput.value = "";
    eventSearchClear.hidden = true;
    closeSearchResults();
    eventSearchInput.focus({ preventScroll: true });
  });
  eventPanelClose.addEventListener("click", () => {
    closeEventPanel({ restoreFocus: true });
  });

  playButton.addEventListener("click", togglePlayback);

  speedScrubber.addEventListener("input", () => {
    setSpeedFromControl();
  });
  speedScrubber.addEventListener("change", () => {
    setSpeedFromControl({ announce: true });
  });

  scrubber.addEventListener("pointerdown", () => {
    state.scrubbing = true;
  });

  scrubber.addEventListener("input", () => {
    state.targetProgress = Number(scrubber.value) / SCRUBBER_SCALE;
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
    activePointers.set(event.pointerId, {
      x: event.clientX,
      y: event.clientY,
      startX: event.clientX,
      startY: event.clientY,
      clickCancelled: false,
    });
    canvas.setPointerCapture(event.pointerId);

    if (activePointers.size === 2) {
      for (const pointer of activePointers.values()) {
        pointer.clickCancelled = true;
      }
      state.pinching = true;
      state.dragging = false;
      pinchStartDistance = distanceBetweenPointers();
      pinchStartZoom = state.targetZoom;
      return;
    }

    if (activePointers.size !== 1) return;
    state.dragging = true;
    state.lastPointerX = event.clientX;
    state.lastPointerY = event.clientY;
  });

  canvas.addEventListener("pointermove", (event) => {
    const pointer = activePointers.get(event.pointerId);
    if (!pointer) return;
    pointer.x = event.clientX;
    pointer.y = event.clientY;

    if (state.pinching && activePointers.size >= 2) {
      const distance = distanceBetweenPointers();
      if (pinchStartDistance > 0) {
        setZoom(pinchStartZoom * (distance / pinchStartDistance));
      }
      return;
    }

    if (!state.dragging) return;
    const deltaX = event.clientX - state.lastPointerX;
    const deltaY = event.clientY - state.lastPointerY;
    state.lastPointerX = event.clientX;
    state.lastPointerY = event.clientY;
    const longitudeRotation = deltaX * 0.006;
    const latitudeRotation = deltaY * 0.006;
    state.longitude -= longitudeRotation;
    state.latitude = clamp(state.latitude + latitudeRotation, -1.35, 1.35);
  });

  const finishGlobeDrag = (event, pickEvent = false) => {
    const pointer = activePointers.get(event.pointerId);
    const clientX = Number.isFinite(event.clientX)
      ? event.clientX
      : pointer?.x;
    const clientY = Number.isFinite(event.clientY)
      ? event.clientY
      : pointer?.y;
    const shouldPick = Boolean(
      pickEvent &&
      pointer &&
      !pointer.clickCancelled &&
      Math.hypot(
        clientX - pointer.startX,
        clientY - pointer.startY,
      ) <= 6,
    );
    activePointers.delete(event.pointerId);
    if (canvas.hasPointerCapture(event.pointerId)) {
      canvas.releasePointerCapture(event.pointerId);
    }
    if (state.pinching && activePointers.size < 2) {
      state.pinching = false;
      state.dragging = false;
      pinchStartDistance = 0;
      return;
    }
    if (activePointers.size === 0) state.dragging = false;
    if (!shouldPick) return;
    const eventId = renderer?.pickHistoricalEvent?.(clientX, clientY);
    selectHistoricalEvent(
      historicalEvents.find((event) => event.id === eventId),
    );
  };

  canvas.addEventListener("pointerup", (event) => {
    finishGlobeDrag(event, true);
  });
  canvas.addEventListener("pointercancel", finishGlobeDrag);
  canvas.addEventListener(
    "wheel",
    (event) => {
      event.preventDefault();
      const deltaScale =
        event.deltaMode === 1
          ? 16
          : event.deltaMode === 2
            ? state.height
            : 1;
      setZoom(
        state.targetZoom * Math.exp(-event.deltaY * deltaScale * 0.0012),
      );
    },
    { passive: false },
  );

  window.addEventListener("keydown", (event) => {
    const tag = document.activeElement?.tagName;
    if (tag === "INPUT") return;

    if (event.key === "Escape" && !eventPanel.hidden) {
      event.preventDefault();
      closeEventPanel({ restoreFocus: true });
      return;
    }

    if (
      document.activeElement === canvas &&
      ["+", "=", "-", "_", "0"].includes(event.key)
    ) {
      event.preventDefault();
      if (event.key === "+" || event.key === "=") {
        setZoom(state.targetZoom * KEYBOARD_ZOOM_STEP, true);
      } else if (event.key === "-" || event.key === "_") {
        setZoom(state.targetZoom / KEYBOARD_ZOOM_STEP, true);
      } else {
        setZoom(1, true);
      }
      return;
    }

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
    if (reduceMotion.matches) {
      state.playing = false;
      state.progress = state.targetProgress;
      eventPanelAnimation?.cancel();
      eventPanelAnimation = null;
      if (!state.selectedEventId) eventPanel.hidden = true;
      syncPlaybackButton();
      status.textContent = "History is paused because reduced motion is enabled.";
    }
  });

  window.addEventListener("resize", resizeCanvas);
  resizeCanvas();
  syncPlaybackButton();
  syncSpeedControl();
  updateReadout();
  requestAnimationFrame(tick);
})();
