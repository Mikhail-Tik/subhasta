# v38 — the film of 1812 (ChronoGlobe), sources of the era package

`minard/` — Charles Joseph Minard, *Carte figurative des pertes successives en hommes de l’Armée Française dans la campagne de Russie
1812–1813* (Paris, 1869), as digitised in Michael Friendly’s HistData (`Minard.troops`, `Minard.cities`, `Minard.temp`). Fetched on
30 November 2026 from the Rdatasets mirror on GitHub:
https://raw.githubusercontent.com/vincentarelbundock/Rdatasets/master/csv/HistData/Minard.troops.csv (and `Minard.cities.csv`,
`Minard.temp.csv` beside it). Flag S: a digitisation of the chart, not the chart itself. HistData is distributed under GPL-2 | GPL-3 (CRAN, version 1.0.0); its
documentation gives Leland Wilkinson's *The Grammar of Graphics* file as the source of these tables. Before a commercial release the
table should be read off the chart again (the chart is in the public domain) and checked against this one: see `chrono/LICENSES.md`. The chart’s geography is schematic; its numbers
are Minard’s own (after Thiers, Ségur, Fezensac, Chambray and Jacob). Temperatures are in degrees Réaumur (× 1.25 = °C); dates are given
on the retreat only.

`python3 -I tools/gen_era_1812.py` reads these tables and `data/research/v36/war1812.json` and writes
`chrono/src/data/eras/1812/vectors.generated.json` (the Grande Armée’s three columns, going in and coming out, with strengths along the
way and the dates Minard and the research record give). Generated files are not edited by hand.

**Minard's geography on a globe.** The chart is a flow diagram: its bands run beside each other, not along the roads, and a town can
stand far from its place (his Gzhatsk is 38 km west of the town; the foot of the retreat at Kovno is 55 km south of it). The generator
puts it on the globe by one rule, written out above `PIN` in `tools/gen_era_1812.py`: a node Minard drew at a town stands on that town
(coordinates from the package's own list of places); a node between two towns keeps its place between them; the end of a line that
names no town stays where he drew it; the numbers are untouched. Twenty-six nodes are moved, by 18 km on average. Two things this does
not settle, for the historian's pass in Phase 2: the leg from Moscow to Maloyaroslavets is still Minard's straight band (the literature
has the army leave by the Old Kaluga road and cross to the New one by Fominskoye and Borovsk — to be sourced and entered in the research
record before the line is drawn that way), and the columns towards Polotsk and Riga start beside Kovno as he drew them (the literature
has Macdonald cross at Tilsit — to be sourced the same way).
