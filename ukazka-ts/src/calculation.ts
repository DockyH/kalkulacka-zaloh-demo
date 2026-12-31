// Samostatná ukázka pro portfolio. Ceny jsou fiktivní, nikoli ceník.
export type Unit = "kWh" | "MWh";
export type Period = "month" | "year";
export const LIMIT_MILLI_KWH = 15_000_000n;
const MODEL = { energy: 150n, distribution: 50n, fixedMonthly: 12_000n } as const;

export type Input = { consumption: string; unit: Unit; period: Period; advance: string };
export type Estimate =
  | { kind: "invalid"; field: "consumption" | "advance" | "settings" }
  | { kind: "out-of-range"; annualMilliKwh: bigint }
  | { kind: "ok"; annualMilliKwh: bigint; energyCents: bigint; distributionCents: bigint;
      fixedCents: bigint; totalCents: bigint; averageMonthlyCents: bigint;
      oldAnnualAdvanceCents: bigint; annualDifferenceCents: bigint };

// Přesný převod textu na celé jednotky (tisíciny kWh / haléře).
// Zadaná nula je platná, prázdný vstup není nula.
function decimalToInt(raw: string, places: number): bigint | null {
  const match = /^(\d{1,9})(?:[.,](\d+))?$/.exec(raw.trim());
  if (!match || !match[1] || (match[2]?.length ?? 0) > places) return null;
  return BigInt(match[1]) * 10n ** BigInt(places) +
    BigInt((match[2] ?? "").padEnd(places, "0") || "0");
}

const roundPositive = (n: bigint, d: bigint): bigint => (n + d / 2n) / d;

export function estimate(input: Input): Estimate {
  const amount = decimalToInt(input.consumption, 3);
  if (amount === null) return { kind: "invalid", field: "consumption" };
  if (!["kWh", "MWh"].includes(input.unit) || !["month", "year"].includes(input.period))
    return { kind: "invalid", field: "settings" };
  const annualMilliKwh = amount * (input.unit === "MWh" ? 1000n : 1n) *
    (input.period === "month" ? 12n : 1n);
  // Hranice se kontroluje před jakýmkoli zaokrouhlením ceny nebo zobrazení.
  if (annualMilliKwh > LIMIT_MILLI_KWH) return { kind: "out-of-range", annualMilliKwh };
  const advance = decimalToInt(input.advance, 2);
  if (advance === null) return { kind: "invalid", field: "advance" };
  const energyCents = roundPositive(annualMilliKwh * MODEL.energy, 1000n);
  const distributionCents = roundPositive(annualMilliKwh * MODEL.distribution, 1000n);
  const fixedCents = 12n * MODEL.fixedMonthly;
  const totalCents = energyCents + distributionCents + fixedCents;
  const oldAnnualAdvanceCents = 12n * advance;
  return { kind: "ok", annualMilliKwh, energyCents, distributionCents, fixedCents,
    totalCents, averageMonthlyCents: roundPositive(totalCents, 12n),
    oldAnnualAdvanceCents, annualDifferenceCents: oldAnnualAdvanceCents - totalCents };
}

export function kwh(milli: bigint): string {
  const part = (milli % 1000n).toString().padStart(3, "0").replace(/0+$/, "");
  return (milli / 1000n).toLocaleString("cs-CZ") + (part ? "," + part : "");
}
export const czk = (cents: bigint) => (Number(cents) / 100).toLocaleString("cs-CZ", { style: "currency", currency: "CZK" });
