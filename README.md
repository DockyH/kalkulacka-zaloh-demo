![Kalkulačka energií. Webová aplikace. React a TypeScript.](portfolio-uvod.jpg)

# Jak kalkulačka rozlišuje spotřebu a další složky ceny energií

Při práci v energetice jsem lidem vysvětlovala rozdíl mezi cenou energie, distribucí a stálými platbami. Navrhla jsem si k tomu kalkulačky, které začali používat i kolegové.

V navazující webové aplikaci můžete měnit spotřebu i výši zálohy. Veřejná verze pracuje s ukázkovými cenami a vybranými sazbami.

[Vyzkoušet kalkulačku](https://www.docky.cz/demo/kalkulacka-energii/) · [Jak aplikace funguje](https://www.docky.cz/projekty/kalkulacka-energii)

## Co bych automatizovala před výpočtem

Stačí přenést do formuláře měsíční údaj jako roční a i správný vzorec vrátí chybný výsledek. V [nové interaktivní ukázce](automatizace/README.md) porovnáte podklad s návrhem AI. Pět fiktivních zpráv umožní údaj opravit, vrátit k doplnění nebo předat v podobě JSON. Odpovědi modelu jsou simulované. Kontrola se provádí přímo v prohlížeči.

[Jak se kalkulačka vydává s webem](https://github.com/DockyH/DockyH/blob/main/pripady/web.md) · [Dřívější nástroje pro přetoky a smluvní pokuty](https://github.com/DockyH/DockyH/blob/main/pripady/energie.md)

## Hranice veřejné kalkulačky

V demu postupně zvolte **Plyn → Měsíční průměr → kWh**. Ukázkové ceny nechte beze změny. Demo pokrývá spotřebu do 15 MWh za rok včetně.

| Za měsíc | Přepočet na rok | Co má demo udělat |
|---:|---:|---|
| 1 249 kWh | 14 988 kWh | Zobrazit výsledek |
| 1 250 kWh | 15 000 kWh | Přijmout i přesnou hranici |
| 1 251 kWh | 15 012 kWh | Upozornit na překročení rozsahu |

**Rozdíl jediné kilowatthodiny za měsíc rozhodne o tom, zda má aplikace vůbec podklady pro výpočet.** Nad hranicí by částka spočítaná podle posledního dostupného pásma mohla vypadat věrohodně, i když pro danou spotřebu už v demu nemám odpovídající data.

Vraťte se na 1 250 kWh měsíčně. Potom zadejte 15 MWh **ročně**. Při shodných ostatních údajích musí vyjít stejný roční náklad. Tím lze ověřit zároveň převod jednotek, volbu období a návrat z chybového stavu.

### Co se stalo v prohlížeči

Při kontrole v Chromu 12. prosince 2026 proběhla posloupnost **1 250 → 1 251 → 1 250 kWh za měsíc**. Na přesné hranici ukázalo demo zálohu 2 703 Kč. Po překročení limitu místo částky požádalo o opravu vstupu. Po návratu na původní hodnotu se znovu zobrazilo 2 703 Kč. Jde o výsledek tehdejších modelových vstupů, bez ověření správnosti ceníku.

## Jak jsem k návrhu přistoupila

Chtěla jsem, aby si člověk mohl zkontrolovat obchodní cenu, distribuci i stálé platby zvlášť. Z toho vychází jednoduchý test. Když změním pouze výši dosavadní zálohy, změní se porovnání plateb. Odhad ročních nákladů musí zůstat stejný.

V projektu určuji pravidla a očekávané chování. Při vývoji využívám AI. Výsledky porovnávám s původními příklady a kontroluji i situace, ve kterých má aplikace výpočet zastavit.

Současná aplikace odděluje výpočet v TypeScriptu od formuláře v Reactu. Výpočetní pravidla lze ověřit ve Vitestu a průchod formulářem v Playwrightu. U veřejného dema se už při sestavení omezuje rozsah dat na dvě sazby elektřiny a tři pásma plynu.

## Veřejný TypeScript a React: malý ověřitelný výřez

[Spustitelná samostatná ukázka](ukazka-ts/README.md) převádí dříve popsané hranice a chování formuláře do nového veřejného kódu. Prohlédnout lze [výpočet](ukazka-ts/src/calculation.ts), [rozhraní](ukazka-ts/src/main.tsx), [hraniční testy](ukazka-ts/tests/calculation.test.ts) i [cestu formulářem](ukazka-ts/e2e/calculator.spec.ts). Modelové ceny jsou fiktivní. Ukázka není zkopírována z interní aplikace.

[Historie veřejných CI běhů](https://github.com/DockyH/kalkulacka-zaloh-demo/actions) · [Konfigurace ověření](.github/workflows/verify.yml)

## Jak ověřit pravidlo bez webu

S pomocí AI jsem pro portfolio připravila [kontrolní příklad v Pythonu](kontrola.py) a [tabulku očekávaných hodnot](priklady.csv). Ukázka ověřuje přepočet a hranici na fiktivních datech. Nepoužívá ceníky ani nevolá web.

Ve složce s oběma soubory spusťte v Pythonu 3.9 nebo novějším tento příkaz.

```sh
python3 kontrola.py
```

Skript porovná každou hodnotu s předem zapsaným ročním přepočtem a očekávaným rozhodnutím. Zvlášť odmítne záporný údaj, prázdné pole i nepodporované jednotky. Při neshodě vypíše chybu a skončí s nenulovým kódem.

---

[Katalog projektů](https://github.com/DockyH/DockyH/blob/main/katalog.md) · [Hana Dočekalová](https://github.com/DockyH) · [Kontakt](mailto:h.docekalova@docky.cz)
