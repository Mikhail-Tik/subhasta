/** Air wavelengths, nm. NIST Handbook, table 2 for each element (see istochniki.md).
 * Only a selection of neutral lines. The second number is exposure for the drawing. */
export const lines = {
  sodium: [[588.995, 1], [589.5924, .73]],
  zinc: [[468.01359, .6], [472.21569, .85], [481.05321, 1], [636.23458, .46]],
  copper: [[510.554, .72], [515.324, .9], [521.820, 1], [570.024, .48], [578.213, .62]],
  gallium: [[417.2042, 1], [403.2984, .45]],
} as const;
export type Sample = Exclude<keyof typeof lines, 'gallium'> | 'ore';
export const violet = lines.gallium[0][0];
export const clamp = (x: number, min = 0, max = 1) => Math.min(max, Math.max(min, x));
export function ease(x: number) {
  const a = clamp(x);
  return a * a * (3 - 2 * a);
}

/** SCHOTT N-SF10. Sellmeier coefficients take squared micrometres. */
export function indexOfGlass(nm: number) {
  const x = (nm / 1000) ** 2;
  return Math.sqrt(1 + 1.62153902 * x / (x - .0122241457) + .256287842 * x / (x - .0595736775)
    + 1.64447552 * x / (x - 147.468793));
}

export const apex = Math.PI / 3;
// The prism is set to minimum deviation in the green. Incidence stays fixed when the tube moves.
export const incidence = Math.asin(indexOfGlass(530) * Math.sin(apex / 2));
export function refract(nm: number) {
  const n = indexOfGlass(nm);
  const inside = Math.asin(Math.sin(incidence) / n);
  const exit = Math.asin(n * Math.sin(apex - inside));
  return { inside, exit, deviation: incidence + exit - apex };
}

export const angle = (nm: number) => -refract(nm).deviation;
export function wavelength(radians: number) {
  let low = 385, high = 700;
  for (let i = 0; i < 22; ++i) {
    const m = (low + high) / 2;
    if (angle(m) < radians) low = m;
    else high = m;
  }
  return (low + high) / 2;
}

// Reconstructed observation. Slit width is a fraction of its travel, time is in display seconds.
export function contrast(centre: number, slit: number, dark: number) {
  return ease(1 - Math.abs(centre - violet) / 30) * ease((.72 - slit) / .52) * ease(dark / 3.5);
}

export const melting = 29.7646, skin = 33;
/** Lumped heat balance dT/dt = (skin - T)/tau. During the plateau all heat goes into
 * melting. The heat-transfer and latent times are compressed for display, independently.
 * Elapsed time counts contact only. A cold hand can never melt the metal. */
export function warmth(seconds: number, palm = skin, initial = 21) {
  const time = Math.max(0, seconds), tau = 1.75;
  const start = palm <= melting ? Infinity : tau * Math.log((palm - initial) / (palm - melting));
  const temperature = (t: number, from: number) => palm - (palm - from) * Math.exp(-t / tau);
  if (time < start) return { degrees: temperature(time, initial), liquid: 0 };
  const duration = 25 / (palm - melting);
  return { degrees: temperature(Math.max(time - start - duration, 0), melting), liquid: clamp((time - start) / duration) };
}
