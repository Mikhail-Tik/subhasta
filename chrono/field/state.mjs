export function parseFieldRoute(allScenes,hash,plates=[]) {
  const p = new URLSearchParams(hash.slice(1));
  if (!hash || hash === '#' || hash === '#world') p.set('view','world');
  if (hash.startsWith('#field-')) {
    const [id,...options] = hash.slice(7).split('--');
    p.set('scene',id);
    for (const option of options) {
      const split = option.indexOf('-');
      if (split > 0) p.set(option.slice(0,split),option.slice(split+1));
    }
  }
  const record = allScenes.find(({scene}) => scene.id === p.get('scene')) || allScenes[0];
  const {theme,scene} = record;
  const beat = scene.beats.find(b => b.id === p.get('beat')) || null;
  const point = scene.map.points.find(pt => pt.id === p.get('point')) || scene.map.points.find(pt => pt.id === beat?.point) || scene.map.points[0];
  const voiceIndex = Number(p.get('voice'));
  const voice = p.has('voice') && Number.isInteger(voiceIndex) && scene.voices[voiceIndex]?.point === point.id ? voiceIndex : -1;
  const period = p.get('time') === 'period';
  const held = allScenes.find(r => r.scene.id === p.get('anchor'))?.scene;
  const timeAnchor = period ? (held && overlaps(held,scene) ? held.id : scene.id) : null;
  const source = p.get('tab') === 'sources' && scene.sources.some(s => s.id === p.get('source')) ? p.get('source') : null;
  const plate = plates.find(item => item.scenes.includes(scene.id) && item.file.split('.')[0] === p.get('plate'));
  return {theme,scene,point,voice,beat,source,...(plate ? {plate:p.get('plate')} : {}),view:['ground','plan','world'].includes(p.get('view')) ? p.get('view') : 'ground',
    tab:['voices','sources','lesson'].includes(p.get('tab')) ? p.get('tab') : 'voices', period,timeAnchor, ordered:p.get('order') === 'all'};
}

export function fieldHash(next) {
  const p = new URLSearchParams();
  if(next.point.id !== next.scene.map.points[0].id || next.beat) p.set('point',next.point.id);
  if(next.view !== 'ground') p.set('view',next.view);
  if(next.tab !== 'voices') p.set('tab',next.tab);
  if(next.beat) p.set('beat', next.beat.id);
  if(next.tab === 'sources' && next.source) p.set('source',next.source);
  if(next.voice >= 0) p.set('voice', String(next.voice));
  if(next.period) {
    p.set('time','period');
    if(next.timeAnchor && next.timeAnchor !== next.scene.id) p.set('anchor',next.timeAnchor);
  }
  if(next.plate) p.set('plate',next.plate);
  if(next.ordered) p.set('order','all');
  return '#field-' + next.scene.id + Array.from(p,([key,value]) => '--' + key + '-' + value).join('');
}

export function overlaps(a,b) {
  return a.startYear <= b.endYear && b.startYear <= a.endYear;
}
