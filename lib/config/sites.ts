export const MONITORED_SITES = [
  {
    id: "aefera-low",
    name: "Aefera Low",
    url: "https://aeferalow.my.id",
    description: "Aefera Low website",
  },
  {
    id: "fera-gabut",
    name: "Fera Gabut",
    url: "https://feragabut.my.id",
    description: "Fera Gabut personal site",
  },
  {
    id: "api-fera-gabut",
    name: "API Fera Gabut",
    url: "https://api.feragabut.my.id",
    description: "API endpoint for Fera Gabut",
  },
  {
    id: "aefera",
    name: "Aefera",
    url: "https://aefera.me",
    description: "Aefera main site",
  },
] as const;

export type SiteId = (typeof MONITORED_SITES)[number]["id"];

export const CHECK_INTERVAL_MS = 15_000;
export const HISTORY_HOURS = 24;
export const HISTORY_POINTS = 30;
