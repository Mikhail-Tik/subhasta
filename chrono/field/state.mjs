export function parseFieldRoute(allScenes,hash) {
  const p = new URLSearchParams(hash.slice(1));
  const record = allScenes.find(({scene}) => scene.id === p.get('scene')) || allScenes[0];
  const {theme,scene} = record;
  const beat = scene.beats.find(b => b.id === p.get('beat')) || null;
  const point = scene.map.points.find(pt => pt.id === (beat?.point || p.get('point'))) || scene.map.points[0];
  const voiceIndex = Number(p.get('voice'));
  const voice = p.has('voice') && Number.isInteger(voiceIndex) && scene.voices[voiceIndex]?.point === point.id ? voiceIndex : -1;
  const period = p.get('time') === 'period';
  const held = allScenes.find(r => r.scene.id === p.get('anchor'))?.scene;
  const timeAnchor = period ? (held && overlaps(held,scene) ? held.id : scene.id) : null;
  const source = p.get('tab') === 'sources' && scene.sources.some(s => s.id === p.get('source')) ? p.get('source') : null;
  return {theme,scene,point,voice,beat,source,view:['ground','plan','world'].includes(p.get('view')) ? p.get('view') : 'ground',
    tab:['voices','sources','lesson'].includes(p.get('tab')) ? p.get('tab') : 'voices', period,timeAnchor, ordered:p.get('order') === 'all'};
}

export function fieldHash(next) {
  const p = new URLSearchParams({scene:next.scene.id,point:next.point.id,view:next.view,tab:next.tab});
  if(next.beat) p.set('beat', next.beat.id);
  if(next.tab === 'sources' && next.source) p.set('source',next.source);
  if(next.voice >= 0) p.set('voice', String(next.voice));
  if(next.period) {
    p.set('time','period');
    if(next.timeAnchor && next.timeAnchor !== next.scene.id) p.set('anchor',next.timeAnchor);
  }
  if(next.ordered) p.set('order','all');
  return '#' + p;
}

export function overlaps(a,b) {
  return a.startYear <= b.endYear && b.startYear <= a.endYear;
}
