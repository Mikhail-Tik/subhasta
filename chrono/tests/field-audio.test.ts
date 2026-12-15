import { afterEach, expect, it, vi } from 'vitest';
import { Narrator } from '../src/field3d/narrator';
import { createSoundscape } from '../src/field3d/shared/soundscape';
import type { TacticalBattle } from '../src/types/chronoglobe';

afterEach(() => vi.unstubAllGlobals());

it('retires finished voices, stops loops and delayed voices, and breaks feedback on exit', () => {
  const nodes: TestNode[] = [];
  class TestNode {
    gain = { setTargetAtTime() {}, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {} };
    delayTime = {}; frequency = {}; Q = {};
    onended: (() => void) | null = null;
    constructor() { nodes.push(this); }
    connect(next: TestNode) { return next; }
    disconnect = vi.fn();
    start = vi.fn();
    stop = vi.fn();
  }
  const close = vi.fn();
  vi.stubGlobal('AudioContext', class {
    sampleRate = 100; state = 'running'; currentTime = 0;
    createBuffer() { return { getChannelData: () => new Float32Array(200) }; }
    createGain = () => new TestNode();
    createDelay = this.createGain;
    createBiquadFilter = this.createGain;
    createBufferSource = this.createGain;
    createOscillator = this.createGain;
    close = close;
  });
  const sound = createSoundscape();
  sound.update({ seconds: 0, walking: true, crowd: 1, wheels: 1, water: 1, reports: true, church: false, indoors: false });
  const sources = nodes.filter(n => n.start.mock.calls.length);
  expect(sources.length).toBeGreaterThan(4);
  const finished = sources.find(n => n.onended)!;
  finished.onended!();
  expect(finished.disconnect).toHaveBeenCalledOnce();
  sound.dispose();
  sound.dispose();
  for (const n of nodes) expect(n.disconnect).toHaveBeenCalledOnce();
  for (const s of sources) {
    if (s !== finished) expect(s.stop).toHaveBeenLastCalledWith();
    expect(s.onended).toBeNull();
  }
  expect(close).toHaveBeenCalledOnce();
});

it('aborts pending narration and detaches the audio source when leaving a field', async () => {
  const load = vi.fn(), removeAttribute = vi.fn();
  vi.stubGlobal('Audio', class extends EventTarget { pause() {} load = load; removeAttribute = removeAttribute; });
  vi.stubGlobal('document', { createElement: () => ({ remove() {} }) });
  const request = vi.fn((_url: string, { signal }: RequestInit) =>
    new Promise((_, reject) => signal!.addEventListener('abort', () => reject(signal!.reason))));
  vi.stubGlobal('fetch', request);
  const narrator = new Narrator('/audio/', { id: 'borodino' } as TacticalBattle);
  const result = narrator.load();
  narrator.dispose();
  narrator.dispose();
  expect(request.mock.calls[0][1].signal?.aborted).toBe(true);
  expect(await result).toBe(false);
  expect(removeAttribute).toHaveBeenCalledWith('src');
  expect(load).toHaveBeenCalledOnce();
});
