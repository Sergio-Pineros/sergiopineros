import type { SpecNode } from "./specSchema";

export const balancesSpec: SpecNode = {
  type: "stack",
  children: [
    {
      type: "grid",
      cols: 3,
      children: [
        { type: "stat", label: "Total owed", value: "$12,480", delta: "up 2.4%", tone: "neutral" },
        { type: "stat", label: "Accounts", value: "4", delta: "1 new", tone: "good" },
        { type: "stat", label: "Next due", value: "$640", delta: "in 9 days", tone: "warn" },
      ],
    },
    {
      type: "card",
      title: "Balance over 12 months",
      children: [
        {
          type: "line",
          labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
          series: [14200, 13840, 13610, 13100, 12880, 12420, 12110, 11840, 11620, 11400, 11920, 12480],
          unit: "USD",
        },
      ],
    },
    {
      type: "card",
      title: "Accounts",
      children: [
        {
          type: "list",
          rows: [
            { label: "Sample Card", value: "$6,240", tag: "Credit" },
            { label: "Sample Auto", value: "$3,180", tag: "Auto" },
            { label: "Sample Bank loan", value: "$2,060", tag: "Personal" },
            { label: "Sample Card two", value: "$1,000", tag: "Credit" },
          ],
        },
      ],
    },
  ],
};

export const payoffSpec: SpecNode = {
  type: "stack",
  children: [
    { type: "stat", label: "Left to pay", value: "$3,200", delta: "down $1,400", tone: "good" },
    {
      type: "card",
      title: "Remaining balance",
      children: [
        {
          type: "bar",
          labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun"],
          values: [9800, 8600, 7400, 6100, 4700, 3200],
          unit: "USD",
        },
      ],
    },
    {
      type: "card",
      title: "Where payments go",
      children: [
        {
          type: "donut",
          segments: [
            { label: "Sample Card", value: 46 },
            { label: "Sample Auto", value: 34 },
            { label: "Sample Bank loan", value: 20 },
          ],
        },
      ],
    },
  ],
};

export const walletSpec: SpecNode = {
  type: "stack",
  children: [
    { type: "stat", label: "Wallet total", value: "$6,480", delta: "up $120", tone: "neutral" },
    {
      type: "card",
      title: "By card",
      children: [
        {
          type: "donut",
          segments: [
            { label: "Sample Card", value: 58 },
            { label: "Sample Auto", value: 27 },
            { label: "Sample Bank loan", value: 15 },
          ],
        },
      ],
    },
    {
      type: "card",
      title: "Cards",
      children: [
        {
          type: "list",
          rows: [
            { label: "Sample Card", value: "$3,760", tag: "Rewards" },
            { label: "Sample Auto", value: "$1,740", tag: "Low limit left" },
            { label: "Sample Bank loan", value: "$980", tag: "Rewards" },
          ],
        },
      ],
    },
  ],
};

export const PRESETS = {
  Balances: balancesSpec,
  "Payoff plan": payoffSpec,
  Wallet: walletSpec,
} as const;

export type PresetName = keyof typeof PRESETS;

export function presetText(name: PresetName) {
  return JSON.stringify(PRESETS[name], null, 2);
}
