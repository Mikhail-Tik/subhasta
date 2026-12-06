# Shared entry points: ChronoGlobe (1812, Смута) and the ground atlas (Codex: Crusades, Vikings, Silk Roads)

A proposal, not a merge. Three things both products read or write. Each is changed in the smallest way that lets either side link to and list the other's lessons.

## 1. The link to a moment and its perspective

Two forms are in use:
- the atlas: `#scene=<id>&point=<id>&view=ground&voice=<n>&…`;
- ChronoGlobe: `#ground-<battle>-<HHMM>-<eyes>`.

A claude.ai artifact's link keeps only a plain `#name` (letters, digits, hyphens). The atlas's `key=value` form is lost when a lesson is shared as a preview. The site keeps both forms.

Proposed common grammar, one hyphen-joined token: `#<product>-<scene>[-<when>][-<eyes>]`.

| Product | Link | `<when>` | `<eyes>` |
| --- | --- | --- | --- |
| ChronoGlobe | `#ground-borodino-1000-kutuzov` (already) | HHMM on the battle's clock | `soldier`, `kutuzov`, `napoleon` |
| Atlas | `#atlas-jerusalem-1099-raymond` | the scene's beat id | the point or voice id |

Each side keeps reading its old form and writes the new one. Neither page needs the other's code.

## 2. The archive sheet beside a reconstruction

The atlas's `media/manifest.json` entry and ChronoGlobe's `archive` record (schema 2.3) carry the same facts under different names. Proposed shared names; each side keeps its own extra fields.

| Shared field | Atlas `manifest.json` | ChronoGlobe `archive` |
| --- | --- | --- |
| `file` | `file` | `file` |
| `title` | `title` | `title` (+ `titleOriginal`) |
| `creator`, `date` (of the original) | inside `credit` | `creator`, `date` |
| `holder`, `callNumber` | inside `credit` | `institution`, `callNumber` |
| `itemUrl` | `url` | `itemUrl` |
| `rights`, `rightsUrl` | `license`, `rightsUrl` | `rights`, `rightsUrl` |
| `reading` (what the sheet shows and does not show) | `reading` | `shot` |
| `place` (scene or feature) | `scenes` | `featureId` |

The one rule both already follow: a later view of a place carries its own date next to it (a photograph of 1911 is not the battle of 1812).

## 3. The places on the shared globe

`docs/chrono/field/locations.geojson` (atlas) lists one point feature per scene with `theme, title, place, dateLabel, startYear, endYear, precision, href`. ChronoGlobe can export its lessons in the same shape:
- `theme: "1812"`;
- `href` in the link grammar above;
- `precision` written as the evidence label (подтверждено / упоминается / реконструкция).

A separate file, `locations-1812.geojson`, lets the atlas show ChronoGlobe's lessons without touching its own data. The exporter belongs to ChronoGlobe's branch (`chrono/ground-lesson-1812`) once the shape is agreed.

## What this PR changes

Only this note. No code, no data, no build output.
