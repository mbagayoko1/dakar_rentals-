export const EASE_OUT_EXPO: [number, number, number, number] = [0.65, 0.05, 0.36, 1];

export const DURATIONS = {
  micro: 0.2,
  standard: 0.6,
  hero: 1.2,
} as const;

export const NEIGHBORHOODS = [
  "Almadies",
  "Ngor",
  "Yoff",
  "Mermoz",
  "Sacré-Cœur",
  "Plateau",
  "Point E",
  "Fann",
  "Mamelles",
  "Ouakam",
  "Liberté 6",
  "Sicap Baobab",
  "Saly",
  "Somone",
  "Nianing",
] as const;

export type Neighborhood = (typeof NEIGHBORHOODS)[number];

export function formatXOF(amount: number): string {
  return (
    new Intl.NumberFormat("fr-SN", {
      useGrouping: true,
    })
      .format(amount)
      .replace(/\s/g, " ") + " FCFA"
  );
}

export function formatXOFMonthly(amount: number): string {
  return formatXOF(amount) + " / mois";
}
