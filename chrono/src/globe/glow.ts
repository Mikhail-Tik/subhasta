/* globe/glow.ts — the glow of a fire over the place of the scene. How strong it is comes from the air's mood (`embers`), so an era
   says where it burns and the core never learns the word "Moscow"; and a glow is a thing of the dark, so it shows only when the sun
   of the scene is down. Flames and ash are the work of Phase 3; this is their light. */
import * as THREE from 'three';
import type { Frame } from '../core/frame';
import { llToVec, smoothstep } from '../core/math';
import { sunAltitude } from '../core/sun';

export class Glow {
  readonly sprite: THREE.Sprite;
  private readonly texture: THREE.CanvasTexture;

  constructor() {
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    const g = c.getContext('2d')!, r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    r.addColorStop(0, 'rgba(255,156,84,.62)'); r.addColorStop(0.22, 'rgba(226,96,52,.34)'); r.addColorStop(0.55, 'rgba(200,62,43,.12)'); r.addColorStop(1, 'rgba(200,62,43,0)');
    g.fillStyle = r; g.fillRect(0, 0, 128, 128);
    this.texture = new THREE.CanvasTexture(c);
    this.sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.texture, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, depthTest: false, opacity: 0 }));
    this.sprite.renderOrder = 2;
    this.sprite.visible = false;
  }

  update(frame: Frame, distanceKm: number): void {
    const { lat, lng } = frame.where.coord;
    const dark = 1 - smoothstep(-8, 6, sunAltitude(frame.sun.dayOfYear, frame.sun.hour, lat, lng));
    const strength = frame.air.embers * frame.titles * dark;
    this.sprite.visible = strength > 0.01;
    if (!this.sprite.visible) return;
    const p = llToVec(lat, lng);
    this.sprite.position.set(p[0] * 1.003, p[1] * 1.003, p[2] * 1.003);
    const size = (distanceKm / 6371) * 0.26;
    this.sprite.scale.set(size, size, 1);
    this.sprite.material.opacity = Math.min(1, strength);
  }

  dispose(): void { this.texture.dispose(); this.sprite.material.dispose(); }
}
