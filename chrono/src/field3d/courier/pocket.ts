// A telephone: held in the hand, no mouse, less memory than a laptop. The
// scene keeps every person and thing and draws them with fewer triangles.
// `?light` shows the same picture on a computer, to compare the two.
export const pocket=typeof matchMedia==='function'&&(new URLSearchParams(location.search).has('light')||
  matchMedia('(hover:none) and (pointer:coarse)').matches&&Math.min(screen.width,screen.height)<600);
