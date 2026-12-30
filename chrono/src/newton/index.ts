export async function newton(host:HTMLElement) {
  if (new URLSearchParams(location.search).has('study')) return (await import('./study')).newton(host);
  return (await import('./throw')).play(host);
}
