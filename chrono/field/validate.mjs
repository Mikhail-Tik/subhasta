import assert from 'node:assert/strict';

export function validateThemes(themes, plates = []) {
  const keys = items => {
    const ids = new Set(items.map(item => item.id));
    assert.equal(ids.size, items.length, 'duplicate ID');
    for (const id of ids) assert.match(id, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
    return ids;
  };
  const words = (object, fields) => fields.forEach(key => assert.ok(typeof object[key] === 'string' && object[key].trim(), 'missing ' + key + ' in ' + JSON.stringify(object).slice(0,95)));
  const between = (n,min,max) => assert.ok(Number.isFinite(n) && n >= min && n <= max, 'invalid coordinate ' + n);
  const https = url => assert.equal(new URL(url).protocol, 'https:');
  const themeIds = keys(themes);
  keys(themes.flatMap(t => t.scenes));
  for (const theme of themes) {
    words(theme,['title','period','intro','inquiry']);
    assert.ok(theme.scenes.length >= 2);
    for (const scene of theme.scenes) {
      words(scene,['title','place','date','summary','question','answer','precision']);
      assert.ok(Number.isInteger(scene.startYear) && Number.isInteger(scene.endYear) && scene.endYear >= scene.startYear);
      between(scene.lat,-90,90); between(scene.lon,-180,180);
      const sources = keys(scene.sources);
      assert.ok(sources.size >= 2 && scene.voices.length >= 2);
      for (const source of scene.sources) {
        words(source,['title','institution','date','locator','kind','reading','url']);
        https(source.url);
      }
      function citations(ids) {
        assert.ok(Array.isArray(ids) && ids.length > 0);
        ids.forEach(id => assert.ok(sources.has(id), 'unknown source ' + id + ' in ' + scene.id));
      }
      const points = keys(scene.map.points);
      assert.ok(points.size >= 3);
      words(scene.map,['title','caption']);
      citations(scene.map.sources);
      for (const point of scene.map.points) {
        words(point,['label','detail']);
        assert.ok(['place','person','object','terrain'].includes(point.kind));
        between(point.x,0,100); between(point.y,0,100); citations(point.sources);
      }
      for (const line of scene.map.lines) {
        assert.ok(['water','road','wall','shore','ridge','area','building'].includes(line.kind));
        assert.ok(line.points.length >= 2);
        for (const [x,y] of line.points) { between(x,0,100); between(y,0,100); }
      }
      keys(scene.beats);
      assert.ok(scene.beats.length >= 2);
      for (const beat of scene.beats) {
        words(beat,['when','title','text','point']);
        assert.ok(points.has(beat.point), 'unknown beat point in ' + scene.id);
        citations(beat.sources);
      }
      for (const voice of scene.voices) {
        words(voice,['label','text']);
        assert.ok(points.has(voice.point), 'unknown voice point in ' + scene.id);
        citations(voice.sources);
      }
    }
  }
  for (const plate of plates) {
    words(plate,['title','credit','license','url','file','reading']);
    assert.ok(themeIds.has(plate.theme)); https(plate.url);
    if(plate.rightsUrl) https(plate.rightsUrl);
    assert.match(plate.file,/^[\w.-]+\.(?:webp|jpg|png)$/);
    const scenes = themes.find(t => t.id === plate.theme).scenes;
    assert.ok(plate.scenes.length);
    plate.scenes.forEach(id => assert.ok(scenes.some(s => s.id === id), 'unmatched plate scene ' + id));
  }
}
