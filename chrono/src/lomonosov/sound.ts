/* The few sounds of the table, made on the spot: coals, brass on brass, filings, a pen. Silent until the viewer's first touch, on the way here or at the table. */
export function sound() {
  let ac: AudioContext | null = null, out: GainNode | null = null, hiss: AudioBuffer | null = null, next = 0;
  const wake = (): void => {
    if (ac) { void ac.resume(); return; }
    try { ac = new AudioContext(); } catch { return; }
    out = ac.createGain(); out.gain.value = 2;
    /* the coals are to be heard from a laptop, and the burst vessel is not to hurt: a limiter keeps the loud end where it was */
    const lid = ac.createDynamicsCompressor(); lid.threshold.value = -14; lid.knee.value = 6; lid.ratio.value = 16; lid.attack.value = .002; lid.release.value = .12;
    out.connect(lid).connect(ac.destination);
    hiss = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
    const d = hiss.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const bed = ac.createBufferSource(), low = ac.createBiquadFilter(), g = ac.createGain();
    bed.buffer = hiss; bed.loop = true; low.type = 'lowpass'; low.frequency.value = 420; g.gain.value = .05;
    bed.connect(low).connect(g).connect(out); bed.start();
  };
  const burst = (secs: number, freq: number, q: number, loud: number, type: BiquadFilterType = 'bandpass'): void => {
    if (!ac || !out || !hiss) return;
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), t = ac.currentTime;
    s.buffer = hiss; f.type = type; f.frequency.value = freq; f.Q.value = q;
    g.gain.setValueAtTime(loud, t); g.gain.exponentialRampToValueAtTime(.0001, t + secs);
    s.connect(f).connect(g).connect(out); s.start(t, Math.random() * 1.5, secs + .05);
  };
  let roar: GainNode | null = null;
  return {
    wake,
    /** the draught in the coals under the bellows, 0..1, and the breath of the bellows themselves */
    draught(loud: number): void {
      if (!ac || !out || !hiss) return;
      if (!roar) { const s = ac.createBufferSource(), f = ac.createBiquadFilter(); roar = ac.createGain(); s.buffer = hiss; s.loop = true; f.type = 'lowpass'; f.frequency.value = 260; f.Q.value = .8; roar.gain.value = 0; s.connect(f).connect(roar).connect(out); s.start(); }
      roar.gain.setTargetAtTime(.34 * loud, ac.currentTime, .12);
    },
    breathe(secs: number): void { burst(secs, 620, .7, .34); burst(secs * .8, 1900, .9, .10); },
    /** water into water */
    trickle(dt: number): void { if (Math.random() < dt * 26) burst(.05 + Math.random() * .04, 900 + Math.random() * 1500, 7, .20); },
    /** a coal shifted, a drop of glass on the stone */
    thud(loud: number): void { burst(.09, 240, .9, loud, 'lowpass'); burst(.05, 2400, 1.2, loud * .22); },
    hush(on: boolean): void { void (on ? ac?.suspend() : ac?.resume()); },
    stop(): void { void ac?.close(); ac = null; },
    clink(loud: number, freq: number): void {
      if (!ac || !out) return;
      const t = ac.currentTime;
      for (const [k, l] of [[1, 1], [2.76, .5], [5.4, .22]] as const) {
        const o = ac.createOscillator(), g = ac.createGain();
        o.frequency.value = freq * k * (.97 + Math.random() * .06);
        g.gain.setValueAtTime(loud * l * .16, t); g.gain.exponentialRampToValueAtTime(.0001, t + .34 / k + .05);
        o.connect(g).connect(out); o.start(t); o.stop(t + .5);
      }
      burst(.03, 3200, .8, loud * .25);
    },
    scrape: (loud: number): void => burst(.16, 2600, 1.4, loud * .5),
    scratch: (): void => burst(.05 + Math.random() * .05, 4200, 1.2, .05),
    pour(dt: number): void { if (Math.random() < dt * 40) burst(.04, 5200 + Math.random() * 1800, 2.2, .10); },
    /** air through a narrow neck: a whistle in the rush, falling as it spends itself */
    hiss(dt: number, loud: number): void {
      if (Math.random() < dt * 60) { burst(.09, 2300 + 2600 * loud, 9, .20 * loud); burst(.07, 6200, .9, .16 * loud); }
    },
    /** the vessel goes: «with a noise like the report of a gun» (Boyle) */
    crack(): void { burst(.05, 1400, .5, 1.6, 'highpass'); burst(.35, 320, .7, 1.2, 'lowpass'); for (let i = 0; i < 6; i++) setTimeout(() => burst(.05, 5200 + Math.random() * 3000, 6, .22), 60 + Math.random() * 480); },
    /** now and then a coal cracks, louder nearer to it */
    step(t: number, near: number): void { if (t > next) { next = t + .08 + Math.random() * .8; burst(.02 + Math.random() * .03, 900 + Math.random() * 2600, 1.6, (.05 + .16 * Math.random() ** 3) * near); } },
  };
}
