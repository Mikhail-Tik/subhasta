// The demonstration is deliberately slowed to separate the lock flash from
// the muzzle flash. The clock is presentation time, not a historical datum.
export const strikeAt = .245, reportAt = .39, duration = 3.15;
export const barrel = 1.142; // scale used in field1812.ts, Fedorov, appendix 2, p. 349

const ease = (a: number, b: number, t: number) => {
  const x = Math.max(0, Math.min(1, (t-a)/(b-a)));
  return x*x*(3-2*x);
};
function glow(age: number, decay: number) {
  return age < 0 ? 0 : Math.exp(-age / decay) * (1 - ease(4, 7, age / decay));
}
export function shotAt(t: number) {
  const spark = t - strikeAt, age = t - reportAt;
  const kick = ease(0, .09, age) * (1 - ease(.09, .72, age));
  const catchUp = ease(.09, .31, age) * (1 - ease(.31, .94, age));
  return {
    // The cock falls, strikes the steel and stays down. A replay is
    // a new view of the same discharge, not an automatic reload.
    cock: -.533*ease(.071, strikeAt, t) - .211*ease(0, .085, spark),
    steel: -1.309*ease(0, .101, spark) + .097*ease(.1, .17, spark),
    trigger: -.27*ease(0, .14, t)*(1-ease(.5, 1.2, t)),
    recoil: kick - .11*catchUp, raise: .096*kick - .024*catchUp,
    strap: Math.sin(21*age)*glow(age,.32),
    pan: glow(spark,.068), blast: glow(age,.061),
  };
}

// Original sound design, deterministic mono PCM. No downloaded audio.
// Separate high click, powder crack, low tail, and quiet late reflections.
export function shotSound(rate: number) {
  const samples = new Float32Array(Math.ceil(1.97*rate));
  let seed = 1812, low = 0, mid = 0, prev = 0;
  for (let i = 0; i < samples.length; ++i) {
    seed = (Math.imul(seed,1664525)+1013904223)>>>0;
    const s = seed/2147483648-1;
    mid += (s-mid)*Math.min(1,13500/rate);
    low += (s-low)*Math.min(1,1400/rate);
    const v = i/rate, c = v-strikeAt, d = v-reportAt;
    const click = (.4*(s-prev)+.12*Math.sin(20113*c)+.065*Math.sin(24281*c))*glow(c,.018);
    const noise = (mid+low*2)*glow(c,.043)*.12;
    const body = Math.sin(443*d+10*(1-Math.exp(-54*d))) * glow(d,.078);
    const hit = .49*s*glow(d,.014) + .53*body + 1.23*mid*glow(d,.05) + 1.92*low*glow(d,.21);
    const tail = low*(.5*glow(d-.105,.28)+.48*glow(d-.19,.32)+.25*glow(d-.382,.28));
    samples[i] = .54*Math.tanh(click+noise+hit+tail)*(1-ease(1.8,1.96,v));
    prev = s;
  }
  return samples;
}
