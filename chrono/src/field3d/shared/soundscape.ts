/** A listener in metres. No timers, samples or sound until a gesture. The scene's
 *  clock cues events. A suspension retains the tails without starting new voices. */
export interface SoundFrame {
  seconds: number;
  water: number; crowd: number; wheels: number; // distances, Infinity for silence
  walking: boolean; reports: boolean; church: boolean; indoors: boolean;
}
export function createSoundscape() {
  const ctx = new AudioContext();
  const main = ctx.createGain(), tail = ctx.createDelay(1), feedback = ctx.createGain();
  // Looping beds and scheduled voices (including delayed starts) belong to
  // this visit. Retire short voices as they end, even on a long walk.
  const active = new Map<AudioScheduledSourceNode, AudioNode[]>();
  let disposed = false;
  function release(src: AudioScheduledSourceNode) {
    src.onended = null;
    src.disconnect();
    for (const node of active.get(src)!) node.disconnect();
    active.delete(src);
  }
  main.gain.value = .55;
  main.connect(ctx.destination);
  tail.delayTime.value = .19;
  feedback.gain.value = .24;
  tail.connect(feedback).connect(tail);
  feedback.connect(main);

  // A deterministic two-second noise bed, coloured differently for each surface.
  const noise = ctx.createBuffer(1, 2 * ctx.sampleRate, ctx.sampleRate);
  const wave = noise.getChannelData(0);
  let seed = 1789;
  for (let i = 0; i < wave.length; i++) {
    seed = Math.imul(seed, 1664525) + 1013904223 | 0;
    wave[i] = seed / 2147483648;
  }
  function band(freq: number, q: number) {
    const src = ctx.createBufferSource(), filter = ctx.createBiquadFilter(), v = ctx.createGain();
    src.buffer = noise;
    src.loop = true;
    filter.type = 'bandpass';
    filter.frequency.value = freq;
    filter.Q.value = q;
    v.gain.value = 0;
    src.connect(filter).connect(v).connect(main);
    active.set(src, [filter, v]);
    src.start(0, freq % 1.3);
    return v.gain;
  }
  const swell = band(1460, .58), low = band(244, 2.6), high = band(525, 3.1), rumble = band(94, 1.7);
  function voice(freq: number, amp: number, duration: number, delay = 0, hiss = false, attack = .005) {
    if (amp < .0002) return;
    const t = ctx.currentTime + delay;
    const level = ctx.createGain();
    let src: AudioScheduledSourceNode;
    if (hiss) {
      const n = ctx.createBufferSource(), f = ctx.createBiquadFilter();
      n.buffer = noise;
      f.type = 'lowpass';
      f.frequency.value = freq;
      n.connect(f).connect(level);
      src = n;
      active.set(src, [f, level]);
    } else {
      const osc = ctx.createOscillator();
      osc.frequency.value = freq;
      osc.connect(level);
      src = osc;
      active.set(src, [level]);
    }
    level.gain.setValueAtTime(0, t);
    level.gain.linearRampToValueAtTime(amp, t + attack);
    level.gain.exponentialRampToValueAtTime(.0001, t + duration);
    level.connect(main);
    level.connect(tail);
    src.onended = () => release(src);
    src.start(t);
    src.stop(t + duration + .05);
  }
  let last = -1, t = 0, time = 0;
  const near = (d: number) => 1 / (1 + (d / 12) ** 2);
  const beat = (p: number, shift = 0) => Math.floor((t + shift) / p) > Math.floor((last + shift) / p);
  function mix(gain: AudioParam, v: number) { gain.setTargetAtTime(v, time, .15); }
  return {
    async play() { if (!disposed) await ctx.resume(); },
    async pause() { if (!disposed) await ctx.suspend(); },
    dispose() {
      if (disposed) return;
      disposed = true;
      main.disconnect();
      tail.disconnect();
      feedback.disconnect();
      for (const src of active.keys()) {
        src.stop();
        release(src);
      }
      void ctx.close();
    },
    update(f: SoundFrame) {
      if (disposed || ctx.state !== 'running') return;
      t = f.seconds;
      time = ctx.currentTime;
      const hub = near(f.crowd) * (.85 + .15 * Math.sin(t * 2.1));
      mix(low, .47 * hub);
      mix(high, .23 * hub * (1 + .4 * Math.sin(t * 3.3)));
      mix(swell, near(f.water) * (.09 + .036 * Math.sin(t * 2.7) + .018 * Math.sin(t * 4.7)));
      mix(rumble, .37 * near(f.wheels));
      mix(feedback.gain, f.indoors ? .49 : .21);
      if (last < 0 || Math.abs(last - t) > 2) last = t - .01;
      if (f.walking && beat(.43)) voice(830, .27, .16, 0, true);
      if (beat(.34)) {
        voice(125, .074 * near(f.wheels), .12);
        voice(1870, .21 * near(f.wheels), .08, .036, true);
      }
      if (beat(f.church ? 13 : 6.8, 1)) {
        const d = f.church ? .054 : .024;
        for (const [ratio, a] of [[.5, .68], [1, 1], [1.2, .3], [2.005, .43], [2.71, .23]]) {
          voice(247 * ratio, d * a, 5 / ratio ** .43);
        }
      }
      if (f.indoors && beat(5, 2)) {
        const root = [146.83, 130.81, 110, 146.83][Math.floor((t + 2) / 5) % 4];
        for (const ratio of [1, 1.5, 2, 3.004]) voice(root * ratio, .061 / ratio, 7.6, 0, false, 1.2);
      }
      if (f.reports && beat(4.5)) {
        voice(660, .44, .86, 0, true);
        voice(56, .15, .74);
        voice(3400, .23, .16, .6, true);
      }
      last = t;
    },
  };
}
