/* One scene file checked on its own, before it is registered: SCENE=<file stem> npx vitest run tests/scene-file.test.ts
   (a scene made side by side with others is checked here; tests/sandbox.test.ts checks every registered scene). */
import { describe, expect, it } from 'vitest';
import { checkScene } from '../src/core/sandbox';
import { hasShape } from '../src/field3d/room/props';
import type { RoomScene } from '../src/types/sandbox';

const stem = (globalThis as { process?: { env: Record<string, string | undefined> } }).process?.env.SCENE;
describe.runIf(!!stem)(`scene file ${stem}`, () => {
  it('passes the release check and names only shapes the engine has', async () => {
    const mod = (await import(`../src/data/eras/timemachine/${stem}.ts`)) as Record<string, RoomScene>;
    const scene = Object.values(mod).find((v) => v && typeof v === 'object' && 'spaces' in v)!;
    expect(scene, 'a RoomScene export').toBeTruthy();
    const issues = checkScene(scene, 'release');
    if (issues.length) console.log(issues);
    expect(issues.filter((i) => i.level === 'error')).toEqual([]);
    expect(scene.items.filter((i) => !hasShape(i.shape)).map((i) => i.shape)).toEqual([]);
  });
});
