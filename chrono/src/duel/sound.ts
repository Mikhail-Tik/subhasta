import type { Shared } from './matter';

/** The wind, and nothing else: a low push in the open field, a thinner voice in the spruces, dry snow hissing over the crust. All three rise
 *  and fall with the gust that bends the trees. It starts at the viewer's first touch, as browsers ask. */
export function wind(s: Shared, signal: AbortSignal): { follow(yaw: number): void; stop(): void } {
  let play: { ctx: AudioContext; low: GainNode; wood: GainNode; hiss: GainNode; tone: BiquadFilterNode; side: StereoPannerNode } | null = null;
  const start = (): void => {
    if (play) return;
    const ctx = new AudioContext(), long = ctx.sampleRate * 7, b = ctx.createBuffer(1, long, ctx.sampleRate), d = b.getChannelData(0);
    let brown = 0;
    for (let i = 0; i < long; i++) { const w = Math.random() * 2 - 1; brown = brown * .985 + w * .10; d[i] = brown * .55 + w * .12; }
    /* the ends meet without a click */
    for (let i = 0, n = 4000; i < n; i++) { const k = i / n; d[i] = d[i]! * k + d[long - n + i]! * (1 - k); }
    const voice = (type: BiquadFilterType, f: number, q: number, rate: number, to: AudioNode): [GainNode, BiquadFilterNode] => {
      const src = ctx.createBufferSource(), filter = ctx.createBiquadFilter(), gain = ctx.createGain();
      src.buffer = b; src.loop = true; src.loopEnd = (long - 4000) / ctx.sampleRate; src.playbackRate.value = rate;
      filter.type = type; filter.frequency.value = f; filter.Q.value = q; gain.gain.value = 0;
      src.connect(filter).connect(gain).connect(to); src.start(0, Math.random() * 5);
      return [gain, filter];
    };
    const side = ctx.createStereoPanner(); side.connect(ctx.destination);
    const [low] = voice('lowpass', 210, .4, 1, ctx.destination), [wood, tone] = voice('bandpass', 520, 1.6, .87, side), [hiss] = voice('highpass', 3600, .3, 1.13, side);
    play = { ctx, low, wood, hiss, tone, side };
  };
  for (const n of ['pointerdown', 'keydown'] as const) addEventListener(n, start, { signal, once: true });
  document.addEventListener('visibilitychange', () => { void (document.hidden ? play?.ctx.suspend() : play?.ctx.resume()); }, { signal });
  return {
    follow(yaw) {
      if (!play) return;
      const g = s.gust.value, t = play.ctx.currentTime;
      play.low.gain.setTargetAtTime(.20 + .28 * g, t, .5); play.wood.gain.setTargetAtTime(.05 + .24 * g * g, t, .35); play.hiss.gain.setTargetAtTime(.010 + .034 * g * g, t, .25);
      play.tone.frequency.setTargetAtTime(380 + 260 * g, t, .4);
      play.side.pan.setTargetAtTime(-.55 * Math.cos(yaw - .6), t, .2);          // it comes from ahead and to the left
    },
    stop() { void play?.ctx.close(); play = null; },
  };
}
