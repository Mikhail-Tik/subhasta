# 1812 — the reference pack for the 1:1 reconstruction

Pictures that the modellers of the time machine work from: what a uniform, a cuirass, a redoubt and a field looked like.
`manifest.json` lists every file with its institution, the object's page, the licence or rights as the institution gives them,
the full-resolution original (`u`), and what it is for (`for.uniform` = an id of `chrono/src/data/eras/1812/uniforms.generated.json`,
`for.place`). Files here are not shown on the website or in ChronoGlobe: rows marked `use: "reference"` are book plates whose
scan states no rights (published 1899–1902, public domain in the United States by date), and `preview_only` rows are Europeana's
400 px previews of watercolours whose archive could not be reached from the cloud (open `at` in a browser for the full image).

- `plates/` — A. V. Viskovatov, *Историческое описание одежды и вооружения российских войск*, 2nd edition (St Petersburg,
  1899–1902), plates lithographed by A. I. Wilborg; scans from the Presidential Library (prlib.ru) on the Internet Archive.
  Part 10 (infantry 1801–1825): plates 1307–1314; part 11 (army cavalry): 1414, 1418, 1421, 1423; part 15 (guard cavalry):
  2070, 2071, 2073.
- `borodino/` — the field in 1911 (Prokudin-Gorsky, Library of Congress), the plan of the battle published in 1824 (Internet
  Archive), and watercolours from the von Martens album “Vom Ausmarsch bis Moskau” (State Archives of Baden-Württemberg, CC BY 3.0).

More: `python3 -I tools/harvest_pics.py SPEC.json OUT.json --out data/research/refs/1812/<folder> --max 2400`; to find a plate,
`--find ia:<identifier> "ЛЕЙБ"` reads the scan's recognised captions.
