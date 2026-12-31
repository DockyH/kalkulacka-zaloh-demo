import { useState } from "react";
import { createRoot } from "react-dom/client";
import { estimate, czk, kwh, type Input, type Estimate, type Period, type Unit } from "./calculation";
import "./style.css";

function Results({ result }: { result: Estimate }) {
  if (result.kind === "invalid") return <p role="status" className="notice">
    {result.field === "advance" ? "Zadejte nezápornou zálohu bez mezer (nejvýše devět číslic před čárkou a dvě desetinná místa)."
      : "Zadejte nezápornou spotřebu bez mezer (nejvýše devět číslic před čárkou a tři desetinná místa)."}
  </p>;
  if (result.kind === "out-of-range") return <p role="status" className="notice">
    Roční spotřeba {kwh(result.annualMilliKwh)} kWh překračuje 15 000 kWh. Pro tento rozsah ukázka nemá podklady.
  </p>;
  return <section aria-label="Výsledek" aria-live="polite">
    <p className="annual">Roční spotřeba: <strong data-testid="annual">{kwh(result.annualMilliKwh)} kWh</strong></p>
    <dl>
      <dt>Obchodní složka</dt><dd>{czk(result.energyCents)}</dd>
      <dt>Distribuce</dt><dd>{czk(result.distributionCents)}</dd>
      <dt>Stálé platby</dt><dd>{czk(result.fixedCents)}</dd>
      <dt className="total">Roční náklad</dt><dd className="total" data-testid="annual-cost">{czk(result.totalCents)}</dd>
      <dt>Průměr měsíčně</dt><dd>{czk(result.averageMonthlyCents)}</dd>
      <dt>Dosavadní zálohy za rok</dt><dd>{czk(result.oldAnnualAdvanceCents)}</dd>
      <dt>Rozdíl záloh a nákladu</dt><dd data-testid="difference">{czk(result.annualDifferenceCents)}</dd>
    </dl>
    <p className="muted">Kladný rozdíl znamená modelový přeplatek, záporný nedoplatek.</p>
  </section>;
}

function App() {
  const [input, setInput] = useState<Input>({ consumption: "1250", unit: "kWh", period: "month", advance: "2500" });
  return <main>
    <header>
      <p className="eyebrow">AmiHaTech · technická ukázka</p>
      <h1>Kolik dělá roční spotřeba?</h1>
      <p>Nezávislá demonstrace výpočetního pravidla pro plyn do 15 MWh ročně. Všechny ceny jsou fiktivní, nejde o tarifní kalkulačku.</p>
    </header>
    <div className="grid">
      <form onSubmit={e => e.preventDefault()}>
        <h2>Vstupy</h2>
        <label htmlFor="consumption">Spotřeba</label>
        <input id="consumption" inputMode="decimal" value={input.consumption} onChange={e => setInput({ ...input, consumption: e.currentTarget.value })}/>
        <div className="row">
          <div><label htmlFor="unit">Jednotka</label><select id="unit" value={input.unit} onChange={e => setInput({ ...input, unit: e.currentTarget.value as Unit })}><option>kWh</option><option>MWh</option></select></div>
          <div><label htmlFor="period">Období</label><select id="period" value={input.period} onChange={e => setInput({ ...input, period: e.currentTarget.value as Period })}><option value="month">Měsíčně</option><option value="year">Ročně</option></select></div>
        </div>
        <label htmlFor="advance">Dosavadní měsíční záloha (Kč)</label>
        <input id="advance" inputMode="decimal" value={input.advance} onChange={e => setInput({ ...input, advance: e.currentTarget.value })}/>
        <p className="muted">Modelové ceny: 1,50 Kč/kWh za energii, 0,50 Kč/kWh za distribuci a 120 Kč měsíčně stálé platby.</p>
      </form>
      <div className="card"><h2>Výsledek</h2><Results result={estimate(input)}/></div>
    </div>
  </main>;
}

createRoot(document.getElementById("root")!).render(<App/>);
