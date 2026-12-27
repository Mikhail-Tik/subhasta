import { afterEach, expect, it, vi } from 'vitest';
import { FrameGate } from '../src/field3d/shared/frameGate';
import { afterTeacherPaint } from '../src/lesson/presenter';

afterEach(() => { vi.useRealTimers(); });

function popup() {
  vi.useFakeTimers();
  const frames = new Map<number, FrameRequestCallback>();
  let id = 0;
  const win = {
    requestAnimationFrame(cb: FrameRequestCallback) { frames.set(++id, cb); return id; },
    cancelAnimationFrame(n: number) { frames.delete(n); },
  };
  const paint = () => { for (const [n, cb] of [...frames]) { frames.delete(n); cb(10); } };
  const resize = vi.fn();
  const cancel = afterTeacherPaint(win, resize);
  return { frames, paint, resize, cancel };
}

it('gives the title a paint between mounting the controls and resizing the projector', () => {
  const { paint, resize } = popup();
  paint();
  expect(resize).not.toHaveBeenCalled();
  paint();
  expect(resize).toHaveBeenCalledOnce();
  vi.runAllTimers();
  expect(resize).toHaveBeenCalledOnce();
});

it('cancels the resize on close and resumes the class if the popup is backgrounded', () => {
  const a = popup();
  a.paint(); a.cancel(); a.paint(); vi.runAllTimers();
  expect(a.resize).not.toHaveBeenCalled();
  expect(a.frames.size).toBe(0);
  const b = popup();
  vi.advanceTimersByTime(1000);
  expect(b.resize).toHaveBeenCalledOnce();
  expect(b.frames.size).toBe(0);
});

it('keeps one projector draw in flight and lets a slow frame yield to the teacher', () => {
  vi.useFakeTimers();
  const sync = {}, gl = {
    SYNC_GPU_COMMANDS_COMPLETE: 0x9117, TIMEOUT_EXPIRED: 0x911b, WAIT_FAILED: 0x911d,
    fenceSync: vi.fn(() => sync), flush: vi.fn(), deleteSync: vi.fn(),
    clientWaitSync: vi.fn().mockReturnValueOnce(0x911b).mockReturnValue(0x911c),
  };
  const gate = new FrameGate(gl as unknown as WebGL2RenderingContext);
  expect(gate.ready()).toBe(true);
  gate.submit(0);
  expect(gate.ready()).toBe(false);
  expect(gl.clientWaitSync).toHaveBeenCalledWith(sync, 0, 0);
  expect(gl.deleteSync).not.toHaveBeenCalled();
  vi.advanceTimersByTime(120);
  expect(gate.ready()).toBe(false);
  expect(gl.deleteSync).toHaveBeenCalledWith(sync);
  expect(gate.ready()).toBe(true);
  gate.submit(0);
  gate.dispose();
  expect(gl.deleteSync).toHaveBeenCalledTimes(2);
  expect(gate.ready()).toBe(true);
});
