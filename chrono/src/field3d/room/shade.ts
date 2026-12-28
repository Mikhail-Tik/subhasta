import { BONES } from './skeleton';
/* field3d/room/shade.ts — the shadows of the people of a 1:1 scene (people.ts). The buildings' shadow map is drawn once for the
   hour and kept; every frame it is copied back and the people alone are drawn into it, by the same pose as they are seen in: one
   draw, and their shadows fall on steps and walls and merge with the shade of a house. Where the sun does not reach — indoors, at
   dusk, under a cloud — and where the map is too coarse for a shoe, a soft spot lies under each foot and under the whole figure:
   one more draw. Both are functions of the scene's second, like the figures themselves. */
import * as THREE from 'three';

/** What the shadows ask of three's renderer (the test hands in its own). */
export type ShadeRenderer = Pick<THREE.WebGLRenderer, 'getRenderTarget' | 'setRenderTarget' | 'initRenderTarget' | 'copyTextureToTexture' | 'render' | 'autoClear'>;

export interface Shade {
  /** the spots under the feet, a mesh of the scene */
  spots: THREE.Mesh;
  /** lay the people into the sun's shadow map: before anything that takes a shadow is drawn */
  cast(renderer: ShadeRenderer, scene: THREE.Object3D): void;
  dispose(): void;
}

const SPOT = 1.5;
const SPOT_VS = (max: number): string => `
attribute float aFig;
uniform vec4 uPlace[${max}]; uniform vec4 uMove[${max}]; uniform vec4 uAnkle[${2 * max}];
varying vec2 vAt; varying vec3 vL; varying vec3 vR; varying float vK; varying float vLow;
void main() {
  int f = int(aFig + .5);
  vec4 place = uPlace[f], mv = uMove[f];
  float c = cos(place.z), s = sin(place.z);
  vAt = position.xz * ${SPOT.toFixed(2)};
  vL = uAnkle[2 * f].xzy; vR = uAnkle[2 * f + 1].xzy;
  vLow = mv.x == 5. || mv.x == 8. || mv.x == 9. || mv.x >= 12. ? 1. : 0.;
  /* a figure of another space, or one standing in water, has none */
  float on = mv.w * step(place.w, .05);
  vec3 w = vec3(c * vAt.x + s * vAt.y + place.x, .02 - place.w, -s * vAt.x + c * vAt.y + place.y);
  vec4 v = viewMatrix * vec4(w, 1.);
  vK = on * (1. - smoothstep(35., 60., -v.z));
  gl_Position = vK > 0. ? projectionMatrix * v : vec4(2., 2., 2., 1.);
}`;
const SPOT_FS = `
varying vec2 vAt; varying vec3 vL; varying vec3 vR; varying float vK; varying float vLow;
/* a shoe: long along the way it points, darkest where it bears, gone as it lifts */
float shoe(vec3 a) { vec2 q = (vAt - a.xy - vec2(0., -.05)) / vec2(.085, .17); return exp(-dot(q, q)) * exp(-max(0., a.z - .08) * 14.); }
void main() {
  float feet = (1. - vLow) * (1. - (1. - .62 * shoe(vL)) * (1. - .62 * shoe(vR)));
  vec2 m = vLow > .5 ? vec2(0., -.12) : (vL.xy + vR.xy) * .5, q = (vAt - m) / vec2(.36, .34);
  float body = (vLow > .5 ? .42 : .3) * exp(-dot(q, q)), edge = 1. - smoothstep(.62, .75, length(vAt));
  gl_FragColor = vec4(.035, .032, .03, vK * edge * (1. - (1. - feet) * (1. - body)));
}`;

/** The shade of `count` figures of `geometry`, posed by the GLSL `pose` (its deform()) and the figures' own `uniforms`. */
export function buildShade(geometry: THREE.BufferGeometry, uniforms: Record<string, THREE.IUniform>, pose: string, count: number, max: number): Shade {
  /* the figures as the sun sees them: depth alone */
  const depth = new THREE.MeshBasicMaterial({ colorWrite: false, side: THREE.DoubleSide, fog: false });
  depth.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    /* P-15: while a figure's detailed head is drawn (own row's height below zero, people.ts), our own face, which gives way to it there
       (aFace 1), casts its shade drawn in toward the head's middle: it lies inside the new head then, and never darkens its chin and neck
       in a ragged patch, as a face a little bigger than the head it stands for would; the shade of the head on the ground stays */
    shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\n' + pose + '\nattribute float aFace;').replace('#include <begin_vertex>', `vec4 turnQ; vec3 rest0 = position;
      if (aFace > .5 && aFace < 1.5 && boneAt(int(aFig + .5), ${3 * BONES}).y < 0.) rest0 = vec3(0., 1.585, -.005) + (position - vec3(0., 1.585, -.005)) * .84;
      vec3 transformed = deform(rest0, turnQ);`);
  };
  depth.customProgramCacheKey = () => 'room-people-shade';
  const caster = new THREE.Mesh(geometry, depth);
  caster.frustumCulled = false;
  const stage = new THREE.Scene();
  stage.add(caster);

  const quad = new THREE.InstancedBufferGeometry();
  quad.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, 0, -0.5, -0.5, 0, 0.5, 0.5, 0, 0.5, 0.5, 0, -0.5], 3));
  quad.setIndex([0, 1, 2, 0, 2, 3]);
  quad.setAttribute('aFig', new THREE.InstancedBufferAttribute(new Float32Array(Array.from({ length: count }, (_, i) => i)), 1));
  quad.instanceCount = count;
  const paint = new THREE.ShaderMaterial({ uniforms, vertexShader: SPOT_VS(max), fragmentShader: SPOT_FS, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -16 });
  const spots = new THREE.Mesh(quad, paint);
  spots.name = 'Тени у ног';
  spots.frustumCulled = false;
  spots.renderOrder = 1;

  /* the sun's map without the people, and whether the houses have just been drawn into it anew */
  let sun: THREE.DirectionalLight | null = null, kept: THREE.WebGLRenderTarget | null = null, fresh = true;
  const drop = (): void => { kept?.depthTexture?.dispose(); kept?.dispose(); kept = null; };
  const watch = (scene: THREE.Object3D): void => {
    scene.traverse((o) => { if (!sun && (o as THREE.DirectionalLight).isDirectionalLight && o.castShadow) sun = o as THREE.DirectionalLight; });
    if (!sun) return;
    /* three asks for the matrices each time it draws the map, and at no other time */
    const shadow = sun.shadow, own = shadow.updateMatrices;
    shadow.updateMatrices = function (...a) { fresh = true; own.apply(this, a); };
  };
  return {
    spots,
    cast(renderer, scene) {
      if (!sun) watch(scene);
      const map = sun?.shadow.map;
      if (!sun || !map?.depthTexture || !(sun.intensity > 0)) return;
      const before = renderer.getRenderTarget(), autoClear = renderer.autoClear;
      if (!kept || kept.width !== map.width || kept.height !== map.height) {
        drop();
        kept = new THREE.WebGLRenderTarget(map.width, map.height);
        kept.depthTexture = new THREE.DepthTexture(map.width, map.height, map.depthTexture.type);
        kept.depthTexture.format = map.depthTexture.format;
        renderer.initRenderTarget(kept);
        fresh = true;
      }
      if (fresh) renderer.copyTextureToTexture(map.depthTexture, kept.depthTexture!);
      else renderer.copyTextureToTexture(kept.depthTexture!, map.depthTexture);
      fresh = false;
      renderer.autoClear = false;
      renderer.setRenderTarget(map as THREE.WebGLRenderTarget);
      renderer.render(stage, sun.shadow.camera);
      renderer.setRenderTarget(before);
      renderer.autoClear = autoClear;
    },
    dispose() {
      if (sun) delete (sun.shadow as { updateMatrices?: unknown }).updateMatrices;
      sun = null;
      drop(); depth.dispose(); quad.dispose(); paint.dispose();
    },
  };
}
