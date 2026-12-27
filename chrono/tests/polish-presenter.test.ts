import { afterEach, expect, it, vi } from 'vitest';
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
