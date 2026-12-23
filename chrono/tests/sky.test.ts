/* One sky for every engine (task F-13): the field's dome and the pilot's take their clouds from field3d/shared/clouds.ts, as the
   1:1 scenes do — the clouds drift by the place's own clock, and how much of the sky they cover is a number. */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { FAIR_SKY, cloudCover, skyDome } from '../src/field3d/common';
import { PILOT_SKY, daylight } from '../src/field3d/pilot/daylight';
import { FAIR } from '../src/field3d/room/atmosphere';
import { CLOUDS_GLSL } from '../src/field3d/shared/clouds';

const src = (file: string): string => readFileSync(join(__dirname, '..', 'src', file), 'utf8');

describe('the sky over a field', () => {
  it('has the shared clouds and none of its own', () => {
    const sky = skyDome(), shader = (sky.mesh.material as THREE.ShaderMaterial).fragmentShader;
    expect(shader).toContain(CLOUDS_GLSL);
    expect(shader).toContain('clouds(d, normalize(uSun), uCloudT, uCloud)');
    expect(shader).not.toContain('highClouds');
    sky.dispose();
  });

  it('moves them by the second it is told and covers the share of the sky it is told', () => {
    const sky = skyDome(), u = sky.u;
    expect(u.uCloud!.value).toBe(FAIR_SKY);
    sky.clouds(34207.5, 0.8);
    expect(u.uCloudT!.value).toBe(34207.5);
    expect(u.uCloud!.value).toBe(0.8);
    /* the same second, the same sky: nothing of it is kept from frame to frame */
    sky.clouds(120, 0.2); sky.clouds(34207.5, 0.8);
    expect([u.uCloudT!.value, u.uCloud!.value]).toEqual([34207.5, 0.8]);
    sky.dispose();
  });

  it('the view tells it the battle\'s own clock and the rain of the hour, every frame', () => {
    expect(src('field3d/view.ts')).toContain('this.sky.clouds(this.sec, cloudCover(this.airNow?.rain ?? 0))');
  });

  it('a fair day is a third of the sky, as in the scenes; rain closes it over', () => {
    expect(FAIR_SKY).toBe(FAIR);
    expect(cloudCover(0)).toBe(FAIR_SKY);
    expect(cloudCover(-1)).toBe(FAIR_SKY);
    expect(cloudCover(0.2)).toBeGreaterThan(cloudCover(0.1));
    expect(cloudCover(0.5)).toBe(1);
    expect(cloudCover(3)).toBe(1);
  });
});

describe('the sky over the Paris pilot', () => {
  it('has the shared clouds, by the quarter\'s clock, with its cover a number', () => {
    const scene = new THREE.Scene(), day = daylight(scene);
    const dome = scene.children.find((o): o is THREE.Mesh => o instanceof THREE.Mesh && (o.material as THREE.ShaderMaterial).fragmentShader?.includes('zenith'))!;
    const material = dome.material as THREE.ShaderMaterial;
    expect(material.fragmentShader).toContain(CLOUDS_GLSL);
    expect(material.fragmentShader).toContain(`clouds(r,normalize(sunDir),time,${PILOT_SKY.toFixed(2)})`);
    /* the noise it had of its own is gone */
    expect(material.fragmentShader).not.toMatch(/float noise\(vec2 p\)/);
    day.update(900);
    expect(material.uniforms.time!.value).toBe(900);
    expect(PILOT_SKY).toBeGreaterThan(0.1); expect(PILOT_SKY).toBeLessThan(0.9);
  });
});
