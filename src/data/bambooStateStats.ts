export type BambooStateStats = {
  id: string;
  name: string;
  hasCoverage: boolean;
};

/** 26 states with NBM bamboo coverage (authoritative list) */
export const COVERAGE_STATE_IDS = [
  "andhra-pradesh",
  "arunachal-pradesh",
  "assam",
  "bihar",
  "chhattisgarh",
  "gujarat",
  "himachal-pradesh",
  "jammu-kashmir",
  "jharkhand",
  "karnataka",
  "kerala",
  "madhya-pradesh",
  "maharashtra",
  "manipur",
  "meghalaya",
  "mizoram",
  "nagaland",
  "odisha",
  "punjab",
  "rajasthan",
  "sikkim",
  "tamil-nadu",
  "telangana",
  "tripura",
  "uttar-pradesh",
  "uttarakhand",
] as const;

/** Maps GeoJSON NAME_1 / variant spellings → canonical stats id */
const GEO_NAME_ALIASES: Record<string, string> = {
  "andaman and nicobar": "andaman-nicobar",
  "andaman and nicobar islands": "andaman-nicobar",
  "andhra pradesh": "andhra-pradesh",
  "arunachal pradesh": "arunachal-pradesh",
  assam: "assam",
  bihar: "bihar",
  chandigarh: "chandigarh",
  chhattisgarh: "chhattisgarh",
  "dadra and nagar haveli": "dnh-dd",
  "daman and diu": "dnh-dd",
  "dadra and nagar haveli and daman and diu": "dnh-dd",
  delhi: "delhi",
  "nct of delhi": "delhi",
  goa: "goa",
  gujarat: "gujarat",
  haryana: "haryana",
  "himachal pradesh": "himachal-pradesh",
  "jammu and kashmir": "jammu-kashmir",
  jharkhand: "jharkhand",
  karnataka: "karnataka",
  kerala: "kerala",
  ladakh: "ladakh",
  lakshadweep: "lakshadweep",
  "madhya pradesh": "madhya-pradesh",
  maharashtra: "maharashtra",
  manipur: "manipur",
  meghalaya: "meghalaya",
  mizoram: "mizoram",
  nagaland: "nagaland",
  odisha: "odisha",
  orissa: "odisha",
  puducherry: "puducherry",
  punjab: "punjab",
  rajasthan: "rajasthan",
  sikkim: "sikkim",
  "tamil nadu": "tamil-nadu",
  telangana: "telangana",
  tripura: "tripura",
  "uttar pradesh": "uttar-pradesh",
  uttarakhand: "uttarakhand",
  uttaranchal: "uttarakhand",
  "west bengal": "west-bengal",
};

const coverageSet = new Set<string>(COVERAGE_STATE_IDS);

export const bambooStateStats: BambooStateStats[] = [
  { id: "maharashtra", name: "Maharashtra", hasCoverage: coverageSet.has("maharashtra") },
  { id: "telangana", name: "Telangana", hasCoverage: coverageSet.has("telangana") },
  { id: "himachal-pradesh", name: "Himachal Pradesh", hasCoverage: coverageSet.has("himachal-pradesh") },
  { id: "chhattisgarh", name: "Chhattisgarh", hasCoverage: coverageSet.has("chhattisgarh") },
  { id: "gujarat", name: "Gujarat", hasCoverage: coverageSet.has("gujarat") },
  { id: "mizoram", name: "Mizoram", hasCoverage: coverageSet.has("mizoram") },
  { id: "arunachal-pradesh", name: "Arunachal Pradesh", hasCoverage: coverageSet.has("arunachal-pradesh") },
  { id: "assam", name: "Assam", hasCoverage: coverageSet.has("assam") },
  { id: "tripura", name: "Tripura", hasCoverage: coverageSet.has("tripura") },
  { id: "madhya-pradesh", name: "Madhya Pradesh", hasCoverage: coverageSet.has("madhya-pradesh") },
  { id: "odisha", name: "Odisha", hasCoverage: coverageSet.has("odisha") },
  { id: "karnataka", name: "Karnataka", hasCoverage: coverageSet.has("karnataka") },
  { id: "meghalaya", name: "Meghalaya", hasCoverage: coverageSet.has("meghalaya") },
  { id: "nagaland", name: "Nagaland", hasCoverage: coverageSet.has("nagaland") },
  { id: "manipur", name: "Manipur", hasCoverage: coverageSet.has("manipur") },
  { id: "sikkim", name: "Sikkim", hasCoverage: coverageSet.has("sikkim") },
  { id: "jharkhand", name: "Jharkhand", hasCoverage: coverageSet.has("jharkhand") },
  { id: "uttar-pradesh", name: "Uttar Pradesh", hasCoverage: coverageSet.has("uttar-pradesh") },
  { id: "bihar", name: "Bihar", hasCoverage: coverageSet.has("bihar") },
  { id: "andhra-pradesh", name: "Andhra Pradesh", hasCoverage: coverageSet.has("andhra-pradesh") },
  { id: "tamil-nadu", name: "Tamil Nadu", hasCoverage: coverageSet.has("tamil-nadu") },
  { id: "uttarakhand", name: "Uttarakhand", hasCoverage: coverageSet.has("uttarakhand") },
  { id: "kerala", name: "Kerala", hasCoverage: coverageSet.has("kerala") },
  { id: "punjab", name: "Punjab", hasCoverage: coverageSet.has("punjab") },
  { id: "rajasthan", name: "Rajasthan", hasCoverage: coverageSet.has("rajasthan") },
  { id: "jammu-kashmir", name: "Jammu & Kashmir", hasCoverage: coverageSet.has("jammu-kashmir") },
  { id: "west-bengal", name: "West Bengal", hasCoverage: coverageSet.has("west-bengal") },
  { id: "goa", name: "Goa", hasCoverage: coverageSet.has("goa") },
  { id: "haryana", name: "Haryana", hasCoverage: coverageSet.has("haryana") },
  { id: "delhi", name: "Delhi", hasCoverage: coverageSet.has("delhi") },
  { id: "ladakh", name: "Ladakh", hasCoverage: coverageSet.has("ladakh") },
  { id: "chandigarh", name: "Chandigarh", hasCoverage: coverageSet.has("chandigarh") },
  { id: "puducherry", name: "Puducherry", hasCoverage: coverageSet.has("puducherry") },
  { id: "andaman-nicobar", name: "Andaman & Nicobar", hasCoverage: coverageSet.has("andaman-nicobar") },
  { id: "lakshadweep", name: "Lakshadweep", hasCoverage: coverageSet.has("lakshadweep") },
  { id: "dnh-dd", name: "Dadra & Nagar Haveli and Daman & Diu", hasCoverage: coverageSet.has("dnh-dd") },
];

const statsById = new Map(bambooStateStats.map((state) => [state.id, state]));

export function normalizeGeoName(geoName: string): string | null {
  const key = geoName.trim().toLowerCase();
  return GEO_NAME_ALIASES[key] ?? null;
}

export function getStateByGeoName(geoName: string): BambooStateStats | null {
  const id = normalizeGeoName(geoName);
  if (!id) return null;
  return statsById.get(id) ?? null;
}

export function getStateById(id: string): BambooStateStats | undefined {
  return statsById.get(id);
}

export const implementingStates = bambooStateStats.filter((state) => state.hasCoverage);

export function getChoroplethColor(hasCoverage: boolean): string {
  return hasCoverage ? "#2d7a47" : "#e2e8e4";
}
