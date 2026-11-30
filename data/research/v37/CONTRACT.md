# v37 research contract — 1812 down to the button: the soldier's world, the day of battle, the people, and new sources

The rules of ../v35/CONTRACT.md hold (bilingual {en, ru}; facts only as reputable sources state them; `src` lists only URLs you opened
or saw in a search result — never invent or edit a URL; `vf` V/S/U; `ll: [lat, lon]`; Gregorian `date` plus `date_os`; JSON with
`asof`, rows, `notes`; validate with python3 -m json.tool). English: British spelling, short declarative sentences, typographic ’ “ ”.
Russian: literary, «ёлочки». Apolitical: nothing after 2022.

**Pictures.** Commons file pages often will not open for you. Then give candidates: `cm: ["File name.jpg", …]` — exact file names as
they appear in a Wikipedia article or a Commons search result you saw. The page checks each file's licence itself at view time and
shows only Public Domain, CC0, CC BY or CC BY-SA; so a wrong guess costs nothing, but never make a name up. Prefer works whose makers
died before 1955: Viskovatov's “Historical description of the clothing and arms of the Russian army” plates (1841–62), Richard Knötel's
Uniformkunde (d. 1914), Faber du Faur's 1812 sketches (d. 1857), Albrecht Adam (d. 1862), Peter von Hess (d. 1871), Vereshchagin
(d. 1904), Kivshenko (d. 1895), Roubaud's Borodino panorama (d. 1928), Prokudin-Gorsky's colour photographs of the 1812 places (1911–12).

## material.json (agent A) — `{asof, armies, uniforms, weapons, rations, life, notes}`
- army `{id, n, side (ru|fr), with (for allies: the contingent's state), strength_1812?, t, src, vf}` — Russia (1st and 2nd Western, 3rd
  Reserve, the Danube army), Cossacks, the militias; France and the Grande Armée's contingents (Imperial Guard, line, Poland, Italy,
  Bavaria, Saxony, Westphalia, Württemberg, Baden, the Austrian and Prussian corps, the Confederation of the Rhine, Naples, Spain,
  Portugal, Switzerland, Croatia, Illyria).
- uniform `{id, army, arm (line-infantry|light-infantry|jaegers|grenadiers|guard-infantry|cuirassiers|dragoons|hussars|uhlans|
  chevau-legers|carabiniers|cossacks|horse-artillery|foot-artillery|pioneers|militia|general|officer), n, y, headwear{en,ru},
  coat{en,ru}, colours {coat, facings, collar, cuffs, trousers, headwear, plume, lace, metal ("gold"|"silver"|"brass"|"steel")} as
  #hex (approximate the regulation colour: dark green #1f3b2c for the Russian infantry coat, imperial blue #1c2b5a, white #f2efe6,
  scarlet #b3242a, etc.), kit[{k, t{en,ru}}] (pack, greatcoat, crossbelts, cartridge box, canteen, sabre-briquet, boots, gaiters),
  weapons [weapon ids], weight_kg? (what a man carried, as a source states), wiki, cm, src, vf}` — 40–70 rows: every arm of both
  main armies, the notable contingents, officers and generals, Cossacks, the Moscow and Smolensk militia (опольчение).
- weapon `{id, n, kind (musket|rifle|carbine|pistol|sabre|sword|lance|bayonet|cannon|unicorn|howitzer|mortar|rocket), army, model
  (e.g. “1808 pattern”), calibre, weight, length, range (effective and maximum, with the source's own figures), rate (shots a minute),
  ammo (ball, canister, shell…), crew?, made (works: Tula, Sestroretsk, Izhevsk, Charleville, St-Étienne…), y, t, wiki, cm, src, vf}`
  — 25–45 rows.
- ration `{id, army, period (march|camp|battle|occupation|retreat), items[{n{en,ru}, qty, unit}], per (day|week), t, src, vf}` —
  the regulation and the reality: rusks, groats, salt, meat, vodka; the French requisitions; Moscow's stores; the retreat's horse meat
  and hunger; 12–20 rows.
- life `{id, who (soldier|officer|cossack|militiaman|surgeon|vivandiere|peasant|priest|merchant|noble|child), army?, n{en,ru}, t{en,ru}
  (≤ 600 chars: pay, march distances, sleep, bivouac, medicine and wounds, letters, faith, songs, punishment, lice and cold), quote?
  {ru?, en?, who, src}, src, vf}` — 30–50 rows.

## day.json (agent B) — `{asof, weather, battles, built, notes}`
- weather `{date, date_os, place, ll?, temp (°C or Réaumur as the source gives it, with the unit), sky (clear|fog|cloud|rain|snow|
  frost|wind), t{en,ru}, src, vf}` — every battle day of 1812 and the retreat day by day where sources give it (the Niemen's storm,
  the heat of August, Borodino's morning fog and sun, the first snow, the frosts of November and December): 30–60 rows.
- battles: `{borodino: {sun:{rise, set} (local), field:{center:[lat,lon], features:[{id, n, kind (redoubt|fleche|battery|village|
  church|river|stream|ravine|road|wood|kurgan|command|monument), ll or line:[[lat,lon],…], t, wiki, cm, src, vf}]}, units:[{id, n,
  side (ru|fr), cmd, men?, arm, uniform (a uniform id of material.json if it matches), at:[{h ("05:30"…"20:00"), ll}], t, src, vf}],
  hours:[{h, t{en,ru} (what happened in that hour), voices:[{who, quote{ru?,en?}, src}], src, vf}], people:[{id, n, role, at:[{h, ll}],
  t, src}] (Kutuzov at Gorki, Napoleon at Shevardino, Bagration, Barclay, Raevsky, Davout, Ney, Murat, Eugène, Poniatowski; Durova
  if present; the militia; the priests with the Smolensk icon; the surgeons Larrey and Willie; the villagers of Borodino and
  Semyonovskoye)}, smolensk: same shape lighter, berezina: same shape lighter}` — Borodino in full: 20–30 features with coordinates
  (the field's monuments and Wikipedia give many: the flèches, the Raevsky battery, Shevardino redoubt, Utitsa, Gorki, the Kolocha
  and the Semyonovka), 20–40 units with positions at 3–6 hours, every hour from 05:30 to 20:00.
- built `{id, n, y, ll, kind (fortification|monument|church|reconstruction|bridge|museum|arch), what{en,ru}, wiki, cm, src, vf}` —
  what was built for, during and after 1812: the field works, the Moscow rebuilding commission, the Cathedral of Christ the Saviour
  (the vow of 1812, the first design on the Sparrow Hills), the triumphal arches, the Borodino monuments of 1839 and 1912, the
  Spaso-Borodinsky convent, the Kutuzov tomb, the Alexander Column, the Gallery of 1812 in the Winter Palace: 20–35 rows.

## people.json (agent C) — `{asof, voices, moscow, prices, sources, notes}`
- voice `{id, who, kind (soldier|officer|peasant|townsman|woman|child|priest|merchant|foreigner|noble), side?, date?, place?, ll?,
  quote{ru?, en?} (public domain only, ≤ 400 chars), t{en,ru}, src, vf}` — 40–70 voices of ordinary people of 1812 on both sides:
  memoirs, letters, diaries (Wikisource, Runivers, Gutenberg, the Prozhito corpus where open).
- moscow `{id, date, date_os, ll?, n, t{en,ru}, src, vf}` — the city day by day from the evacuation to the return: the fire's
  progress by district, life under occupation, the churches, the return and the rebuilding; 25–40 rows.
- prices `{id, what{en,ru}, where, y, price, unit, t, src, vf}` — bread, oats, a horse, a serf's quitrent, a soldier's and an officer's
  pay, a recruit's bounty; 15–30 rows.
- sources `{id, n, url (its documentation page), kind (api|iiif|search|corpus|catalogue|tiles), cors (yes|no|unknown — as the
  documentation states, never guessed), licence, what (≤ 300 chars), how (the endpoint pattern as documented), src}` — open sources
  a web page could query live for this atlas: Wikidata SPARQL, Wikimedia Commons API, Europeana, Gallica IIIF, the Library of Congress
  JSON API (Prokudin-Gorsky), the Russian State Library, the Presidential Library, Runivers, Prozhito, PastVu, the Hermitage and
  Russian Museum open collections, OpenStreetMap/Overpass, OpenHistoricalMap, Old Maps Online, David Rumsey; 15–25 rows.
