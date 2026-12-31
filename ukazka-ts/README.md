# Výpočet roční spotřeby a modelových nákladů (React + TypeScript)

Samostatná nová ukázka připravená s pomocí AI **pro veřejné portfolio** z pravidel a scénářů popsaných na úvodní stránce repozitáře. Není exportem interního ani produkčního kódu. Nepoužívá skutečné ceníky, zákaznická data, účty, API ani externí službu. Nejde o kalkulaci konkrétní smlouvy.

## Spuštění a kontrola

Node.js 24, npm; z této složky:

```sh
npm ci --ignore-scripts
npm run build
npm test
npx playwright install chromium --only-shell
npm run test:e2e
```

Playwright při testu sám spustí a ukončí náhled sestavené aplikace (`dist`). Před každým testem v prohlížeči po změně zdrojů znovu spusťte `npm run build`.

Pro samostatné ruční prohlížení po instalaci spusťte v terminálu `npm run dev` a otevřete odkaz z výpisu Vite; ukončíte ho pomocí Ctrl+C. Zadávejte čísla bez oddělovačů tisíců, desetinnou čárku nebo tečku.

- [Výpočetní modul](src/calculation.ts): přepočet měsíce/roku a kWh/MWh, explicitní chybové výsledky, přesná desetinná hranice před zaokrouhlením, složky ceny.
- [Rozhraní v Reactu](src/main.tsx): formulář, výsledek nebo konkrétní odmítnutí; po opravě se výsledek znovu vypočítá.
- [Vitest](tests/calculation.test.ts): hraniční, neplatné a ekvivalentní vstupy i nezávislost záloh na nákladu.
- [Playwright](e2e/calculator.spec.ts): stejný postup skutečným formulářem při šířce 390 px.
- [GitHub Actions](https://github.com/DockyH/kalkulacka-zaloh-demo/actions): historie veřejných běhů, jakmile bude workflow poprvé spuštěn.

## Co má ukázka doložit

Odpovídá dříve popsanému produktovému pravidlu: hranice 15 000 kWh ročně včetně, nad hranicí žádný odhad. Například 1 250,01 kWh měsíčně znamená 15 000,12 kWh ročně, proto ho nelze přijmout jako 15 000 kWh. Chybějící či záporná spotřeba není nula. Stejná roční spotřeba v různých jednotkách musí dát stejnou částku; změna výše zálohy mění porovnání, nikoli odhad nákladů.

Spotřeba se uchovává v celých tisícinách kWh a peníze v haléřích. Složky ceny se zaokrouhlí na celé haléře a následně se sečtou. Modelové ceny (1,50 Kč/kWh energie, 0,50 Kč/kWh distribuce, 120 Kč měsíčně stálé platby) byly zvoleny pouze pro snadnou ruční kontrolu. Neodpovídají žádnému konkrétnímu ceníku ani výsledku dřívějšího živého dema.

## Autorství a hranice

Produktové rozhodování a dřívější příklady vycházejí z práce Hanky Dočekalové v energetice a z veřejné případové studie. Tuto novou, izolovanou implementaci a testovací scénáře připravil AI asistent s využitím těchto podkladů. Nejde o tvrzení, že Hanka ručně napsala každý řádek, ani o náhradu původního systému.
