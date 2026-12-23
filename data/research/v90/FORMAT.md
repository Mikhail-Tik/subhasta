# Запись исследования полосы R (эпоха революции) — формат

Каждый файл `data/research/v90/raw/<группа>.json` — один объект:

```json
{
  "group": "A",
  "editions": { "<edition-id>": {
      "source_type": "memoir | archival_doc | academic_monograph | literary_work | state_standard | museum_catalog | map_dataset",
      "author_or_institution": "Н. А. Соколов", "title": "Убийство царской семьи. Берлин: Слово, 1925", "year": 1925,
      "url": "https://archive.org/details/<item>", "host": "facsimile",
      "note": "Постраничная копия Internet Archive; страницы — по колонтитулу (page_numbers.json), где его нет — лист копии." } },
  "people": { "<person-id>": { "name": "Николай II", "full": "Николай Александрович Романов", "life": "1868–1918" } },
  "chapters": [ {
      "id": "p0-capital", "title": "Призрак", "subtitle": "Пролог. Маркс и «Капитал»", "mood": "<id из списка>",
      "place": {"name": "Лондон", "coord": {"lat": 51.5194, "lng": -0.1269}},
      "places": [{"id": "london", "name": "Лондон", "lat": 51.5074, "lng": -0.1278, "kind": "city", "rank": 1, "emphasis": true}],
      "beats": [ {
          "id": "rev-p0-capital-1", "what": "Выходит первый том «Капитала»",
          "caption": "до 180 знаков, по-русски, живо, читается за 6 секунд",
          "where": {"name": "Гамбург", "coord": {"lat": 53.55, "lng": 9.99}},
          "date": "1867-09-14", "time": "12:00", "precision": "day | month",
          "durationSec": 16, "kind": "battle | combat | siege | movement | decision | diplomacy | people | culture",
          "people": ["marx"],
          "camera": {"target": {"lat": 53.55, "lng": 9.99}, "distance": 900, "pitch": 52, "bearing": 0, "transitionMs": 3500},
          "sources": [{"edition": "<edition-id>", "cite": "с. 123", "flag": "V | S"}],
          "life": "необязательно: одна деталь быта, денег, одежды, цен этой сцены с собственным источником в sources",
          "check": "что именно прочитано и где (лист/страница), для второго чтения" } ],
      "exam": {"dates": ["1905 г. — …"], "figures": ["…"], "terms": ["…"], "takeaway": "вывод главы по ИКС",
               "refs": [], "src": [["<edition-id>", "где"]]}
  } ],
  "voices": [ { "id": "rev-voice-…", "chapter": "p0-capital", "date_ns": "1867-09-14", "region": "capital | city | front | province | abroad",
      "lens": "power | word | image | life | exam", "kind": "official | witness | reflection", "headline": "до 70 знаков",
      "context": "до 260 знаков", "excerpt": {"text": "дословно", "lang": "ru"}, "source": "<edition-id>", "citation_detail": "с. 12",
      "flag": "V", "people": ["…"], "place": {"name": "…", "lat": 0, "lng": 0} } ],
  "not_found": ["что искал и не нашёл"]
}
```

Правила (`CLAUDE.md` §8): без Википедии и её зеркал; дата `date` — по новому стилю (григорианскому), экран сам напишет оба стиля
до 14 февраля 1918 г.; две сцены одного дня — с возрастающим `time`; `V` — текст прочитан на странице издания-первоисточника
(дневник, документ, мемуары очевидца, газета эпохи); `S` — надёжная научная литература; ничего не выдумывается: нет страницы — нет
строки, пропуск пишется в `not_found`. Выдержка (`voices.excerpt`) сверяется по изображению листа (`tools/ia_pages_revolution.py
ITEM image LEAF`). Настроения (`mood`): `day`, `winter-city`, `white-night`, `night-fire`, `spring-thaw`, `summer-heat`,
`autumn-rain`, `sea-battle`, `frost-front`, `reading-room`.
