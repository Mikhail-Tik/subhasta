// Opt-in until the mounted view has been reviewed. Ordinary scene links keep
// their original entrance, including F-45's conversations and quest.
export function saddleProof(scene: string, space: string, search: string) {
  if (scene !== 'torzhok-1812' || space !== 'yard') return null;
  const view = new URLSearchParams(search).get('torzhok');
  return view === 'before' || view === 'saddle' || view === 'ride' ? view : null;
}
