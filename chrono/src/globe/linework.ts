/* globe/linework.ts — the rivers, drawn as lines and not as pixels: they stay crisp at any height.
   Natural Earth, public domain; prepared by tools/build-geo.mjs. */
import * as THREE from 'three';
import { LineMaterial } from 'three/addons/lines/LineMaterial.js';
import { LineSegments2 } from 'three/addons/lines/LineSegments2.js';
import { LineSegmentsGeometry } from 'three/addons/lines/LineSegmentsGeometry.js';
import { clamp, llToVec, smoothstep } from '../core/math';
import type { Theatre } from './earth';

export interface RiverData { unit: number; rivers: { r: number; c: number[] }[] }

const SUMMER = new THREE.Color(0x86aed2), WINTER = new THREE.Color(0xa9c6e2);

export class Linework {
  readonly group = new THREE.Group();
  private readonly major: LineSegments2;
  private readonly minor: LineSegments2;

  constructor(data: RiverData, theatre: Theatre | null) {
    const big: number[] = [], small: number[] = [];
    const R = 1.0006;
    for (const river of data.rivers) {
      const c = river.c;
      let lng = c[0]! * data.unit, lat = c[1]! * data.unit;
      const near = theatre !== null && lng > theatre.west - 12 && lng < theatre.east + 12 && lat > theatre.south - 8 && lat < theatre.north + 8;
      if (river.r > 5 && !near) continue;
      const out = river.r <= 5 ? big : small;
      let prev = llToVec(lat, lng);
      for (let i = 2; i < c.length; i += 2) {
        lng += c[i]! * data.unit; lat += c[i + 1]! * data.unit;
        const p = llToVec(lat, lng);
        out.push(prev[0] * R, prev[1] * R, prev[2] * R, p[0] * R, p[1] * R, p[2] * R);
        prev = p;
      }
    }
    const make = (positions: number[]): LineSegments2 => {
      const g = new LineSegmentsGeometry();
      g.setPositions(positions.length ? positions : [0, 0, 0, 0, 0, 0]);
      const m = new LineMaterial({ color: SUMMER.getHex(), linewidth: 1, transparent: true, opacity: 0.6, depthWrite: false });
      const line = new LineSegments2(g, m);
      line.frustumCulled = false;
      return line;
    };
    this.major = make(big); this.minor = make(small);
    this.group.add(this.minor, this.major);
  }


  /** The small rivers come in as the camera comes down; under snow the water reads lighter. */
  update(distanceKm: number, snow: number): void {
    const major = this.major.material as LineMaterial, minor = this.minor.material as LineMaterial;
    major.linewidth = 1.2; minor.linewidth = 0.9;      // CSS pixels: three.js keeps the material's resolution itself
    major.opacity = 0.62 + 0.14 * snow;
    minor.opacity = (0.5 + 0.14 * snow) * (1 - smoothstep(1300, 2700, distanceKm));
    this.minor.visible = minor.opacity > 0.02;
    major.color.copy(SUMMER).lerp(WINTER, clamp(snow));
    minor.color.copy(major.color);
  }

  dispose(): void {
    for (const l of [this.major, this.minor]) { l.geometry.dispose(); (l.material as LineMaterial).dispose(); }
  }
}
