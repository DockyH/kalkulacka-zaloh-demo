import { describe, expect, it } from "vitest";
import { estimate, kwh, czk, type Input } from "../src/calculation";

const base: Input = { consumption: "1250", unit: "kWh", period: "month", advance: "2500" };
const ok = (p: Partial<Input> = {}) => {
  const r = estimate({ ...base, ...p });
  if (r.kind !== "ok") throw Error("Očekáván platný výsledek");
  return r;
};

describe("Přepočet a hranice rozsahu", () => {
  it.each([
    ["0", "kWh", "year", 0n], ["1249", "kWh", "month", 14_988_000n],
    ["1250", "kWh", "month", 15_000_000n], ["1.25", "MWh", "month", 15_000_000n],
    ["15", "MWh", "year", 15_000_000n], ["1,25", "MWh", "month", 15_000_000n]
  ] as const)("přijme %s %s %s", (consumption, unit, period, annual) => {
    expect(ok({ consumption, unit, period }).annualMilliKwh).toBe(annual);
  });
  it.each([
    ["1251", "kWh", "month", 15_012_000n], ["15.001", "MWh", "year", 15_001_000n],
    ["1250.01", "kWh", "month", 15_000_120n],
    ["15000.001", "kWh", "year", 15_000_001n], ["1250.001", "kWh", "month", 15_000_012n]
  ] as const)("odmítne %s %s %s bez zaokrouhlení", (consumption, unit, period, annualMilliKwh) => {
    expect(estimate({ ...base, consumption, unit, period })).toEqual({ kind: "out-of-range", annualMilliKwh });
  });
  it.each(["", "-1", "abc", "1e3", "12,3,4", "0.0001", "1234567890", "1 000"])("odmítne neplatný vstup %j", consumption => {
    expect(estimate({ ...base, consumption })).toEqual({ kind: "invalid", field: "consumption" });
  });
  it.each(["", "-1", "1.001"])("odmítne neplatnou zálohu %j", advance => {
    expect(estimate({ ...base, advance })).toEqual({ kind: "invalid", field: "advance" });
  });
  it("zobrazí přesný roční přepočet i nad bezpečným rozsahem Number", () => {
    const r = estimate({ ...base, consumption: "999999999.999", unit: "MWh" });
    expect(r.kind).toBe("out-of-range");
    if (r.kind === "out-of-range") expect(kwh(r.annualMilliKwh).replace(/\s/g, "")).toBe("11999999999988");
  });
  it("odmítne nepodporované jednotky a období i za běhu", () => {
    expect(estimate({ ...base, unit: "kW" as Input["unit"] }).kind).toBe("invalid");
    expect(estimate({ ...base, period: "day" as Input["period"] }).kind).toBe("invalid");
  });
});

describe("Modelové složky a nezávislost záloh", () => {
  it("vypočte samostatné hodnoty a součet", () => {
    expect(ok()).toMatchObject({ energyCents: 2_250_000n, distributionCents: 750_000n,
      fixedCents: 144_000n, totalCents: 3_144_000n, averageMonthlyCents: 262_000n,
      oldAnnualAdvanceCents: 3_000_000n, annualDifferenceCents: -144_000n });
  });
  it("změna zálohy neovlivní roční náklad", () => {
    const a = ok(), b = ok({ advance: "2700" });
    expect(b.totalCents).toBe(a.totalCents);
    expect(b.annualDifferenceCents).toBe(96_000n);
  });
  it("ekvivalentní jednotky i období vrátí stejný náklad", () => {
    expect(ok({ consumption: "15", unit: "MWh", period: "year" })).toEqual(ok());
  });
  it("zaokrouhlí každou složku na haléře a následně součet i průměr", () => {
    expect(ok({ consumption: "0.010", period: "year" })).toMatchObject({
      energyCents: 2n, distributionCents: 1n, fixedCents: 144_000n,
      totalCents: 144_003n, averageMonthlyCents: 12_000n
    });
    expect(ok({ consumption: "0.030", period: "year" })).toMatchObject({
      energyCents: 5n, distributionCents: 2n, totalCents: 144_007n, averageMonthlyCents: 12_001n
    });
  });
  it("záloha v haléřích se násobí přesně a nemění náklad", () => {
    const r = ok({ advance: "2500,01" });
    expect(r.oldAnnualAdvanceCents).toBe(3_000_012n);
    expect(r.totalCents).toBe(ok().totalCents);
    expect(r.annualDifferenceCents).toBe(-143_988n);
  });
  it("formát kWh zachová desetiny, setiny a tisíciny bez koncových nul", () => {
    expect(kwh(1_100n)).toBe("1,1");
    expect(kwh(1_010n)).toBe("1,01");
    expect(kwh(1_001n)).toBe("1,001");
    expect(kwh(1_000n)).toBe("1");
  });
  it("formát Kč zachová haléře, znaménko a českou měnu", () => {
    expect(czk(101n).replace(/\s/g, "")).toBe("1,01Kč");
    expect(czk(-105n).replace(/\s/g, "")).toBe("-1,05Kč");
    expect(czk(0n).replace(/\s/g, "")).toBe("0,00Kč");
  });
  it("nula nezruší stálé platby", () => {
    expect(ok({ consumption: "0" })).toMatchObject({ energyCents: 0n, distributionCents: 0n, totalCents: 144_000n });
  });
});
