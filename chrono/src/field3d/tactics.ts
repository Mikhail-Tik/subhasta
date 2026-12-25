/* field3d/tactics.ts — «Тактика сверху» on the ground at 1:1: the same arrows, lines and names as on the plan (globe/tactics.ts),
   laid on the measured relief point by point and seen straight down, north up. The view (field3d/view.ts) holds its camera
   over the field while this layer is on; the layer itself only draws — a function of the battle, the minute and the camera. */
import * as THREE from 'three';
import type { EraIndex } from '../core/era';
import { readTactics, type Tactics } from '../core/tactics';
import { planTactics } from '../globe/plantactics';
import { type Box, tacticsSvg } from '../globe/tactics';
import type { TacticalBattle } from '../types/chronoglobe';
import type { Ground } from './ground';

export class GroundTactics {
  readonly element = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  private readonly tactics: Tactics;
  private readonly v = new THREE.Vector3();
  private shown = '';

  /** `over` (the default): the layer of «Тактика сверху», the camera held straight down over the field. Not `over`: the same signs
   *  seen by whatever eye the view has — a map spread on the ground (board F-38), read from a man's height or from a flight. */
  constructor(private readonly host: HTMLElement, battle: TacticalBattle, ix: EraIndex, private readonly ground: Ground, private readonly colour: (side: string) => string,
    private readonly over = true) {
    this.tactics = readTactics(battle, ix);
    this.element.setAttribute('class', 'cg-g-tac');
    this.element.setAttribute('aria-hidden', 'true');
    host.prepend(this.element);
    if (over) host.classList.add('cg-g-tactics');
  }

  /** How far above the field's middle the eye must stand to see the whole sheet (a 45° lens). */
  static height(battle: TacticalBattle): number { return Math.min(16000, battle.extentKm * 1270); }

  /** Draws the layer and gives back the boxes its texts take: the view sets its names around them. */
  draw(camera: THREE.Camera, w: number, h: number, minutes: number): Box[] {
    const g = this.ground;
    const { svg, boxes } = tacticsSvg(this.tactics, {
      project: (lat, lng) => {
        const q = g.toLocal(lat, lng);
        this.v.set(q.x, g.heightAt(q.x, q.z) + 1, q.z);
        if (!this.over) {
          /* a map read by an eye that stands on the land: whatever lies before the eye is on the sheet, however far (the walking
             eye's depth is not the sheet's business); what lies behind it is not */
          this.v.applyMatrix4(camera.matrixWorldInverse);
          if (this.v.z > -1) return null;
          this.v.applyMatrix4(camera.projectionMatrix);
          return [(this.v.x * 0.5 + 0.5) * w, (-this.v.y * 0.5 + 0.5) * h];
        }
        this.v.project(camera);
        return this.v.z > 1 || this.v.z < -1 ? null : [(this.v.x * 0.5 + 0.5) * w, (-this.v.y * 0.5 + 0.5) * h];
      },
      colour: this.colour, minutes, focus: planTactics.focus,
    });
    if (svg !== this.shown) {
      this.shown = svg;
      this.element.setAttribute('viewBox', `0 0 ${w} ${h}`);
      this.element.innerHTML = svg;
    }
    return boxes;
  }

  dispose(): void { this.element.remove(); if (this.over) this.host.classList.remove('cg-g-tactics'); }
}
