import countries from "@/app/data/countries.json";

export type Country = (typeof countries)[0];

export type EconDistance = "very close" | "somewhat similar" | "far off";

export interface Guess {
  country: Country;
  econDistance: EconDistance;
}

export interface GameState {
  date: string;
  guesses: Guess[];
  won: boolean;
  lost: boolean;
}

// ----- Date helpers -----

export function getTodayString(): string {
  const now = new Date();
  return `${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}`;
}

function getDayOfYear(date: Date): number {
  const start = new Date(date.getFullYear(), 0, 0);
  const diff = date.getTime() - start.getTime();
  const oneDay = 1000 * 60 * 60 * 24;
  return Math.floor(diff / oneDay);
}

// ----- Mystery country -----

export function getMysteryCountry(): Country {
  const doy = getDayOfYear(new Date());
  const index = doy % countries.length;
  return countries[index];
}

// ----- Clues -----

export type ClueKey =
  | "gdpPerCapita"
  | "exports"
  | "region"
  | "population"
  | "languageFamily"
  | "landmark";

export const CLUE_ORDER: ClueKey[] = [
  "gdpPerCapita",
  "exports",
  "region",
  "population",
  "languageFamily",
  "landmark",
];

export const CLUE_LABELS: Record<ClueKey, string> = {
  gdpPerCapita: "GDP per capita (PPP)",
  exports: "Primary exports",
  region: "Region",
  population: "Population",
  languageFamily: "Language family",
  landmark: "Landmark / Cuisine",
};

export function formatClueValue(key: ClueKey, country: Country): string {
  switch (key) {
    case "gdpPerCapita":
      return `$${country.gdpPerCapita.toLocaleString()} USD`;
    case "exports":
      return country.exports.join(", ");
    case "region":
      return country.region;
    case "population":
      return country.population.toLocaleString();
    case "languageFamily":
      return country.languageFamily;
    case "landmark":
      return country.landmark;
    default:
      return "";
  }
}

// ----- Economic distance -----

export function calcEconDistance(
  guessedGdp: number,
  mysteryGdp: number
): EconDistance {
  const ratio = Math.abs(guessedGdp - mysteryGdp) / mysteryGdp;
  if (ratio <= 0.15) return "very close";
  if (ratio <= 0.40) return "somewhat similar";
  return "far off";
}

// ----- LocalStorage -----

const LS_KEY = "geodata_game_state";

export function loadGameState(): GameState | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (!raw) return null;
    const parsed: GameState = JSON.parse(raw);
    if (parsed.date !== getTodayString()) return null; // stale — new day
    return parsed;
  } catch {
    return null;
  }
}

export function saveGameState(state: GameState): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(LS_KEY, JSON.stringify(state));
}

export function freshGameState(): GameState {
  return {
    date: getTodayString(),
    guesses: [],
    won: false,
    lost: false,
  };
}

// ----- Share text -----

export function buildShareText(guesses: Guess[], won: boolean): string {
  const icons = guesses.map((g) => (g.country.name === getMysteryCountry().name ? "✅" : "❌"));
  if (!won && icons.length < 6) {
    // fill remaining with ❌
  }
  return `🌍 GeoData ${getTodayString()}\n${icons.join("")}\n\nPlay at geodata.game`;
}
