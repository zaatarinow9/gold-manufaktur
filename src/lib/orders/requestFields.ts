/**
 * The fixed details every request asks for, on the shop and in the dashboard's
 * workshop order: the karat (always one of these four) and a free-text box
 * for wishes such as a name to engrave or a stone. They replace the old
 * per-product questions.
 */
export const requestKaratValues = ["14", "18", "21", "22"] as const;

export type RequestKarat = (typeof requestKaratValues)[number];

/** The fineness stamped on gold of each karat. */
export const karatHallmarks: Record<RequestKarat, string> = {
  "14": "585",
  "18": "750",
  "21": "875",
  "22": "916",
};

export const requestFieldKeys = {
  details: "details",
  karat: "karat",
  showroomVisit: "showroom_visit",
} as const;

export function formatKaratOption(karat: RequestKarat, unit: string) {
  return `${karat} ${unit} (${karatHallmarks[karat]})`;
}

export function isRequestKarat(value: unknown): value is RequestKarat {
  return typeof value === "string" && (requestKaratValues as readonly string[]).includes(value);
}
