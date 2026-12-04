/* field3d/works.ts — what men built on the field: the earthworks, the villages' houses, the church. One mesh, one draw call.

   Where each stands is the record's (the cartridge's point for the work or the village). What each looks like is a
   reconstruction, said so on the page:
     · a flèche — an arrow of two earthen faces opening to the rear; a lunette — a front and two flanks, open at the gorge; a
       redoubt — closed all round; the rampart about 2.2 m high and 7 m at the foot, the ditch before it, fresh-dug earth
       (thrown up in the days before the battle); the outline after the field-fortification drill of the time, not a survey;
     · the lunette of the Kurgan battery by its measures on the French plan of 1812 (Presse, Chevrier, Regnault) as read by
       A. A. Paramonova and A. L. Aleksandrovsky (2023, p. 132): two faces of 72 m, two flanks of 19 m, the gorge closed by a
       double log palisade, 18 guns; the angle at its salient (120°) is the reconstruction;
     · a village — log houses (izbas) with thatched roofs in two rows along a street that follows the slope's contour; the
       number of houses is a scheme, not a count from a source; a village the records call dismantled has no houses;
     · a stone church with its bell tower, where the cartridge marks one.
   The land under each vertex is the measured ground (Ground.heightAt), so the works sit on the relief. */
import * as THREE from 'three';
import { AIR_GLSL } from './common';
import type { Ground } from './ground';

export interface Work { kind: 'fleche' | 'lunette' | 'redoubt'; x: number; z: number; yaw: number }
export interface Village { x: number; z: number; houses: number; church: boolean; /** the street's direction (radians from north), when a road gives it */ yaw?: number }

const EARTH: [number, number, number] = [0.52, 0.42, 0.3], DITCH: [number, number, number] = [0.3, 0.25, 0.19];
const LOGS: [number, number, number] = [0.4, 0.34, 0.27], THATCH: [number, number, number] = [0.5, 0.44, 0.31];
const PLASTER: [number, number, number] = [0.86, 0.85, 0.8], ROOF: [number, number, number] = [0.28, 0.36, 0.3];

class Mesh {
  readonly pos: number[] = []; readonly nor: number[] = []; readonly col: number[] = []; readonly kind: number[] = [];
  /* kind: 0 earth, 1 logs, 2 thatch, 3 plaster, 4 metal roof */
  tri(a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3, rgb: [number, number, number], k: number): void {
    const n = new THREE.Vector3().subVectors(b, a).cross(new THREE.Vector3().subVectors(c, a)).normalize();
    for (const p of [a, b, c]) { this.pos.push(p.x, p.y, p.z); this.nor.push(n.x, n.y, n.z); this.col.push(...rgb); this.kind.push(k); }
  }
  quad(a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3, d: THREE.Vector3, rgb: [number, number, number], k: number): void { this.tri(a, b, c, rgb, k); this.tri(a, c, d, rgb, k); }
}

export function buildWorks(g: Ground, works: Work[], villages: Village[]): THREE.BufferGeometry {
  const m = new Mesh();
  const V = (x: number, y: number, z: number): THREE.Vector3 => new THREE.Vector3(x, y, z);
  /* a rampart along a polyline: a trapezoid in section, its outer side to the front, the ditch a dark band before it */
  const rampart = (pts: [number, number][], closed: boolean, cx: number, cz: number, yaw: number): void => {
    const r = [Math.cos(yaw), Math.sin(yaw)], f = [Math.sin(yaw), -Math.cos(yaw)];
    const W = pts.map(([a, b]) => [cx + r[0]! * a + f[0]! * b, cz + r[1]! * a + f[1]! * b] as [number, number]);
    const n = closed ? W.length : W.length - 1;
    for (let k = 0; k < n; k++) {
      const [ax, az] = W[k]!, [bx, bz] = W[(k + 1) % W.length]!;
      const len = Math.hypot(bx - ax, bz - az) || 1, ux = (bx - ax) / len, uz = (bz - az) / len;
      /* the outward normal: away from the work's middle */
      let ox = -uz, oz = ux;
      const mx = (ax + bx) / 2 - cx, mz = (az + bz) / 2 - cz;
      if (ox * mx + oz * mz < 0) { ox = -ox; oz = -oz; }
      const steps = Math.max(1, Math.ceil(len / 6));
      for (let s = 0; s < steps; s++) {
        const t0 = s / steps, t1 = (s + 1) / steps;
        const p0 = [ax + (bx - ax) * t0, az + (bz - az) * t0], p1 = [ax + (bx - ax) * t1, az + (bz - az) * t1];
        const at = (p: number[], off: number, up: number): THREE.Vector3 => {
          const x = p[0]! + ox * off, z = p[1]! + oz * off;
          return V(x, g.heightAt(x, z) + up, z);
        };
        /* section across, from inside to the ditch: foot in −3.2, top −1..+1 at 2.2 m, foot out +3.8, ditch to +8 */
        const prof: [number, number][] = [[-3.2, 0.05], [-1.0, 2.0], [0.9, 2.2], [3.8, 0.05], [8.0, 0.08]];
        for (let q = 0; q < prof.length - 1; q++) {
          const [o0, h0] = prof[q]!, [o1, h1] = prof[q + 1]!;
          const rgb = q === 3 ? DITCH : EARTH;
          m.quad(at(p0, o0, h0), at(p1, o0, h0), at(p1, o1, h1), at(p0, o1, h1), rgb, 0);
        }
      }
    }
  };
  for (const w of works) {
    if (w.kind === 'fleche') {
      /* three flèches side by side, the middle one a little back (reconstruction) */
      for (const [dx, dz] of [[-170, 0], [0, -35], [170, 0]] as [number, number][]) {
        rampart([[-34 + dx, -14 + dz], [dx, 16 + dz], [34 + dx, -14 + dz]], false, w.x, w.z, w.yaw);
      }
    } else if (w.kind === 'lunette') {
      /* faces 72 m meeting at 120°, flanks 19 m back from the shoulders; across the gorge a double palisade of logs */
      const sx = 72 * Math.sin(Math.PI / 3), sb = 72 * Math.cos(Math.PI / 3);
      rampart([[-sx, -sb - 19 + 24], [-sx, -sb + 24], [0, 24], [sx, -sb + 24], [sx, -sb - 19 + 24]], false, w.x, w.z, w.yaw);
      const r = [Math.cos(w.yaw), Math.sin(w.yaw)], f = [Math.sin(w.yaw), -Math.cos(w.yaw)], back = -sb - 19 + 24;
      for (const row of [back - 1.2, back - 2.6]) {
        const n = Math.ceil((2 * sx) / 4);
        for (let k = 0; k < n; k++) {
          const a0 = -sx + (2 * sx * k) / n, a1 = -sx + (2 * sx * (k + 1)) / n;
          const P = (a: number, off: number, h: number): THREE.Vector3 => {
            const x = w.x + r[0]! * a + f[0]! * (row + off), z = w.z + r[1]! * a + f[1]! * (row + off);
            return V(x, g.heightAt(x, z) + h, z);
          };
          for (const off of [-0.15, 0.15]) m.quad(P(a0, off, -0.2), P(a1, off, -0.2), P(a1, off, 2.6), P(a0, off, 2.6), LOGS, 1);
          m.quad(P(a0, -0.15, 2.6), P(a1, -0.15, 2.6), P(a1, 0.15, 2.6), P(a0, 0.15, 2.6), LOGS, 1);
        }
      }
    } else {
      const pts: [number, number][] = [];
      for (let k = 0; k < 5; k++) { const a = (k / 5) * Math.PI * 2; pts.push([Math.sin(a) * 26, Math.cos(a) * 26]); }
      rampart(pts, true, w.x, w.z, w.yaw);
    }
  }
  /* a house: walls of logs, a gable roof of thatch, the ridge along its long side */
  const house = (x: number, z: number, yaw: number, L: number, Wd: number, H: number): void => {
    const c = Math.cos(yaw), s = Math.sin(yaw);
    const y0 = Math.min(g.heightAt(x - c * L / 2, z - s * L / 2), g.heightAt(x + c * L / 2, z + s * L / 2), g.heightAt(x, z)) - 0.2;
    const P = (a: number, b: number, h: number): THREE.Vector3 => V(x + c * a - s * b, y0 + h, z + s * a + c * b);
    const l = L / 2, w = Wd / 2, R = H + Wd * 0.55;
    const [a, b, cc, d] = [P(-l, -w, 0), P(l, -w, 0), P(l, w, 0), P(-l, w, 0)];
    const [A, B, C, D] = [P(-l, -w, H), P(l, -w, H), P(l, w, H), P(-l, w, H)];
    m.quad(a, b, B, A, LOGS, 1); m.quad(b, cc, C, B, LOGS, 1); m.quad(cc, d, D, C, LOGS, 1); m.quad(d, a, A, D, LOGS, 1);
    const r0 = P(-l - 0.4, 0, R), r1 = P(l + 0.4, 0, R);
    const e = (q: THREE.Vector3, dx: number, dz: number): THREE.Vector3 => V(q.x + c * dx - s * dz, q.y - 0.35, q.z + s * dx + c * dz);
    m.quad(e(A, -0.4, -0.5), e(B, 0.4, -0.5), r1, r0, THATCH, 2);
    m.quad(e(C, 0.4, 0.5), e(D, -0.4, 0.5), r0, r1, THATCH, 2);
    m.tri(A, D, P(-l, 0, R - 0.3), LOGS, 1); m.tri(C, B, P(l, 0, R - 0.3), LOGS, 1);
  };
  /* a stone church: nave, apse, a bell tower with its spire, a dome on a drum */
  const church = (x: number, z: number, yaw: number): void => {
    const c = Math.cos(yaw), s = Math.sin(yaw);
    const y0 = g.heightAt(x, z) - 0.3;
    const P = (a: number, b: number, h: number): THREE.Vector3 => V(x + c * a - s * b, y0 + h, z + s * a + c * b);
    const block = (a0: number, a1: number, b0: number, b1: number, h0: number, h1: number, rgb: [number, number, number], k: number): void => {
      const q = [P(a0, b0, h0), P(a1, b0, h0), P(a1, b1, h0), P(a0, b1, h0)], Q = [P(a0, b0, h1), P(a1, b0, h1), P(a1, b1, h1), P(a0, b1, h1)];
      for (let i = 0; i < 4; i++) m.quad(q[i]!, q[(i + 1) % 4]!, Q[(i + 1) % 4]!, Q[i]!, rgb, k);
      m.quad(Q[0]!, Q[1]!, Q[2]!, Q[3]!, rgb, k);
    };
    const spire = (a: number, b: number, r: number, h0: number, h1: number, rgb: [number, number, number]): void => {
      for (let i = 0; i < 8; i++) {
        const t0 = (i / 8) * Math.PI * 2, t1 = ((i + 1) / 8) * Math.PI * 2;
        m.tri(P(a + Math.cos(t0) * r, b + Math.sin(t0) * r, h0), P(a + Math.cos(t1) * r, b + Math.sin(t1) * r, h0), P(a, b, h1), rgb, 4);
      }
    };
    block(-9, 9, -6, 6, 0, 9, PLASTER, 3);           /* the nave */
    block(9, 13, -4, 4, 0, 7, PLASTER, 3);           /* the apse */
    block(-17, -9, -4, 4, 0, 8, PLASTER, 3);         /* the refectory */
    block(-23, -17, -3, 3, 0, 18, PLASTER, 3);       /* the bell tower */
    spire(-20, 0, 3.2, 18, 27, ROOF);
    block(-3, 3, -3, 3, 9, 13, PLASTER, 3);          /* the drum */
    spire(0, 0, 3.6, 13, 19, ROOF);
    spire(0, 0, 0.3, 19, 22, [0.75, 0.62, 0.3]);     /* the cross's post, gilt */
  };
  for (const v of villages) {
    /* the street follows the contour: across the slope's fall */
    const e = 12, gx = g.heightAt(v.x + e, v.z) - g.heightAt(v.x - e, v.z), gz = g.heightAt(v.x, v.z + e) - g.heightAt(v.x, v.z - e);
    /* the street runs along the road through the village when there is one, else along the slope's contour */
    const yaw = v.yaw ?? (Math.hypot(gx, gz) > 1e-3 ? Math.atan2(gx, -gz) : 0.3) + Math.PI / 2;
    const sx = Math.sin(yaw), sz = -Math.cos(yaw);
    const per = Math.ceil(v.houses / 2);
    for (let k = 0; k < v.houses; k++) {
      const side = k < per ? -1 : 1, i = k < per ? k : k - per;
      const h1 = Math.sin(k * 12.9898 + v.x) * 43758.5453, r = h1 - Math.floor(h1);
      /* the houses start beyond the church's ground, when the village has one */
      const along = (i - (per - 1) / 2) * 24 + (r - 0.5) * 6 + (v.church ? Math.sign(i - (per - 1) / 2 || 1) * 45 : 0);
      const across = side * (13 + r * 3);
      const x = v.x + sx * along - sz * across, z = v.z + sz * along + sx * across;
      house(x, z, yaw + Math.PI / 2 + (r - 0.5) * 0.12, 7 + r * 1.5, 5.4, 2.6);
    }
    /* an Orthodox church stands with its altar (the apse) to the east */
    if (v.church) church(v.x, v.z, 0);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(m.pos, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(m.nor, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(m.col, 3));
  geo.setAttribute('aKind', new THREE.Float32BufferAttribute(m.kind, 1));
  geo.computeBoundingSphere();
  return geo;
}

export function worksMaterial(shared: Record<string, THREE.IUniform>): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: shared,
    vertexShader: /* glsl */ `attribute vec3 color; attribute float aKind; varying vec3 vC; varying vec3 vN; varying vec3 vW; varying float vK;
      void main() { vC = color; vN = normal; vK = aKind; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uSun; uniform vec3 uSunColour; uniform vec3 uSky; uniform vec3 uGround; uniform vec3 uFog; uniform float uFogDensity; uniform vec3 uEye;
      uniform sampler2D uShade; uniform float uShadeOn; uniform vec4 uHRect;
      ${AIR_GLSL}
      varying vec3 vC; varying vec3 vN; varying vec3 vW; varying float vK;
      float h1(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float n2(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h1(i), h1(i + vec2(1, 0)), f.x), mix(h1(i + vec2(0, 1)), h1(i + vec2(1, 1)), f.x), f.y); }
      void main() {
        vec3 n = normalize(vN), c = vC;
        float d = length(vW - uEye), near_ = 1.0 - smoothstep(30.0, 400.0, d);
        if (vK < 0.5) c *= 0.85 + 0.3 * n2(vW.xz * 0.7) * near_ + 0.1 * n2(vW.xz * 0.08);                  /* clods of earth */
        else if (vK < 1.5) c *= 1.0 - 0.28 * near_ * smoothstep(0.35, 0.5, abs(fract(vW.y / 0.24) - 0.5));  /* log courses */
        else if (vK < 2.5) c *= 0.82 + 0.3 * n2(vec2(vW.x + vW.z, vW.y * 6.0) * 3.0) * near_;                /* thatch */
        float lit = 1.0;
        if (uShadeOn > 0.5) { vec2 s = vec2(textureSize(uShade, 0)); lit = texture(uShade, ((vW.xz - uHRect.xy) / uHRect.zw + 0.5) / s).r; }
        float sun = max(dot(n, uSun), 0.0);
        vec3 amb = mix(uGround, uSky, n.y * 0.5 + 0.5);
        vec3 col = c * (amb * 0.9 + uSunColour * sun * 0.85 * lit);
        gl_FragColor = vec4(inAir(col, vW, d), 1.0);
      }`,
  });
}

/* ───────── roads: packed earth with the ruts of the carts, laid on the ground ───────── */
export function buildRoads(g: Ground, roads: { pts: { x: number; z: number }[]; width: number }[]): THREE.BufferGeometry {
  const pos: number[] = [], side: number[] = [];
  for (const r of roads) {
    const pts: { x: number; z: number }[] = [];
    for (let k = 0; k < r.pts.length - 1; k++) {
      const a = r.pts[k]!, b = r.pts[k + 1]!, n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / 6));
      for (let q = 0; q < n; q++) pts.push({ x: a.x + ((b.x - a.x) * q) / n, z: a.z + ((b.z - a.z) * q) / n });
    }
    pts.push(r.pts[r.pts.length - 1]!);
    /* smooth the corners a little (the road was drawn by hand on the plan) */
    for (let pass = 0; pass < 2; pass++) for (let k = 1; k < pts.length - 1; k++) {
      pts[k] = { x: (pts[k - 1]!.x + 2 * pts[k]!.x + pts[k + 1]!.x) / 4, z: (pts[k - 1]!.z + 2 * pts[k]!.z + pts[k + 1]!.z) / 4 };
    }
    const w = r.width / 2;
    for (let k = 0; k < pts.length - 1; k++) {
      const a = pts[k]!, b = pts[k + 1]!, len = Math.hypot(b.x - a.x, b.z - a.z) || 1, nx = -(b.z - a.z) / len, nz = (b.x - a.x) / len;
      const v = (p: { x: number; z: number }, s: number): [number, number, number] => { const x = p.x + nx * w * s, z = p.z + nz * w * s; return [x, g.heightAt(x, z) + 0.14, z]; };
      const quad: [number, number, number, number][] = [];
      for (const [p, s] of [[a, -1], [b, -1], [b, 1], [a, -1], [b, 1], [a, 1]] as [{ x: number; z: number }, number][]) { const q = v(p, s); quad.push([q[0], q[1], q[2], s]); }
      for (const q of quad) { pos.push(q[0], q[1], q[2]); side.push(q[3]); }
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('aSide', new THREE.Float32BufferAttribute(side, 1));
  geo.computeBoundingSphere();
  return geo;
}

export function roadMaterial(shared: Record<string, THREE.IUniform>): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: shared, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
    vertexShader: /* glsl */ `attribute float aSide; varying float vS; varying vec3 vW;
      void main() { vS = aSide; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uSun; uniform vec3 uSunColour; uniform vec3 uSky; uniform vec3 uGround; uniform vec3 uFog; uniform float uFogDensity; uniform vec3 uEye;
      uniform sampler2D uShade; uniform float uShadeOn; uniform vec4 uHRect;
      ${AIR_GLSL}
      varying float vS; varying vec3 vW;
      float h1(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float n2(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h1(i), h1(i + vec2(1, 0)), f.x), mix(h1(i + vec2(0, 1)), h1(i + vec2(1, 1)), f.x), f.y); }
      void main() {
        float s = abs(vS), d = length(vW - uEye), near_ = 1.0 - smoothstep(20.0, 300.0, d);
        vec3 c = vec3(0.47, 0.41, 0.31) * (0.85 + 0.25 * n2(vW.xz * 0.6));
        /* the carts' ruts, darker and damp; grass on the crown of the road between them */
        float rut = 1.0 - smoothstep(0.05, 0.12, abs(s - 0.32));
        c = mix(c, vec3(0.32, 0.27, 0.21), rut * 0.6 * near_ + rut * 0.25);
        c = mix(c, vec3(0.44, 0.47, 0.30), (1.0 - smoothstep(0.0, 0.14, s)) * 0.35);
        float a = 1.0 - smoothstep(0.7, 1.0, s + (n2(vW.xz * 0.35) - 0.5) * 0.25);
        float lit = 1.0;
        if (uShadeOn > 0.5) { vec2 sz = vec2(textureSize(uShade, 0)); lit = texture(uShade, ((vW.xz - uHRect.xy) / uHRect.zw + 0.5) / sz).r; }
        vec3 col = c * (mix(uGround, uSky, 0.75) * 0.85 + uSunColour * max(uSun.y, 0.0) * 0.6 * lit / max(uSun.y, 0.08) * 0.55);
        gl_FragColor = vec4(inAir(col, vW, d), a * 0.92);
      }`,
  });
}
