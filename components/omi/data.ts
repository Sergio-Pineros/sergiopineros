export type Marker = {
  id: "alt" | "crp" | "sdma";
  name: string;
  system: string;
  unit: string;
  y1: number;
  y2: number;
  preventive: [number, number];
  standard: [number, number];
  tag: "Improving" | "Drifting up";
  what: string;
  changed: string;
  planChip: string;
  ask: string;
};

export const markers: Marker[] = [
  {
    id: "alt",
    name: "ALT",
    system: "Liver",
    unit: "U/L",
    y1: 48,
    y2: 41,
    preventive: [10, 40],
    standard: [10, 100],
    tag: "Improving",
    what: "A marker vets use to read liver health.",
    changed: "Down from 48 to 41 since last year. Moving toward the preventive range.",
    planChip: "Diet notes",
    ask: "ALT moved from 48 to 41 since last year. That is a good direction. I can add it to your vet briefing.",
  },
  {
    id: "crp",
    name: "CRP",
    system: "Inflammation",
    unit: "mg/L",
    y1: 4.9,
    y2: 3.2,
    preventive: [0, 3],
    standard: [0, 10],
    tag: "Improving",
    what: "A marker vets use to read inflammation.",
    changed: "Down from 4.9 to 3.2 since last year. Moving toward the preventive range.",
    planChip: "Omega 3 notes",
    ask: "CRP moved from 4.9 to 3.2 since last year. The plan seems to be helping. I can add it to your vet briefing.",
  },
  {
    id: "sdma",
    name: "SDMA",
    system: "Kidney",
    unit: "µg/dL",
    y1: 11,
    y2: 13,
    preventive: [0, 12],
    standard: [0, 14],
    tag: "Drifting up",
    what: "A marker vets use to read kidney function.",
    changed:
      "Up from 11 to 13 since last year. Still inside the standard range, closer to the edge of the preventive range.",
    planChip: "Water and diet notes",
    ask: "SDMA moved from 11 to 13 since last year. That is worth bringing to your vet. I can prepare a short briefing.",
  },
];

export const summary = {
  improved: 9,
  steady: 49,
  look: 4,
} as const;

export type DriftMode = "without" | "with";

/** 0 is the top of the plot, 1 is the bottom. Illustrative, not a lab scale. */
export const driftSeries: Record<DriftMode, number[]> = {
  without: [0.76, 0.66, 0.48, 0.3, 0.14, 0.03],
  with: [0.76, 0.66, 0.48, 0.58, 0.7, 0.76],
};

export const driftCaptions: Record<DriftMode, string[]> = {
  without: [
    "Baseline set. Everything sits in range.",
    "Still steady.",
    "Still inside the standard range. Already drifting.",
    "The line keeps climbing.",
    "A standard range flags it now.",
    "Symptoms show.",
  ],
  with: [
    "Baseline set. Everything sits in range.",
    "Still steady.",
    "Drift shows. The plan updates.",
    "The next retest shows the effect.",
    "Back inside the preventive range.",
    "Steady, with a year of trend behind it.",
  ],
};

export const driftEvents: Record<DriftMode, { year: number; label: string }[]> = {
  without: [
    { year: 0, label: "Baseline set" },
    { year: 2, label: "Drift shows in the preventive range" },
    { year: 4, label: "A standard range flags it" },
    { year: 5, label: "Symptoms show" },
  ],
  with: [
    { year: 0, label: "Baseline set" },
    { year: 2, label: "Drift shows in the preventive range" },
  ],
};
