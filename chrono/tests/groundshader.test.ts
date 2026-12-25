/* Lane L, L-61: the towns' own code put into the ground's shader (capitals/streets.ts, capitals/smolensk.ts, capitals/winter.ts) must not say a
   name the ground says already in the same braces: the program then does not compile, and the town stands on nothing (24–25 December 2026). */
import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { TERRAIN_FS, TERRAIN_VS } from '../src/field3d/ground';
import { smolensk } from '../src/field3d/capitals/smolensk';
import { approach } from '../src/field3d/capitals/streets';
import { frost } from '../src/field3d/capitals/winter';

/** names declared twice in one pair of braces of a GLSL text (parameters and `for` counters are their own scope) */
export function declaredTwice(glsl: string, defines: string[] = []): string[] {
  /* the branches the defines leave out */
  const kept: string[] = [], on: boolean[] = [];
  for (const line of glsl.replace(/\/\*[\s\S]*?\*\//g, ' ').replace(/\/\/.*$/gm, '').split('\n')) {
    const m = /^\s*#\s*(ifdef|ifndef|else|endif|define)\s*(\w+)?/.exec(line);
    if (!m) { if (on.every(Boolean)) kept.push(line); continue; }
    if (m[1] === 'define') defines = [...defines, m[2]!];
    else if (m[1] === 'ifdef') on.push(defines.includes(m[2]!));
    else if (m[1] === 'ifndef') on.push(!defines.includes(m[2]!));
    else if (m[1] === 'else') on.push(!on.pop());
    else on.pop();
  }
  const twice: string[] = [], scopes: Set<string>[] = [new Set()];
  const say = (name: string): void => { const s = scopes[scopes.length - 1]!; if (s.has(name)) twice.push(name); s.add(name); };
  const text = kept.join('\n'), token = /[{}()]|\b(?:float|int|bool|vec[234]|mat[234]|Strip)\s+(\w+)\s*([=;,({])/g;
  let round = 0, m: RegExpExecArray | null;
  while ((m = token.exec(text))) {
    if (m[0] === '{') scopes.push(new Set()); else if (m[0] === '}') scopes.pop();
    else if (m[0] === '(') round++; else if (m[0] === ')') round--;
    else if (m[2] === '(') round++;                                    /* a function: overloads may share a name */
    else if (round === 0) {
      say(m[1]!);
      /* the rest of the list: `float a = f(x), b;` */
      if (m[2] !== ';') { let k = token.lastIndex, deep = 0; for (; k < text.length && !(text[k] === ';' && deep === 0); k++) { const c = text[k]!; if (c === '(') deep++; else if (c === ')') deep--; else if (c === ',' && deep === 0) { const n = /^\s*(\w+)/.exec(text.slice(k + 1)); if (n) say(n[1]!); } }
        if (m[2] === ',') { const n = /^\s*(\w+)/.exec(text.slice(token.lastIndex)); if (n) say(n[1]!); } }
    }
  }
  return twice;
}

const land = (): { scene: THREE.Scene; m: THREE.ShaderMaterial } => {
  const m = new THREE.ShaderMaterial({ vertexShader: TERRAIN_VS, fragmentShader: TERRAIN_FS, uniforms: { uCityOn: { value: 1 } } }), scene = new THREE.Scene();
  scene.add(new THREE.Mesh(new THREE.BufferGeometry(), m));
  return { scene, m };
};

describe('the ground of a town', () => {
  it('the check itself sees a name said twice, and lets the same name stand in another scope', () => {
    expect(declaredTwice('void main() { float a = 1.; { float a = 2.; } float b = f(a, 2.), c; }')).toEqual([]);
    expect(declaredTwice('void main() { float lane = 1.; vec2 lane = vec2(0.); }')).toEqual(['lane']);
    expect(declaredTwice('void main() { float a = f(1., 2.), b; float b = 0.; }')).toEqual(['b']);
    expect(declaredTwice('void main() {\n#ifdef W\n float a = 1.;\n#else\n vec2 a = vec2(1.);\n#endif\n}')).toEqual([]);
  });
  it('compiles in every town: no name of an inserted piece is said again', () => {
    expect(declaredTwice(TERRAIN_FS)).toEqual([]);
    const { scene, m } = land(), undo = approach(scene);
    expect(m.fragmentShader).not.toBe(TERRAIN_FS);
    expect(declaredTwice(m.fragmentShader)).toEqual([]);
    const thaw = frost(scene);
    expect(m.fragmentShader.startsWith('#define WINTER_SQUARE')).toBe(true);
    expect(declaredTwice(m.fragmentShader)).toEqual([]);
    thaw(); undo(); expect(m.fragmentShader).toBe(TERRAIN_FS);
    /* Smolensk: the road to the Dnieper gate; what it builds of the walls is not asked here */
    const kit = new Proxy({}, { get: () => () => undefined }) as Parameters<typeof smolensk>[1];
    const back = smolensk(scene, kit, { towers: [{ gate: true, name: 'Днепровская', x: 0, z: 0, height: 20 }], walls: [] } as unknown as Parameters<typeof smolensk>[2])!;
    expect(m.fragmentShader).toContain('float track');
    expect(declaredTwice(m.fragmentShader)).toEqual([]);
    back(); expect(m.fragmentShader).toBe(TERRAIN_FS);
  });
});
