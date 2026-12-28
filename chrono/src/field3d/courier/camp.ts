import type { Reactions } from './reactions';
import { withdrawal } from './road';
import { company } from './company';
import type { Wardrobe } from './skins';
import * as T from 'three';
import type { Figure } from '../../types/sandbox';
import { Kit } from '../room/props';
import { hearth } from '../room/hearth';
import { SHAPES_FIELD1812 } from '../room/shapes/field1812';
import { firesAt } from './flame';
import { rise, surfaceHeight } from './land';
import { atmosphere, dice, type Air } from './air';

const note: Figure['note'] = {
  text: 'У костра', evidence: 'reconstruction', provenance: [],
  basis: 'Люди и их расположение — допущение. Образцы формы из сцен проекта указаны в карточке.',
};
export const fires = [[2.8, -2], [5.4, -14], [.5, -25], [-6, -12], [14, -28], [18, -27], [7, -40]];
export const courier: Figure = {
  id: 'courier', at: [-.754, .724], space: 'field', dress: 'guard-horse-officer-1812',
  pose: 'stand', turn: -55, height: 1.74, years: 22, wears: { hat: 'forage', hands: 'gloves' }, note,
};
const figures: Record<'asleep' | 'warm' | 'watch', Figure> = {
  asleep: {
    id: 'sleep', at: [1.98, -2.76], space: 'field', dress: 'grenadier-1812', pose: 'sit', turn: -128, height: 1.67, years: 34,
    wears: { hat: 'forage', kit: 'off' }, does: [{ act: 'doze', note }], note
  },
  warm: {
    id: 'belt', at: [3.85, -2.15], space: 'field', dress: 'grenadier-coat-1812', pose: 'work', turn: 75, height: 1.72, years: 25,
    wears: { hat: 'bare', kit: 'off' }, does: [{ act: 'warm', note }], note
  },
  watch: { id: 'watch', at: [3.48, -4.66], space: 'field', dress: 'grenadier-1812', pose: 'stand', turn: 130, height: 1.81, years: 44, note },
};

export function camp(scene: T.Scene, u: Air, assets: Wardrobe, camera: T.Camera) {
  const rest = company(scene, assets, figures, u, camera);
  const moving = withdrawal(scene, u, assets.maps, camera);
  const kit = new Kit();
  hearth(kit);
  const bed = kit.done(), seat = new Kit();
  scene.add(firesAt(u, fires));
  const coals = new Kit();
  for (const [x, z] of fires) {
    // Conform the underside to the slope. A flat disk pokes out downhill.
    const ground = bed.clone().translate(x, 0, z);
    const p = ground.attributes.position;
    for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) + surfaceHeight(p.getX(i), p.getZ(i)));
    coals.painted(ground);
  }
  const embers = new T.ShaderMaterial({
    uniforms: u, vertexColors: true, side: T.DoubleSide,
    vertexShader: /* glsl */ `
      varying vec3 pos, ash;
      void main(){
        pos=position;
        ash=pow(color,vec3(.4545));
        gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);
      }`,
    fragmentShader: atmosphere + /* glsl */ `
      varying vec3 ash;
      void main(){
        vec3 c=ash*vec3(.69,.51,.39);
        c.r+=max(.0,ash.r-ash.g*1.6)*(.83+.15*sin(11.*time));
        paint(air(c,pos));
      }`,
  });
  scene.add(new T.Mesh(coals.done(), embers));
  const light = new T.PointLight(0xff8126, 5, 6);
  light.position.set(2.8, .5, -2);
  scene.add(light);
  const lowFires = [fires[3], fires[1]].map(([x, z]) => {
    const glow = new T.PointLight(0xff893e, 5, 4.65);
    glow.position.set(x, rise(x, z) + .5, z);
    scene.add(glow);
    return glow;
  });
  const log = new Kit();
  log.stick([1.68, .218, -2.55], [2.20, .218, -2.94], .23, .237, 0x503d30, 14);
  log.stick([1.68, .218, -2.55], [1.669, .218, -2.543], .203, .203, 0x997555, 14);
  const rnd = dice(405);
  for (let i = 0; i < 27; i++) {
    const a = i * 2.4, y = .218 + Math.sin(a) * .22, d = Math.cos(a) * .13;
    log.stick([1.68 + d, y, -2.55 + 1.34 * d], [2.2 + d, y, -2.94 + 1.34 * d], .017, .022, i % 2 ? 0x302920 : 0x453323, 5);
  }
  // Bark wraps the log along its axis. The cut end has its own grain.
  const bark = new T.MeshStandardMaterial({ vertexColors: true });
  bark.onBeforeCompile = shader => {
    shader.uniforms.wood = { value: assets.maps.bark };
    shader.uniforms.woodNR = { value: assets.maps['bark-NR'] };
    shader.vertexShader = 'varying vec3 logPos;\n' + shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nlogPos=position-vec3(1.68,.218,-2.55);');
    shader.fragmentShader = 'varying vec3 logPos; uniform sampler2D wood,woodNR;\n' + shader.fragmentShader
      .replace('#include <color_fragment>', /* glsl */ `
        #include <color_fragment>
        vec2 cut=vec2(.6*logPos.x+.8*logPos.z,logPos.y);
        float axis=.8*logPos.x-.6*logPos.z;
        vec2 st=vec2(atan(cut.y,cut.x)*.47746483,axis*1.5);
        vec3 grain=texture2D(wood,st).rgb;
        vec3 pores=texture2D(woodNR,st).rgb;
        float d=length(cut+vec2(.014,.024));
        float ring=sin(d*445.+3.*grain.r+sin(d*48.));
        float end=(1.-smoothstep(-.001,.006,axis))*(1.-smoothstep(.185,.21,length(cut)));
        vec3 heart=vec3(.21,.119,.065)*(.89+.18*ring+.4*pores.r);
        diffuseColor.rgb=mix(diffuseColor.rgb*(.17+3.8*grain)*(.42+pores.x),heart,end);
        diffuseColor.rgb*=.54+.44*smoothstep(-.224,-.031,logPos.y);
      `)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=.49+.5*pores.b;');
  };
  scene.add(new T.Mesh(log.done(), bark));
  bed.dispose();
  for (let i = 0; i < 156; i++) {
    const x = rnd() * 5 - 1.5, z = rnd() * 5 - 2.64, r = .011 + rnd() ** 3 * .049;
    if (Math.hypot(x - 2.8, z + 2) < 1.) continue;
    seat.put(new T.DodecahedronGeometry(r).scale(1, .37, .93), i % 2 ? 0x4c4437 : 0x302723, [x, .004, z], [.1, x, .23]);
  }
  for (let i = 0; i < 12; i++) {
    const z = -1.14 + .13 * (rnd() - .5), x = 2.99 + .26 * (rnd() - .5);
    seat.stick([x, .048, z], [x + .62 + rnd() * .34, .047, z + .31 * (rnd() - .5)], .015, .008, 0x4b3221, 6);
  }
  seat.painted(SHAPES_FIELD1812['field-musket'](0).rotateY(.91).translate(1.91, .009, .57));
  seat.painted(SHAPES_FIELD1812['field-pouch'](0).rotateY(-.72).translate(1.88, .002, .94));
  scene.add(new T.Mesh(seat.done(), new T.MeshStandardMaterial({ vertexColors: true })));
  return (s: number, columnTime = s, warm = false, reactions?: Reactions) => {
    light.intensity = 5.4 + .62 * Math.sin(11 * s) + .32 * Math.sin(19.8 * s + .47);
    lowFires[0].intensity = 5.6 + .65 * Math.cos(9.3 * s);
    lowFires[1].intensity = 6.6 + .72 * Math.sin(8.7 * s);
    rest(s, moving(columnTime), warm, reactions);
  };
}
