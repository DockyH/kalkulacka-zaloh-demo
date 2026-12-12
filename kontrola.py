"""Nezávislý příklad pro portfolio. Přepočet fiktivní spotřeby, bez cen."""

import csv
from fractions import Fraction
from pathlib import Path
import re
import unittest


def posoudit(spotreba: str, jednotka: str, obdobi: str) -> tuple[Fraction, str]:
    """Čísla v CSV mají desetinnou tečku. Příklad podporuje jen kWh a MWh."""
    if not re.fullmatch(r"[0-9]+(?:\.[0-9]+)?", spotreba):
        raise ValueError("Očekávám nezápornou spotřebu.")
    if jednotka not in ("kWh", "MWh") or obdobi not in ("mesic", "rok"):
        raise ValueError("Neznámá jednotka nebo období.")

    # Při porovnání s limitem nesmí zmizet ani zlomek kWh zaokrouhlením.
    rocne_kwh = Fraction(spotreba)
    if jednotka == "MWh":
        rocne_kwh *= 1000
    if obdobi == "mesic":
        rocne_kwh *= 12

    return rocne_kwh, "prijmout" if rocne_kwh <= 15_000 else "odmitnout"


class RozsahUkazky(unittest.TestCase):
    def test_ocekavane_vysledky(self):
        cesta = Path(__file__).with_name("priklady.csv")
        with cesta.open(encoding="utf-8", newline="") as soubor:
            radky = list(csv.DictReader(soubor))
        self.assertEqual(len(radky), 8)
        self.assertEqual(len({r["pripad"] for r in radky}), len(radky))
        for r in radky:
            with self.subTest(pripad=r["pripad"]):
                skutecnost = posoudit(r["spotreba"], r["jednotka"], r["obdobi"])
                ocekavani = Fraction(r["rocne_kWh"]), r["vysledek"]
                self.assertEqual(skutecnost, ocekavani)

    def test_neplatne_vstupy(self):
        for vstup in [("-1", "kWh", "rok"), ("", "kWh", "rok"),
                      ("15", "kW", "rok"), ("15", "MWh", "den")]:
            with self.subTest(vstup=vstup), self.assertRaises(ValueError):
                posoudit(*vstup)


if __name__ == "__main__":
    unittest.main(verbosity=2)
