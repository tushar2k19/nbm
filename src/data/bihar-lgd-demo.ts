/**
 * Demo location list for Bihar only.
 * District and block codes are Local Government Directory (LGD) codes
 * (lgdirectory.gov.in), snapshot used for this demo: 2 Sep 2026.
 * Loaded in memory — not fetched from a database.
 */

export type LgdPlace = {
  code: number;
  name: string;
};

export type LgdDistrict = LgdPlace & {
  blocks: LgdPlace[];
};

export const BIHAR_LGD_DISTRICTS: LgdDistrict[] = [
  {
    code: 212,
    name: "Patna",
    blocks: [
      { code: 1946, name: "Athamalgola" },
      { code: 1947, name: "Bakhtiarpur" },
      { code: 1948, name: "Barh" },
      { code: 1949, name: "Belchchi" },
      { code: 1950, name: "Bihta" },
      { code: 1951, name: "Bikram" },
      { code: 1952, name: "Daniyawan" },
      { code: 1953, name: "Dhanarua" },
      { code: 1954, name: "Dinapur" },
      { code: 1955, name: "Dulhin Bazar" },
    ],
  },
  {
    code: 196,
    name: "Gaya",
    blocks: [
      { code: 1732, name: "Amas" },
      { code: 1733, name: "Atri" },
      { code: 1734, name: "Bankey Bazar" },
      { code: 1735, name: "Barachatti" },
      { code: 1736, name: "Belaganj" },
      { code: 1737, name: "Bodhgaya" },
      { code: 1738, name: "Dobhi" },
      { code: 1739, name: "Dumaria" },
      { code: 1740, name: "Fatehpur" },
      { code: 1741, name: "Gaya Town" },
    ],
  },
  {
    code: 209,
    name: "Nalanda",
    blocks: [
      { code: 1894, name: "Asthawan" },
      { code: 1895, name: "Ben" },
      { code: 1896, name: "Biharsharif" },
      { code: 1897, name: "Bind" },
      { code: 1898, name: "Chandi" },
      { code: 1899, name: "Ekangarsarai" },
      { code: 1900, name: "Giriak" },
      { code: 1901, name: "Harnaut" },
      { code: 1902, name: "Hilsa" },
      { code: 1903, name: "Islampur" },
    ],
  },
];

export function isBiharState(stateLabel: string): boolean {
  return stateLabel.trim().toLowerCase() === "bihar";
}

export function lgdPlaceLabel(place: LgdPlace): string {
  return `${place.name} (LGD ${place.code})`;
}

export function biharDistrictByName(name: string): LgdDistrict | undefined {
  return BIHAR_LGD_DISTRICTS.find((district) => district.name === name);
}

/** Saved free-text values stay selectable so older rows still open in the form. */
export function withCurrentPlace(places: LgdPlace[], current: string): LgdPlace[] {
  const trimmed = current.trim();
  if (!trimmed || places.some((place) => place.name === trimmed)) return places;
  return [{ code: 0, name: trimmed }, ...places];
}
