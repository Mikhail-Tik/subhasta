/* Петербург, Зимний дворец, 20 июля (2 августа) 1914 года, пятый час дня: день, когда Германия объявила России войну. В Николаевском
   зале перед Казанской иконой, у которой в 1812 году молился Кутузов, прочитан манифест и отслужен молебен о победе; царь говорит
   офицерам гвардии и Петербургского округа, что не заключит мира, пока последний неприятельский воин не уйдёт с русской земли.
   На Дворцовой площади ждёт толпа с флагами, хоругвями, иконами и портретами царя: когда он выйдет на балкон, она опустится на
   колени и запоёт «Боже, Царя храни». Первая сцена 1:1 главы «Великая война» (4-war). Рамка — Историко-культурный стандарт (путь к
   Великой российской революции); факты, без оценок; даты в двух стилях; насилие не изображается.

   Источники, прочитанные 23 декабря 2026 года по страницам archive.org (V — слова прочитаны на странице издания):
   «Слова Государя Императора Николая Александровича о войне» (СПб.: Тип. «Виктория», [1914]) — манифест (с. 8—10) и отчёт
   «Высочайший выход» (с. 11—15; с. 11, 13, 14, 15 сверены по снимкам листов 16, 18, 19, 20); «Алтайский крестьянин» (Барнаул), 1914,
   № 29, с. [3]—4 — манифест, принятый по телеграфу (сверено по снимкам обоих листов); М. Палеолог, «La Russie des tsars pendant la
   grande guerre», т. 1 (Париж, 1921), с. 45—46 (по записи исследовательской базы data/research/v90/raw/C.json, сверенной по снимкам
   листов 62—63) и английское издание «An Ambassador's Memoirs», т. 1 (Нью-Йорк, 1925), с. 46, 48, 50—52, 108; Дж. Бьюкенен,
   «My Mission to Russia», т. 1 (Бостон, 1923), с. 211—212 — со слов, сам он в зале не был. Отречение 1917 г. и Брестский договор —
   по записям исследовательской базы (G.json, E.json).

   Главное расхождение: Палеолог называет зал «salle de Saint-Georges» (Георгиевским), но тут же пишет, что он «тянется вдоль
   набережной Невы»; отчёт того же года четырежды называет Николаевский зал. Сцена идёт за отчётом (gaps). Меры зала, площади,
   колонны, убранство, цвет фасада — реконструкция и так названы (fabric.reconstructed). Облик царя, императрицы, великих княжон и
   графа Фредерикса — из записей полосы «Портреты» (likeness.ts); у остальных лица свои. */

import type { FabricPart, RoomScene, Scatter, Sourced } from '../../../types/sandbox';
import type { Provenance } from '../../../types/chronoglobe';

const at = (sourceId: string, citationDetail: string, certainty: 'V' | 'S' = 'V'): Provenance => ({ sourceId, citationDetail, certainty });
const yes = (text: string, ...provenance: Provenance[]): Sourced => ({ text, provenance, evidence: 'confirmed' });
const once = (text: string, basis: string, ...provenance: Provenance[]): Sourced => ({ text, provenance, evidence: 'mentioned', basis });
const ours = (text: string, basis: string, ...provenance: Provenance[]): Sourced => ({ text, provenance, evidence: 'reconstruction', basis });

/* ———— the plan: x east, z south, y up; −z is north, towards the Neva ————
   The palace's south front stands on z = 0, the square south of it; the north wing runs along the Neva at z ≈ −161, and in it, on the
   main floor (HF above the ground), the Nicholas hall. The official account: «Посреди Николаевского зала было приготовлено место для
   богослужения» (p. 11); Paléologue: the hall «runs along the Neva quay» (Eng., p. 50). All measures are ours (fabric.reconstructed). */
const HF = 8.4;                                       // the main floor above the square
const HX0 = 14, HX1 = 68, HZ0 = -160, HZ1 = -140, HH = 13.5;   // the Nicholas hall: 54 × 20 m
const HC: [number, number] = [41, -150];             // the place of the service in the middle of the hall
const PX = 105, PN = -161, PS = 0;                   // the palace: half its length, its north and south fronts
const BX = 6.5, BZ = 3.4;                            // the balcony over the gate: half its width, its front
const COL: [number, number] = [0, 140];              // the Alexander column
const GS: [number, number] = [0, 100], GR = 210;     // the General Staff's arc: its centre and radius

const WALL = 0xf4f0e6, GILT_T = 0xc9a24a, FRONT = 0xa4624a, RED_GRANITE = 0x8a5e50, YELLOW = 0xd8b878;
const box = (x: number, y: number, z: number, w: number, h: number, d: number, material: FabricPart['material'], tint?: number, glow?: number, turn?: number): FabricPart =>
  ({ kind: 'box', at: [x, y, z], size: [w, h, d], material, ...(tint !== undefined ? { tint } : {}), ...(glow ? { glow } : {}), ...(turn ? { turn } : {}) });
const hash1 = (x: number): number => { const s = Math.sin(x * 12.9898) * 43758.5453; return s - Math.floor(s); };
const r2 = (v: number) => Math.round(v * 100) / 100;
/** the turn (degrees) that faces a thing standing at `from` towards `to`: its front is −z before the turn */
const facing = (from: [number, number], to: [number, number]) => (Math.atan2(-(to[0] - from[0]), -(to[1] - from[1])) * 180) / Math.PI;
/* R-20: the bearer on the square holds the church banner: its staff stands before him, 0.19 m out, where the hands of `hold` close (acts.ts) */
const KHORUGV: [number, number] = [-6, 37.4], KHORUGV_TURN = -10;
const BEARER = (p: [number, number], turn: number, y = 0): [number, number, number] =>
  [Math.round((p[0] - Math.sin((turn * Math.PI) / 180) * 0.19) * 1000) / 1000, y, Math.round((p[1] - Math.cos((turn * Math.PI) / 180) * 0.19) * 1000) / 1000];

/** a wall along x at z, from x0 to x1, its foot at y0, with tall windows and a row of small ones over them every `bay` metres */
function windowWallX(z: number, x0: number, x1: number, y0: number, height: number, thick: number, bay: number, ww: number,
  sill: number, top: number, upper: [number, number] | null, tint: number, glow: number): FabricPart[] {
  const out: FabricPart[] = [];
  const n = Math.floor((x1 - x0) / bay);
  const first = x0 + ((x1 - x0) - (n - 1) * bay) / 2;
  let cursor = x0;
  for (let i = 0; i < n; i++) {
    const c = first + i * bay, a = c - ww / 2, b = c + ww / 2;
    out.push(box((cursor + a) / 2, y0, z, a - cursor, height, thick, 'plaster', tint));
    out.push(box(c, y0, z, ww, sill, thick, 'plaster', tint));
    out.push(box(c, y0 + sill, z, ww, 0.06, thick + 0.1, 'stone', 0xe8e2d4));
    out.push(box(c, y0 + sill, z, ww - 0.1, top - sill, 0.06, 'glass', undefined, glow));
    for (let k = 1; k < 5; k++) out.push(box(c, y0 + sill + ((top - sill) * k) / 5, z, ww, 0.06, 0.1, 'plaster', 0xf6f3ea));
    out.push(box(c, y0 + sill + 0.02, z, 0.07, top - sill - 0.04, 0.1, 'plaster', 0xf6f3ea));
    if (upper) {
      const [u0, u1] = upper;
      out.push(box(c, y0 + top, z, ww, u0 - top, thick, 'plaster', tint));
      out.push(box(c, y0 + u0, z, ww * 0.8, u1 - u0, 0.06, 'glass', undefined, glow));
      for (const s of [-1, 1]) out.push(box(c + s * ww * 0.45, y0 + u0, z, ww * 0.1, u1 - u0, thick, 'plaster', tint));
      out.push(box(c, y0 + u1, z, ww, height - u1, thick, 'plaster', tint));
    } else out.push(box(c, y0 + top, z, ww, height - top, thick, 'plaster', tint));
    cursor = b;
  }
  out.push(box((cursor + x1) / 2, y0, z, x1 - cursor, height, thick, 'plaster', tint));
  return out;
}

/* ———— the Nicholas hall ———— */
function hall(): FabricPart[] {
  const out: FabricPart[] = [];
  const cx = (HX0 + HX1) / 2, cz = (HZ0 + HZ1) / 2, L = HX1 - HX0, D = HZ1 - HZ0;
  /* the ground floor under the hall, the floor of parquet, the ceiling with its gilt cornice and panels */
  out.push(box(cx, 0, cz, L + 1.6, HF - 0.06, D + 1.6, 'plaster', FRONT));
  out.push(box(cx, HF - 0.06, cz, L, 0.06, D, 'parquet'));
  out.push(box(cx, HF + HH, cz, L + 1.6, 0.6, D + 1.6, 'plaster', 0xf6f3ec));
  for (const z of [HZ0 + 0.25, HZ1 - 0.25]) out.push(box(cx, HF + HH - 0.9, z, L, 0.9, 0.5, 'plaster', 0xeee8da), box(cx, HF + HH - 1.0, z, L, 0.12, 0.6, 'gilt', GILT_T));
  for (const x of [HX0 + 0.25, HX1 - 0.25]) out.push(box(x, HF + HH - 0.9, cz, 0.5, 0.9, D, 'plaster', 0xeee8da), box(x, HF + HH - 1.0, cz, 0.6, 0.12, D, 'gilt', GILT_T));
  for (let i = 0; i <= 6; i++) out.push(box(HX0 + 3 + i * ((L - 6) / 6), HF + HH - 0.06, cz, 0.18, 0.06, D - 3, 'gilt', GILT_T));
  for (const z of [cz - 4, cz + 4]) out.push(box(cx, HF + HH - 0.06, z, L - 6, 0.06, 0.18, 'gilt', GILT_T));
  /* the long walls: on the Neva (north) and on the court (south), tall windows and a row of small ones over them */
  out.push(...windowWallX(HZ0 - 0.4, HX0 - 0.8, HX1 + 0.8, HF, HH, 0.8, 4.5, 2.3, 0.9, 8.2, [9.2, 11.6], WALL, 0.95));
  out.push(...windowWallX(HZ1 + 0.4, HX0 - 0.8, HX1 + 0.8, HF, HH, 0.8, 4.5, 2.3, 0.9, 8.2, [9.2, 11.6], WALL, 0.7));
  /* the end walls with their doors in gilt frames */
  for (const s of [-1, 1]) {
    const x = s < 0 ? HX0 - 0.4 : HX1 + 0.4;
    out.push(box(x, HF, cz, 0.8, HH, D + 1.6, 'plaster', WALL));
    for (const dz of [-5.5, 5.5]) {
      out.push(box(x - s * 0.42, HF, cz + dz, 0.06, 5.2, 2.6, 'oak', 0x3a2a1c));
      out.push(box(x - s * 0.45, HF, cz + dz - 1.45, 0.08, 5.6, 0.3, 'gilt', GILT_T), box(x - s * 0.45, HF, cz + dz + 1.45, 0.08, 5.6, 0.3, 'gilt', GILT_T));
      out.push(box(x - s * 0.45, HF + 5.6, cz + dz, 0.1, 0.5, 3.2, 'gilt', GILT_T));
    }
  }
  /* the columns before the long walls (an order of our own: the hall's interior is not described by those we read) */
  for (const z of [HZ0 + 1.25, HZ1 - 1.25]) out.push({ kind: 'colonnade', at: [cx, HF, z], size: [L - 1.6, HH - 1.6, 0.95], count: 16, order: 'corinthian', material: 'marble', tint: 0xf8f6f0 });
  /* the place of the service: a carpet, a low dais, two analoi, the image of the Saviour beside the Kazan icon, candle stands */
  out.push(box(HC[0], HF, HC[1], 9.2, 0.02, 6.8, 'cloth', 0x8a2a26));
  out.push(box(HC[0] + 0.6, HF + 0.02, HC[1], 3.6, 0.14, 4.2, 'oak', 0x5a3a24), box(HC[0] + 0.6, HF + 0.16, HC[1], 3.4, 0.01, 4.0, 'cloth', 0xa8342c));
  out.push(box(HC[0], HF + 0.16, HC[1], 0.56, 1.0, 0.56, 'cloth', 0x9a7434), box(HC[0], HF + 1.16, HC[1], 0.66, 0.04, 0.66, 'gilt', GILT_T));
  out.push(box(HC[0] + 0.7, HF + 0.16, HC[1] + 1.5, 0.5, 1.0, 0.5, 'cloth', 0x9a7434), box(HC[0] + 0.7, HF + 1.16, HC[1] + 1.5, 0.6, 0.04, 0.6, 'gilt', GILT_T));
  out.push(box(HC[0] + 0.7, HF + 0.16, HC[1] - 1.5, 0.5, 1.0, 0.5, 'cloth', 0x9a7434), box(HC[0] + 0.7, HF + 1.16, HC[1] - 1.5, 0.6, 0.04, 0.6, 'gilt', GILT_T));
  out.push(box(HC[0] + 0.78, HF + 1.2, HC[1] - 1.5, 0.06, 0.82, 0.62, 'gilt', 0xd8b04a), box(HC[0] + 0.74, HF + 1.3, HC[1] - 1.5, 0.02, 0.56, 0.44, 'cloth', 0x4a3426));
  for (const [dx, dz] of [[-1.2, -2.2], [-1.2, 2.2], [1.8, -2.2], [1.8, 2.2]] as const) {
    out.push({ kind: 'cylinder', at: [HC[0] + dx, HF + 0.16, HC[1] + dz], size: [0.1, 1.5, 0.1], material: 'gilt', tint: GILT_T });
    out.push({ kind: 'cylinder', at: [HC[0] + dx, HF + 1.66, HC[1] + dz], size: [0.34, 0.06, 0.34], material: 'gilt', tint: GILT_T });
    for (const [ox, oz] of [[0, 0], [0.1, 0], [-0.1, 0], [0, 0.1], [0, -0.1]] as const) out.push({ kind: 'cylinder', at: [HC[0] + dx + ox, HF + 1.72, HC[1] + dz + oz], size: [0.025, 0.28, 0.025], material: 'paper', tint: 0xf2ead0, glow: 0.6 });
  }
  /* the small table at which the manifest was read */
  out.push(box(HC[0] - 2.6, HF, HC[1] + 2.7, 1.0, 0.76, 0.6, 'oak', 0x4a2e1c), box(HC[0] - 2.6, HF + 0.76, HC[1] + 2.7, 1.1, 0.03, 0.7, 'cloth', 0x8a2a26));
  return out;
}

/* ———— the palace round the hall: the wings as masses, the south front with its gate and the balcony ———— */
function palace(): FabricPart[] {
  const out: FabricPart[] = [];
  const H = 22, dress = (bays: number): FabricPart['dress'] => ({ style: 'baroque', floors: 3, bays, roof: 'hip', roofMaterial: 'iron', plinth: 1.2 });
  /* the Neva wing either side of the hall; over the hall its roof */
  out.push({ kind: 'box', at: [(-PX + HX0 - 1.6) / 2, 0, (PN + HZ1 + 1.6) / 2], size: [HX0 - 1.6 + PX, H, HZ1 + 1.6 - PN], material: 'plaster', tint: FRONT, dress: dress(30) });
  out.push({ kind: 'box', at: [(PX + HX1 + 1.6) / 2, 0, (PN + HZ1 + 1.6) / 2], size: [PX - HX1 - 1.6, H, HZ1 + 1.6 - PN], material: 'plaster', tint: FRONT, dress: dress(9) });
  out.push(box((HX0 + HX1) / 2, HF + HH + 0.6, (HZ0 + HZ1) / 2, HX1 - HX0 + 1.6, 0.4, HZ1 - HZ0 + 1.6, 'iron', 0x5a6a5e));
  /* the east and west wings, the court between them left open */
  for (const s of [-1, 1]) out.push({ kind: 'box', at: [s * (PX - 11), 0, (HZ1 + 1.6 - 24) / 2], size: [22, H, -24 - HZ1 - 1.6], material: 'plaster', tint: FRONT, dress: dress(18) });
  /* the south front on the square; its middle a little forward and higher, three arches of the gate under the balcony */
  for (const s of [-1, 1]) out.push({ kind: 'box', at: [s * (PX + 14) / 2, 0, -12], size: [PX - 14, H, 24], material: 'plaster', tint: FRONT, dress: dress(26) });
  out.push({ kind: 'box', at: [0, 0, -12.6], size: [28, H + 2.4, 26.4], material: 'plaster', tint: FRONT, dress: { style: 'baroque', floors: 3, bays: 5, roof: 'hip', roofMaterial: 'iron', plinth: 1.2 } });
  for (const x of [-5.2, 0, 5.2]) out.push(box(x, 0, 0.72, 3.6, 6.2, 0.1, 'iron', 0x1e1f20), box(x, 6.2, 0.74, 4.2, 0.5, 0.14, 'stone', 0xe8e0d0));
  for (const x of [-7.8, -2.6, 2.6, 7.8]) out.push({ kind: 'column', at: [x, 0, 1.0], size: [1.0, HF - 0.4, 1.0], order: 'corinthian', material: 'plaster', tint: 0xf2ece0 });
  /* the balcony: its slab on the columns, a railing of iron with a gilt rail, the open door behind */
  out.push(box(0, HF - 0.4, (PS + BZ) / 2 + 0.3, 2 * BX + 1.0, 0.4, BZ - PS + 0.6, 'stone', 0xe0d8c8));
  out.push({ kind: 'colonnade', at: [0, HF, BZ + 0.2], size: [2 * BX + 0.8, 1.0, 0.04], count: 40, order: 'post', material: 'iron', tint: 0x1e1f20 });
  out.push(box(0, HF + 1.0, BZ + 0.2, 2 * BX + 1.0, 0.07, 0.14, 'gilt', GILT_T));
  for (const s of [-1, 1]) {
    out.push({ kind: 'colonnade', at: [s * (BX + 0.4), HF, (PS + BZ) / 2 + 0.6], size: [BZ - PS, 1.0, 0.04], turn: 90, count: 10, order: 'post', material: 'iron', tint: 0x1e1f20 });
    out.push(box(s * (BX + 0.4), HF + 1.0, (PS + BZ) / 2 + 0.6, 0.14, 0.07, BZ - PS, 'gilt', GILT_T));
  }
  out.push(box(0, HF, 0.66, 2.6, 4.6, 0.12, 'glass', undefined, 0.35), box(0, HF + 4.6, 0.7, 3.2, 0.5, 0.16, 'gilt', GILT_T));
  for (const s of [-1, 1]) out.push(box(s * 1.45, HF, 0.7, 0.3, 4.6, 0.16, 'gilt', GILT_T));
  /* the quay on the Neva and its granite parapet */
  out.push(box(0, -0.06, -168, 700, 0.06, 14, 'cobble', 0x6a665e), box(0, 0, -175.4, 700, 1.0, 0.9, 'stone', 0xb8a898));
  return out;
}

/* ———— the square: the paving, the column, the General Staff's arc and its arch ———— */
function square(): FabricPart[] {
  const out: FabricPart[] = [];
  out.push(box(0, -0.08, 160, 640, 0.08, 330, 'cobble', 0x76716a));
  /* the palace's own ground between the square and the quay (its courtyards are paved): so the country beyond goes round the Neva, not over it (L-49) */
  out.push(box(0, -0.07, -83, 640, 0.06, 156, 'cobble', 0x6e6a62));
  /* the column on its pedestal (red granite), the angel with the cross; the railing round it */
  const [cx, cz] = COL;
  out.push(box(cx, 0, cz, 10, 0.9, 10, 'stone', 0xb8b0a2), box(cx, 0.9, cz, 6.4, 6.4, 6.4, 'stone', RED_GRANITE), box(cx, 7.3, cz, 7.0, 0.5, 7.0, 'bronze', 0x5a4a30));
  out.push({ kind: 'cylinder', at: [cx, 7.8, cz], size: [3.7, 25.6, 3.7], material: 'stone', tint: 0x9a6a58 });
  out.push(box(cx, 33.4, cz, 4.6, 1.4, 4.6, 'bronze', 0x5a4a30), { kind: 'cylinder', at: [cx, 34.8, cz], size: [3.0, 3.8, 3.0], material: 'bronze', tint: 0x5a4a30 });
  out.push({ kind: 'cone', at: [cx, 38.6, cz], size: [1.4, 3.6, 1.4], material: 'bronze', tint: 0x4a3e2a }, box(cx, 41.8, cz, 0.18, 2.4, 0.18, 'bronze', 0x4a3e2a), box(cx, 43.2, cz, 1.1, 0.16, 0.16, 'bronze', 0x4a3e2a));
  for (const [x, z, t] of [[cx, cz - 9, 0], [cx, cz + 9, 0], [cx - 9, cz, 90], [cx + 9, cz, 90]] as const) {
    out.push({ kind: 'colonnade', at: [x, 0, z], size: [18, 1.1, 0.05], count: 40, order: 'post', material: 'iron', tint: 0x1e1f20, ...(t ? { turn: t } : {}) });
  }
  /* the General Staff building: an arc of fronts facing the palace, the triumphal arch in its middle */
  for (let deg = -54; deg <= 54; deg += 6) {
    if (Math.abs(deg) < 3) continue;
    const a = (deg * Math.PI) / 180, x = GS[0] + Math.sin(a) * GR, z = GS[1] + Math.cos(a) * GR;
    out.push({ kind: 'box', at: [r2(x), 0, r2(z)], size: [r2(GR * 0.1047 + 0.6), 23, 20], turn: deg, material: 'plaster', tint: YELLOW,
      dress: { style: 'classical', floors: 3, bays: 7, roof: 'flat', plinth: 1.0 } });
  }
  out.push(box(GS[0], 0, GS[1] + GR, 24, 28, 22, 'plaster', YELLOW), box(GS[0], 0, GS[1] + GR - 11.1, 11, 17, 0.2, 'iron', 0x1e1f20));
  out.push({ kind: 'colonnade', at: [GS[0], 0, GS[1] + GR - 11.6], size: [22, 17, 1.2], count: 6, order: 'corinthian', material: 'plaster', tint: 0xf2ece0 });
  out.push(box(GS[0], 28, GS[1] + GR, 12, 3.4, 8, 'bronze', 0x3e4a3a));
  /* the stand with the mobilization notice near the palace; the corner of the Admiralty's garden far west */
  out.push(box(24, 0, 30.1, 1.6, 2.4, 0.12, 'board', 0x3a2e22), box(23.3, 0, 30.1, 0.12, 2.6, 0.2, 'board', 0x2a2218), box(24.7, 0, 30.1, 0.12, 2.6, 0.2, 'board', 0x2a2218));
  out.push(box(-14, 0, 34.3, 1.4, 0.5, 0.8, 'board', 0x5a4a36));
  return out;
}

/* ———— the flags, banners, icons and portraits carried in the crowd (Paléologue: «des drapeaux, des bannières, des icones, des
   portraits du tsar», fr. p. 46). How many and where are ours ———— */
function carried(): FabricPart[] {
  const out: FabricPart[] = [];
  for (let i = 0; i < 40; i++) {
    const x = r2(-80 + hash1(i * 3.1) * 160), z = r2(14 + hash1(i * 5.7 + 2) * 90);
    if (Math.hypot(x - COL[0], z - COL[1]) < 14 || (Math.abs(x) < 16 && z < 40)) continue;
    const kind = i % 4;
    out.push({ kind: 'cylinder', at: [x, 0, z], size: [0.06, 4.2, 0.06], material: 'timber', tint: 0x5a4030 });
    if (kind === 0) {
      /* the national flag: white, blue, red */
      out.push(box(x + 0.7, 3.62, z, 1.4, 0.18, 0.02, 'cloth', 0xb02a2a), box(x + 0.7, 3.8, z, 1.4, 0.18, 0.02, 'cloth', 0x2a4a9a), box(x + 0.7, 3.98, z, 1.4, 0.18, 0.02, 'cloth', 0xf2f0ea));
    } else if (kind === 1) {
      /* a church banner: crimson cloth on a cross-bar, a gilt device and fringe */
      out.push(box(x, 3.9, z, 1.0, 0.06, 0.06, 'gilt', GILT_T), box(x, 2.6, z, 0.9, 1.3, 0.02, 'cloth', 0x9a2228), box(x, 3.05, z - 0.012, 0.42, 0.5, 0.01, 'gilt', GILT_T), box(x, 2.56, z, 0.92, 0.06, 0.03, 'gilt', GILT_T));
    } else if (kind === 2) {
      /* an icon in its case on a pole */
      out.push(box(x, 3.4, z, 0.6, 0.78, 0.08, 'gilt', 0xd8b04a), box(x, 3.5, z - 0.045, 0.42, 0.56, 0.01, 'cloth', 0x4a3426));
    } else {
      /* a portrait of the tsar in a gilt frame */
      out.push(box(x, 3.3, z, 0.66, 0.86, 0.06, 'gilt', GILT_T), box(x, 3.36, z - 0.035, 0.52, 0.72, 0.01, 'cloth', 0x3a3a34));
    }
  }
  return out;
}

const fabric: FabricPart[] = [...hall(), ...palace(), ...square(), ...carried()];

/* ———— the living people's places (kept free of the still crowd) ———— */
const NICK: [number, number] = [HC[0] - 0.95, HC[1] - 0.25];
const ALIX: [number, number] = [HC[0] - 2.2, HC[1] - 3.3];
const OLGA: [number, number] = [HC[0] - 3.2, HC[1] - 3.7], TATIANA: [number, number] = [HC[0] - 4.1, HC[1] - 3.4];
const MARIA: [number, number] = [HC[0] - 4.9, HC[1] - 3.9], ANASTASIA: [number, number] = [HC[0] - 5.7, HC[1] - 3.5];
const FRED: [number, number] = [HC[0] - 3.4, HC[1] - 5.0];
const PALEO: [number, number] = [HC[0] - 1.6, HC[1] + 3.6], NN: [number, number] = [HC[0] - 2.8, HC[1] + 4.1], SPAL: [number, number] = [HC[0] - 0.2, HC[1] + 4.4];
const VAS: [number, number] = [HC[0] + 0.75, HC[1] + 0.1];
const OFF_A: [number, number] = [HC[0] - 5.8, HC[1] - 2.6], OFF_B: [number, number] = [HC[0] - 5.4, HC[1] + 3.6], OFF_C: [number, number] = [HC[0] - 4.2, HC[1] + 5.4];
const DAMA_A: [number, number] = [HC[0] - 8.6, HC[1] - 4.8], DAMA_B: [number, number] = [HC[0] - 7.0, HC[1] - 4.2];
/** where the eye comes into the hall: at the edge of the ring kept free about the place of the service */
const EYE: [number, number] = [HC[0] - 7.2, HC[1] + 2.6];
const nearSegment = (p: [number, number], a: [number, number], b: [number, number]): number => {
  const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / (dx * dx + dz * dz)));
  return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dz);
};
const HALL_LIVING: [number, number][] = [NICK, ALIX, OLGA, TATIANA, MARIA, ANASTASIA, FRED, PALEO, NN, SPAL, VAS,
  [HC[0] + 2.0, HC[1] - 1.1], [HC[0] + 2.0, HC[1] + 1.2], OFF_A, OFF_B, OFF_C, DAMA_A, DAMA_B, [HC[0] + 5.8, HC[1] + 5.2]];
/* the square's living people stand before the eye that comes out of the gate */
const SQ_LIVING: [number, number][] = [[-6, 37.4], [-4.4, 36.6], [-9.2, 40.6], [6.2, 39.2], [3.8, 41.6], [10.4, 36.8], [-14, 35.6], [-12.6, 41.4], [1.6, 35.2], [22.8, 32.0], [8.8, 44.2]];

/* ———— the still crowd: in the hall «cinq ou six mille personnes» (Paléologue, fr. p. 45); on the square «стотысячный народ»
   (the account, p. 15). Drawn: a few hundred in the hall, a thousand on the square ———— */
const HALL_CROWD: [number, number, number, number][] = [];
for (let x = HX0 + 1.2; x <= HX1 - 1.2; x += 1.02) for (let z = HZ0 + 2.4; z <= HZ1 - 2.4; z += 1.02) {
  const jx = r2(x + (hash1(x * 3.1 + z) - 0.5) * 0.5), jz = r2(z + (hash1(x + z * 2.3) - 0.5) * 0.5);
  if (((jx - HC[0] - 0.5) / 7.4) ** 2 + ((jz - HC[1]) / 5.6) ** 2 < 1) continue;
  if (HALL_LIVING.some(([a, b]) => Math.hypot(a - jx, b - jz) < 0.75)) continue;
  if (nearSegment([jx, jz], [EYE[0] - 1.5, EYE[1] + 0.6], HC) < 1.3) continue;      // the eye's own way to the altar
  if (hash1(jx * 1.7 + jz * 2.9) < 0.26) continue;
  /* the doors at the hall's ends kept clear for the procession */
  if ((jx < HX0 + 3 || jx > HX1 - 3) && Math.abs(Math.abs(jz - (HZ0 + HZ1) / 2) - 5.5) < 1.8) continue;
  HALL_CROWD.push([jx, jz, r2(facing([jx, jz], HC) + (hash1(jx + jz * 3.3) - 0.5) * 40), HF]);
}
const SQUARE_CROWD: [number, number, number][] = [];
for (let z = 16; z <= 134; z += 1.25 + (z - 16) * 0.016) {
  const half = Math.min(130, 46 + (z - 16) * 0.8), step = 1.3 + (z - 16) * 0.018;
  for (let x0 = -half; x0 <= half; x0 += step) {
    const x = r2(x0 + (hash1(x0 * 1.31 + z * 0.7) - 0.5) * step * 0.8), zz = r2(z + (hash1(x0 * 0.53 + z * 1.9) - 0.5) * 0.9);
    if (hash1(x * 2.3 + zz * 0.37) < 0.42 + Math.max(0, zz - 70) * 0.005) continue;
    if (Math.hypot(x - COL[0], zz - COL[1]) < 13) continue;
    if (SQ_LIVING.some(([a, b]) => Math.hypot(a - x, b - zz) < 1.1)) continue;
    if (Math.abs(x + 2.2) < 3.2 && zz < 49) continue;               // the way from the gate kept open before the eye
    if (Math.abs(x - 24) < 2.2 && Math.abs(zz - 31) < 2.6) continue;  // the stand with the notice
    if (Math.abs(x + 14) < 1.6 && Math.abs(zz - 34.3) < 1.2) continue; // the bench
    SQUARE_CROWD.push([x, zz, r2(facing([x, zz], [0, 0]) + (hash1(x * 3.3 + zz) - 0.5) * 50)]);
  }
}
/* the front rows under the balcony already on their knees: a seated figure set lower stands for a kneeling one */
const KNEELING: [number, number, number, number][] = [];
for (let x = -30; x <= 30; x += 0.95) for (let z = 7.2; z <= 14.6; z += 1.1) {
  const jx = r2(x + (hash1(x * 2.7 + z) - 0.5) * 0.4), jz = r2(z + (hash1(x + z * 4.1) - 0.5) * 0.4);
  if (Math.abs(jx + 2.2) < 3.2 || hash1(jx * 5.1 + jz) < 0.2) continue;
  KNEELING.push([jx, jz, r2(facing([jx, jz], [0, 0]) + (hash1(jx * 1.3 + jz) - 0.5) * 20), -0.42]);
}

const clutter: Scatter[] = [
  { kind: 'stander', at: HALL_CROWD,
    note: once('Двор в парадных мундирах, офицеры гарнизона в походной форме, дамы, министры, члены Совета и Думы, сенаторы — пять или шесть тысяч человек.',
      'Число и мундиры — у Палеолога (фр. т. 1, с. 45; англ., с. 50); кто собрался — по отчёту «Высочайший выход» (с. 11). Нарисованы несколько сотен; одеты они так же, как ближайшие живые фигуры: мужчины, как и было у молебна, с непокрытой головой; платки дам — условность, шляп каркас не знает.',
      at('paleo1921', 'т. 1, с. 45'), at('paleo1925', 'т. 1, с. 50'), at('slova1914', 'с. 11')) },
  { kind: 'stander', at: SQUARE_CROWD,
    note: yes('Толпа на Дворцовой площади с флагами, хоругвями, иконами и портретами царя. Отчёт называет её «стотысячным народом».',
      at('paleo1921', 'т. 1, с. 46'), at('paleo1925', 'т. 1, с. 51—52'), at('slova1914', 'с. 15')) },
  { kind: 'sitter', at: KNEELING,
    note: ours('Передние ряды под балконом стоят на коленях.', 'Отчёт: когда их величества вышли на балкон, «весь народ опустился на колени» (с. 15); ещё раньше на колени встал народ на набережной, когда царь прибыл (с. 13). Что первые ряды площади опустились раньше, чем открылась дверь балкона, — наше; коленопреклонённая фигура передана сидящей, посаженной ниже.',
      at('slova1914', 'с. 13, 15')) },
  { kind: 'chandelier', at: [[HX0 + 8, HC[1], 0, HF + HH - 2.6], [HX0 + 21, HC[1], 0, HF + HH - 2.6], [HX1 - 21, HC[1], 0, HF + HH - 2.6], [HX1 - 8, HC[1], 0, HF + HH - 2.6]], scale: 1.2,
    note: ours('Люстры Николаевского зала.', 'В прочитанных описаниях дня о люстрах ничего нет; число и рисунок наши. День ясный или пасмурный — тоже не сказано.') },
  { kind: 'lantern', at: [[-40, 18, 0], [40, 18, 0], [-70, 60, 0], [70, 60, 0], [-30, 100, 0], [30, 100, 0]],
    note: ours('Фонари на площади.', 'Уличных фонарей прочитанные очевидцы не описывают; места и рисунок наши.') },
  { kind: 'droshky', at: [[-150, 40, 90], [-152, 52, 95], [150, 46, -90]],
    note: ours('Извозчики у края площади.', 'Об извозчиках в этот день в прочитанных источниках ничего нет; их места наши.') },
  { kind: 'horse', at: [[-147.3, 40, 90], [-149.3, 52, 95], [147.3, 46, -90]],
    note: ours('Лошади в оглоблях.', 'Масть и упряжь — допущение.') },
];

export const winterPalace1914: RoomScene = {
  schemaVersion: '2.35',
  id: 'winter-palace-1914',
  place: 'Петербург',
  title: 'Зимний дворец: манифест о войне',
  year: 1914,
  date: '1914-08-02',
  hour: 16.75,
  lat: 59.9399,
  lng: 30.3146,
  north: 0,
  calendar: 'julian',
  dateLine: '20 июля (2 августа) 1914 года, пятый час дня',
  person: { name: 'Николай II', life: 'император; в этот день объявил подданным войну с Германией' },
  lede: yes('Зимний дворец, 20 июля (2 августа) 1914 года. Германия объявила войну. Перед Казанской иконой царь клянётся не заключать мира, пока враг на русской земле. На площади ждёт толпа.',
    at('slova1914', 'с. 11, 14'), at('paleo1921', 'т. 1, с. 45—46')),
  spaces: [
    { id: 'zal', name: 'Николаевский зал', kind: 'interior', floor: HF, bounds: [HX0 + 1.0, HX1 - 1.0, HZ0 + 2.0, HZ1 - 2.0], ceiling: HF + HH - 0.4,
      blocks: [[HC[0] - 0.35, HC[0] + 1.1, HC[1] - 1.85, HC[1] + 1.85], [HC[0] - 3.15, HC[0] - 2.05, HC[1] + 2.35, HC[1] + 3.05]],
      eye: [EYE[0], HF + 1.7, EYE[1]], aim: [HC[0] - 2.2, HF + 1.3, HC[1] - 2.2], fov: 60,
      doors: [{ to: 'balkon', at: [HX0 + 1.4, (HZ0 + HZ1) / 2 + 5.5], label: 'Через покои — на балкон над площадью' }] },
    { id: 'balkon', name: 'Балкон над площадью', kind: 'yard', floor: HF, bounds: [-BX + 0.3, BX - 0.3, PS + 1.0, BZ - 0.2], ceiling: 60,
      eye: [-2.4, HF + 1.7, 1.9], aim: [3, 0, 44], fov: 62,
      doors: [{ to: 'zal', at: [0, PS + 1.1], label: 'Назад, во дворец, в Николаевский зал' }, { to: 'ploshchad', at: [BX - 0.6, 2.2], label: 'Вниз, через ворота, на площадь' }] },
    { id: 'ploshchad', name: 'Дворцовая площадь', kind: 'street', bounds: [-140, 140, 6, 150], ceiling: 80,
      blocks: [[COL[0] - 5, COL[0] + 5, COL[1] - 5, COL[1] + 5], [22.8, 25.2, 29.6, 30.6], [-14.8, -13.2, 33.8, 34.8]],
      eye: [-2.2, 1.7, 46], aim: [0, 7.5, 0], fov: 62,
      doors: [{ to: 'balkon', at: [0, 6.6], label: 'Через ворота — на балкон' }] },
  ],
  fabric: {
    parts: fabric,
    measure: ours('Николаевский зал тянется вдоль набережной Невы; посреди него приготовлено место для молебна. На площадь выходит южный фасад дворца с балконом.',
      'Отчёт «Высочайший выход»: молебствие «въ Николаевскомъ залѣ», «посреди Николаевскаго зала было приготовлено мѣсто для богослуженія» (с. 11); царь и царица вышли «на балконъ Зимняго дворца» (с. 15). Палеолог: зал «runs along the Neva quay» (англ., т. 1, с. 50). Обмеров, плана и описания убранства в прочитанных изданиях нет: все меры наши.',
      at('slova1914', 'с. 11, 15'), at('paleo1925', 'т. 1, с. 50')),
    reconstructed: [
      'Николаевский зал 54 × 20 м, высота 13,5 м, на высоте 8,4 м над площадью; окна на Неву и во двор в два яруса, колонны вдоль длинных стен, белые стены, золочёные карнизы, люстры — наши меры и наше убранство: в прочитанных изданиях их нет.',
      'Место для богослужения: ковёр, низкий помост, аналой с Казанской иконой, образ Спаса рядом, подсвечники, столик для чтения манифеста — схема по словам отчёта о «мѣстѣ для богослуженія» и «аналоѣ» (с. 11) и Палеолога об «алтаре» посреди зала (англ., с. 50).',
      'Дворец — массы крыльев вокруг открытого двора, южный фасад с выступом посредине, три арки ворот, балкон над ними: плана дворца мы не читали. Над какой дверью был балкон, отчёт не пишет (с. 15); балкон над главными воротами — наше допущение.',
      'Цвет фасада (красно-бурый), кровля, рисунок окон — допущение; в прочитанных изданиях о цвете дворца в 1914 году ничего нет.',
      'Площадь, Александровская колонна (красный гранит, ангел с крестом), дуга Главного штаба с аркой — схема по общему облику места; их меры и расстояния наши.',
      'Флаги (бело-сине-красные), хоругви, иконы и портреты в толпе — по словам Палеолога (фр., с. 46) и отчёта о «національныхъ флагахъ» (с. 15); их рисунок, число и места наши.',
    ],
  },
  items: [
    {
      id: 'ikona', name: 'Казанская икона Божией Матери', shape: 'kyiv-icon', space: 'zal', at: [HC[0] + 0.02, HF + 1.2, HC[1]], turn: 90, feel: 'wood', lenses: ['art', 'history'],
      caption: yes('Чудотворную икону привезли из Казанского собора на Невском. Палеолог помнил: перед ней в 1812 году долго молился Кутузов, уезжая к армии.',
        at('slova1914', 'с. 11'), at('paleo1921', 'т. 1, с. 45'), at('paleo1925', 'т. 1, с. 50')),
      detail: yes('На аналое — два образа: Спас Нерукотворный из часовни на Петербургской стороне и Казанская Божия Матерь. После молебна царь и царица приложились «ко кресту и чудотворнымъ образамъ».',
        at('slova1914', 'с. 11, 14')),
      action: { verb: 'Подойти к образу', done: '«…ко кресту и чудотворнымъ образамъ»', states: 2 },
    },
    {
      id: 'evangelie', name: 'Евангелие', shape: 'kyiv-codex', space: 'zal', at: [HC[0] + 0.7, HF + 1.2, HC[1] + 1.5], turn: 90, feel: 'paper', lenses: ['history', 'society'],
      caption: yes('Царь подходит к аналою и поднимает правую руку к Евангелию. Говорит медленно, вполголоса — Палеолог разбирал каждое слово.',
        at('paleo1925', 'т. 1, с. 51'), at('buchanan1923', 'т. 1, с. 212')),
      detail: once('Бьюкенен, со слов: царь взял Евангелие в правую руку. Палеолог, стоявший напротив: поднял руку к Евангелию, которое ему поднесли. Клятва, пишут оба, повторяет клятву Александра I 1812 года.',
        'Палеолог — очевидец (англ., т. 1, с. 51; фр., с. 46); Бьюкенен в зале не был и пишет со слов (т. 1, с. 211—212). Перевод редакции.',
        at('paleo1925', 'т. 1, с. 51'), at('paleo1921', 'т. 1, с. 46'), at('buchanan1923', 'т. 1, с. 211—212')),
      action: { verb: 'Раскрыть', done: '«…не заключу мира»', states: 2 },
    },
    {
      id: 'manifest', name: 'Высочайший манифест', shape: 'tar-verses', space: 'zal', at: [HC[0] - 2.6, HF + 0.8, HC[1] + 2.7], turn: -80, feel: 'paper', lenses: ['history', 'society'],
      caption: yes('Духовник их величеств о. Васильев читает манифест: Германия «внезапно объявила Россіи войну».',
        at('slova1914', 'с. 8—10, 13')),
      detail: yes('«Въ грозный часъ испытанія да будутъ забыты внутреннія распри. Да укрѣпится еще тѣснѣе единеніе Царя съ Его народомъ». Дан «въ Санктъ-Петербургѣ въ двадцатый день іюля».',
        at('slova1914', 'с. 10')),
      action: { verb: 'Развернуть лист', done: '«…внезапно объявила Россіи войну»', states: 2 },
    },
    {
      id: 'chasy', name: 'Часы флигель-адъютанта', shape: 'pokl-watch', space: 'zal', at: [HC[0] - 2.3, HF + 0.8, HC[1] + 2.55], turn: 20, feel: 'metal', lenses: ['science', 'history'],
      caption: once('К четырём часам зал полон. В исходе четвёртого яхта «Александрия» подходит из Петергофа; в начале пятого их величества входят в зал.',
        'Часы — в отчёте «Высочайший выход» (с. 11—13); Палеолог приехал во дворец «в три часа» (англ., т. 1, с. 50). Карманные часы на столике — наша вещь.',
        at('slova1914', 'с. 11—13'), at('paleo1925', 'т. 1, с. 50')),
      detail: yes('С яхты семья пересела на катер «Петергоф» и подошла ко дворцу под салют Петропавловской крепости. Народ на набережной встретил её на коленях, с гимном.',
        at('slova1914', 'с. 12—13')),
      action: { verb: 'Открыть крышку', done: 'Пятый час дня', states: 2 },
    },
    {
      id: 'khorugv', name: 'Хоругвь', shape: 'banner', space: 'ploshchad', at: BEARER(KHORUGV, KHORUGV_TURN), turn: KHORUGV_TURN + 45, feel: 'cloth', lenses: ['art', 'society'],
      caption: yes('Площадь пришла с флагами, хоругвями, иконами и портретами царя. Когда он выйдет на балкон, флаги склонятся.',
        at('paleo1921', 'т. 1, с. 46'), at('slova1914', 'с. 15')),
      detail: yes('«Когда ихъ Величества вышли на балконъ, весь народъ опустился на колѣни; національные флаги склонились и пѣніе гимна „Боже, Царя Храни“ и громовое „ура“ огласили площадь».',
        at('slova1914', 'с. 15')),
      action: { verb: 'Развернуть', done: '«Боже, Царя храни»', states: 2 },
    },
    {
      id: 'gazeta', name: '«Алтайский крестьянин», № 29', shape: 'newspaper', space: 'ploshchad', at: [-14, 0.52, 34.3], turn: 160, feel: 'paper', lenses: ['society', 'science'],
      caption: yes('Через шесть дней манифест печатает газета в Барнауле — по телеграфу, с пропуском: «Пропускъ телеграфа; „судьбу безучастно“».',
        at('altai1914', '№ 29, с. [3]—4')),
      detail: once('Без двух слов фраза рвётся: Россия «никогда не взирала на ихъ*)…» — и сноска восстанавливает: «судьбу безучастно». Внизу подпись «Ж. А.».',
        'Номер 29 «Алтайского крестьянина» датирован 26 июля по описанию копии Internet Archive (на снятых листах даты нет). Лист на скамье площади — наша вещь: в Петербурге в этот день газеты из Барнаула быть не могло.',
        at('altai1914', '№ 29, с. [3]—4')),
      action: { verb: 'Развернуть', done: '«…судьбу безучастно»', states: 2 },
    },
    {
      id: 'slova', name: 'Брошюра «Слова Государя о войне»', shape: 'smolny-pamphlet', space: 'ploshchad', at: [-13.6, 0.52, 34.1], turn: -20, feel: 'paper', lenses: ['society', 'history'],
      caption: yes('Слова царя офицерам скоро выйдут брошюрой: «Съ спокойствіемъ и достоинствомъ встрѣтила наша великая матушка-Русь извѣстіе…»',
        at('slova1914', 'с. 14')),
      detail: once('Брошюра (СПб., тип. «Виктория») собрала манифест, отчёт о выходе и указ о созыве Думы и Совета на 26 июля. Год на ней не напечатан.',
        'Состав — по листам копии (с. 7—16); год 1914 — по описанию копии Internet Archive. На площади в этот день её ещё не продавали: вещь на скамье наша.',
        at('slova1914', 'с. 7—16')),
      action: { verb: 'Раскрыть', done: '«…крѣпкой, какъ стѣна гранитная»', states: 2 },
    },
    {
      id: 'mobilizatsiya', name: 'Объявление о мобилизации', shape: 'smolny-sign', space: 'ploshchad', at: [24, 1.3, 30.18], turn: 180, feel: 'paper', lenses: ['society', 'history'],
      caption: once('Указ о мобилизации обнародован на рассвете 18 (31) июля. Подъём всеобщий — в рабочих кварталах так же, как в богатых.',
        'Палеолог, запись пятницы 31 июля 1914 г. (англ., т. 1, с. 46; перевод редакции). Текста объявления мы не читали: лист на щите — наша вещь, его строки не воспроизводят подлинник.',
        at('paleo1925', 'т. 1, с. 46')),
      detail: yes('Накануне Палеолог видел на вокзале поезда, «набитые офицерами и солдатами»: «Это было похоже на мобилизацию». В ту же субботу вечером Германия объявила войну.',
        at('paleo1925', 'т. 1, с. 35, 48')),
      action: { verb: 'Прочесть', done: 'Мобилизация', states: 2 },
    },
  ],
  quest: {
    title: 'День объявления войны',
    steps: [
      { prompt: 'Что случилось? Разверните манифест на столике у аналоя.', need: { item: 'manifest', state: 1 },
        reveal: yes('Германия, «встрѣтивъ отказъ» отменить военные меры, «внезапно объявила Россіи войну». Манифест зовёт оградить «честь, достоинство, цѣлость Россіи».',
          at('slova1914', 'с. 9—10')) },
      { prompt: 'Что пообещал царь? Раскройте Евангелие на аналое.', need: { item: 'evangelie', state: 1 },
        reveal: yes('«Я здѣсь торжественно заявляю, что не заключу мира до тѣхъ поръ, пока послѣдній непріятельскій воинъ не уйдетъ съ земли Нашей».',
          at('slova1914', 'с. 14')) },
      { prompt: 'Чем ответила площадь? Разверните хоругвь.', need: { item: 'khorugv', state: 1 },
        reveal: yes('Царь выходит на балкон. Вся площадь опускается на колени и поёт гимн. Для этих тысяч, пишет Палеолог, он в ту минуту — помазанник Божий и вождь.',
          at('slova1914', 'с. 15'), at('paleo1925', 'т. 1, с. 52')) },
    ],
    finale: yes('Возвращаясь, Палеолог вспомнил 9 (22) января 1905 года: тогда рабочие Петербурга так же, с иконами, шли к этому дворцу к «отцу, царю» — и были расстреляны.',
      at('paleo1925', 'т. 1, с. 52')),
  },
  eggs: [
    { id: 'petrograd', item: 'manifest', title: 'Последний «Санкт-Петербург»',
      reveal: yes('Манифест дан «въ Санктъ-Петербургѣ». Через месяц, вечером 18 (31) августа, указ назовёт столицу Петроградом — славянский протест против всего немецкого.',
        at('slova1914', 'с. 10'), at('paleo1925', 'т. 1, с. 108'), at('paleo1921', 'т. 1, с. 106')) },
    { id: 'serb', item: 'chasy', title: 'Двое иностранцев',
      reveal: once('Палеолог пишет, что он, посол союзницы, был единственным иностранцем в зале. Отчёт называет ещё одного — сербского посланника Сполайковича с чинами миссии.',
        'Палеолог (англ., т. 1, с. 50; фр., с. 45; Бьюкенен со слов — т. 1, с. 211) против отчёта «Высочайший выход» (с. 11, сверено по снимку листа 16).',
        at('paleo1925', 'т. 1, с. 50'), at('buchanan1923', 'т. 1, с. 211'), at('slova1914', 'с. 11')) },
    { id: 'propusk', item: 'gazeta', title: 'Пропуск телеграфа',
      reveal: yes('В Барнаул манифест пришёл по проводу, и два слова пропали. Газета честно поставила звёздочку и восстановила их в сноске.',
        at('altai1914', '№ 29, с. [3]')) },
  ],
  horizon: {
    then: yes('Дворцовая площадь, 20 июля 1914 года: «стотысячный народъ» ждёт, когда царь выйдет на балкон.',
      at('slova1914', 'с. 15')),
    today: {
      ...yes('Сегодня школа изучает эти дни в рамке Историко-культурного стандарта — как путь к Великой российской революции 1917—1922 годов.',
        at('bogdanova', 'заглавие', 'S')),
      asof: '2017',
    },
    vector: {
      forecast: yes('Царь — офицерам: «Убѣжденъ, что съ такимъ же чувствомъ спокойствія мы доведемъ войну, какая бы она ни была, до конца».',
        at('slova1914', 'с. 14')),
      outcome: yes('2 (15) марта 1917 года он отречётся — «для скорейшего достижения победы». Мир с Германией 3 марта 1918 года в Брест-Литовске подпишет уже советское правительство.',
        at('otrechenie1927', 'с. 221'), at('brest1918', 'с. 13')),
    },
  },
  sametime: [
    { id: 'purtales', date: '1914-08-01', place: 'Петербург, Министерство иностранных дел',
      line: yes('Накануне, в семь вечера, германский посол Пурталес с опухшими глазами вручил Сазонову объявление войны.',
        at('paleo1921', 'т. 1, с. 43'), at('paleo1925', 'т. 1, с. 48')) },
    { id: 'paris', date: '1914-08-02', place: 'Париж',
      line: yes('В этот день Франция объявила всеобщую мобилизацию. Приказ пришёл к Палеологу по телеграфу в два часа ночи.',
        at('paleo1925', 'т. 1, с. 50')) },
    { id: 'london', date: '1914-08-05', place: 'Лондон — Петербург',
      line: yes('Три дня толпы у британского посольства требуют ответа. В пять утра 5 августа Бьюкенену приносят телеграмму: «Война — Германия — действуйте». Англия вступила в войну.',
        at('buchanan1923', 'т. 1, с. 212')) },
    { id: 'duma', date: '1914-08-02', place: 'Петербург',
      line: yes('Тем же днём, 20 июля, царь велел возобновить занятия Государственного совета и Думы 26 июля — «желая быть въ полномъ единеніи съ народомъ».',
        at('slova1914', 'с. 16')) },
    { id: 'barnaul', date: '1914-08-08', place: 'Барнаул',
      line: once('«Алтайский крестьянин» печатает манифест, полученный по телеграфу, во всю страницу.',
        'Номер 29; дата 26 июля — по описанию копии Internet Archive (на снятых листах её нет).',
        at('altai1914', '№ 29, с. [3]—4')) },
    { id: 'rename', date: '1914-08-31', place: 'Петроград',
      line: yes('Указ, подписанный вечером: отныне Санкт-Петербург — Петроград. Палеолог: исторически это ошибка — Пётр задумал город западным.',
        at('paleo1925', 'т. 1, с. 108'), at('paleo1921', 'т. 1, с. 106')) },
  ],
  sound: [
    { id: 'crowd', space: 'zal', gain: 0.3, note: yes('Зал после клятвы: почти десять минут неистового «ура», подхваченного толпой на набережной, и над шумом — «Vive la France!».', at('paleo1925', 'т. 1, с. 51'), at('slova1914', 'с. 14')) },
    { id: 'wind', space: 'balkon', gain: 0.14, note: ours('Ветер с площади на балконе.', 'Погоды дня прочитанные источники не описывают; звук синтезирован.') },
    { id: 'crowd', space: 'ploshchad', gain: 0.4, note: yes('Площадь: гимн «Боже, Царя храни» и громовое «ура».', at('slova1914', 'с. 15'), at('paleo1925', 'т. 1, с. 52')) },
  ],
  people: [
    /* the hall: the imperial family on the left of the altar (Paléologue), the ambassador opposite */
    { id: 'nicholas-ii', space: 'zal', dress: 'tunic-1914', pose: 'stand', at: NICK, turn: facing(NICK, [HC[0] + 0.7, HC[1] + 1.5]), depth: -HF - 0.17, palette: [0x6e6a52, 0x2c2a26, 0xb49a52], height: 1.7, wears: { ribbon: 0x86acca },
      note: yes('Николай II у аналоя клянётся не заключать мира. Он в походном снаряжении лейб-гвардии Преображенского полка и с голубой Андреевской лентой.',
        at('slova1914', 'с. 13—14'), at('paleo1925', 'т. 1, с. 51')) },
    { id: 'alexandra', space: 'zal', dress: 'dress-1917', pose: 'stand', at: ALIX, turn: facing(ALIX, HC), depth: -HF, palette: [0xe8e2d6, 0xd8d0c2, 0x9a8a7a], height: 1.73, wears: { hat: 'wide', hatColor: 0xeee8dc },
      note: once('Императрица Александра Фёдоровна рядом с царём: голова высоко, взгляд неподвижный, лицо, по словам Палеолога, порой как посмертная маска.',
        'Палеолог (англ., т. 1, с. 51; перевод редакции). Платье и шляпа — наши: их никто из прочитанных не описал; широкая шляпа — по моде тех лет (снимок Bain, 1909).',
        at('paleo1925', 'т. 1, с. 51'), at('slova1914', 'с. 13')) },
    { id: 'olga', space: 'zal', dress: 'dress-1917', pose: 'pray', at: OLGA, turn: facing(OLGA, HC), depth: -HF, palette: [0xf0ece4, 0xe2dccf, 0x8a9ab0], height: 1.65, wears: { hat: 'wide', hatColor: 0xf0e6d2 },
      note: once('Великая княжна Ольга Николаевна.', 'Отчёт: с их величествами прибыли и вошли в зал великие княжны Ольга, Татьяна, Мария и Анастасия Николаевны (с. 12—13). Где кто стоял и во что был одет, не сказано: наше.', at('slova1914', 'с. 12—13')) },
    { id: 'tatiana', space: 'zal', dress: 'dress-1917', pose: 'pray', at: TATIANA, turn: facing(TATIANA, HC), depth: -HF, palette: [0xece6da, 0xdcd4c6, 0xa08a9a], height: 1.7, wears: { hat: 'wide', hatColor: 0xe9dcc4 },
      note: once('Великая княжна Татьяна Николаевна.', 'Отчёт, с. 12—13. Место и платье наши.', at('slova1914', 'с. 12—13')) },
    { id: 'maria', space: 'zal', dress: 'dress-1917', pose: 'stand', at: MARIA, turn: facing(MARIA, HC), depth: -HF, palette: [0xf2eee6, 0xe4ded2, 0x7a9a8a], height: 1.7, wears: { hat: 'wide', hatColor: 0xf2ead8 },
      note: once('Великая княжна Мария Николаевна.', 'Отчёт, с. 12—13. Место и платье наши.', at('slova1914', 'с. 12—13')) },
    { id: 'anastasia', space: 'zal', dress: 'dress-1917', pose: 'stand', at: ANASTASIA, turn: facing(ANASTASIA, NICK), depth: -HF, palette: [0xeae4d8, 0xdad2c4, 0xb09a7a], height: 1.58, wears: { hat: 'wide', hatColor: 0xeee2cc },
      note: once('Великая княжна Анастасия Николаевна, младшая.', 'Отчёт, с. 12—13. Место и платье наши. Цесаревича Алексея отчёт среди прибывших не называет.', at('slova1914', 'с. 12—13')) },
    { id: 'fredericks', space: 'zal', dress: 'frockcoat-19c', pose: 'stand', at: FRED, turn: facing(FRED, HC), depth: -HF, palette: [0x1e2a24, 0x2a2c2a, 0xc9a24a], height: 1.8,
      note: once('Министр императорского двора граф Фредерикс в свите.', 'Отчёт: Фредерикс прибыл с их величествами на яхте и сопровождал их на катере (с. 12, 15); что он стоял в зале здесь, — наше. Мундира фигура не передаёт.', at('slova1914', 'с. 12, 15')) },
    { id: 'paleolog', space: 'zal', dress: 'frockcoat-19c', pose: 'stand', at: PALEO, turn: facing(PALEO, NICK), depth: -HF, palette: [0x1a1c24, 0x22242a, 0xd8c890], height: 1.7,
      note: once('Французский посол Морис Палеолог стоит напротив царя: тот попросил его так встать — «чтобы публично почтить верность французской союзницы».',
        'Палеолог (англ., т. 1, с. 51; перевод редакции). Мундира посла фигура не передаёт; лицо своё — записи в полосе «Портреты» пока нет.', at('paleo1925', 'т. 1, с. 51')) },
    { id: 'nikolai-nikolaevich', space: 'zal', dress: 'tunic-1914', pose: 'talk', at: NN, turn: facing(NN, PALEO), depth: -HF, palette: [0x6a664e, 0x2a2824, 0xb49a52], height: 1.85,
      note: once('Великий князь Николай Николаевич, Верховный главнокомандующий. Сейчас он бросится к Палеологу и обнимет его — зал закричит «Да здравствует Франция!».',
        'Палеолог (англ., т. 1, с. 51; перевод редакции); «Верховный Главнокомандующий войсками» — подпись к портрету в брошюре «Слова Государя» (л. 10 копии). Ростом он был выше, чем позволяет фигура; лицо своё.', at('paleo1925', 'т. 1, с. 51'), at('slova1914', 'л. 10 копии')) },
    { id: 'spalaykovich', space: 'zal', dress: 'frockcoat-19c', pose: 'stand', at: SPAL, turn: facing(SPAL, HC), depth: -HF, palette: [0x18181c, 0x202024, 0xe8e4da], height: 1.74,
      note: yes('Сербский посланник Сполайкович с чинами миссии. Лицо своё — записи в полосе «Портреты» нет.', at('slova1914', 'с. 11')) },
    { id: 'vasiliev', space: 'zal', dress: 'byzantine-clergy', pose: 'read', at: VAS, turn: facing(VAS, NICK), depth: -HF - 0.17, palette: [0xd8c890, 0xe8e0c8, 0xc9a24a], height: 1.74,
      note: once('Духовник их величеств о. Васильев: он прочитал манифест, теперь держит Евангелие перед царём.',
        'Чтение манифеста — отчёт (с. 13). Кто поднёс царю Евангелие, Палеолог не называет (англ., с. 51): что это духовник, — наше. Облачение — условность фигуры; лицо своё.', at('slova1914', 'с. 13'), at('paleo1925', 'т. 1, с. 51')),
      does: [{ act: 'hold', holds: 'book', with: 'nicholas-ii', goal: 'Царь положит на Евангелие руку и скажет клятву.',
        note: once('Держит раскрытое Евангелие перед царём.', 'Палеолог: царь «raised his right hand toward the gospel held out to him» (англ., т. 1, с. 51); отчёт: царь подошёл к аналою (с. 14). Кто держал Евангелие, не сказано: о. Васильев — наш; книга — общая для всех сцен.',
          at('paleo1925', 'т. 1, с. 51'), at('slova1914', 'с. 14')) }] },
    { id: 'wp14-pop-a', space: 'zal', dress: 'byzantine-clergy', pose: 'pray', at: [HC[0] + 2.0, HC[1] - 1.1], turn: -90, depth: -HF, palette: [0xc8b880, 0xe0d8c0, 0xb8923e], height: 1.7,
      note: once('Придворное духовенство служит молебен о даровании победы.', 'Отчёт: «придворнымъ духовенствомъ… было совершено торжественное молебствіе» (с. 13). Сколько их было, не сказано; облачения наши.', at('slova1914', 'с. 13')) },
    { id: 'wp14-pop-b', space: 'zal', dress: 'byzantine-clergy', pose: 'pray', at: [HC[0] + 2.0, HC[1] + 1.2], turn: -90, depth: -HF, palette: [0xd0c088, 0xe4dcc6, 0xb8923e], height: 1.78,
      note: once('Второй священник у аналоя.', 'Отчёт, с. 13; фигура наша.', at('slova1914', 'с. 13')) },
    { id: 'wp14-officer-a', space: 'zal', dress: 'tunic-1914', pose: 'stand', at: OFF_A, turn: facing(OFF_A, NICK), depth: -HF, palette: [0x6b6a52, 0x3a382e, 0x8a8562], height: 1.8,
      note: once('Офицер гвардии в походной форме слушает царя.', 'Палеолог: офицеры гарнизона — «in field dress» (англ., т. 1, с. 50); царь обратился к «представителямъ дорогихъ Мнѣ войскъ гвардіи и петербургскаго военнаго округа» (отчёт, с. 14). Фигура и место наши.', at('paleo1925', 'т. 1, с. 50'), at('slova1914', 'с. 14')) },
    { id: 'wp14-officer-b', space: 'zal', dress: 'tunic-1914', pose: 'pray', at: OFF_B, turn: facing(OFF_B, HC), depth: -HF, palette: [0x625f4a, 0x343228, 0xb49a52], height: 1.74,
      note: once('Офицер крестится.', 'Отчёт: при молитве о победе «всѣ присутствовавшіе опустились на колѣни» (с. 13—14). Фигура наша.', at('slova1914', 'с. 13—14')) },
    { id: 'wp14-officer-c', space: 'zal', dress: 'tunic-1914', pose: 'stand', at: OFF_C, turn: facing(OFF_C, NICK), depth: -HF, palette: [0x706c56, 0x3c3a30, 0x8a8562], height: 1.86,
      note: once('Молодой офицер у края круга.', 'Офицеры в походной форме (Палеолог, англ., с. 50). Фигура наша.', at('paleo1925', 'т. 1, с. 50')) },
    { id: 'wp14-dama-a', space: 'zal', dress: 'dress-1917', pose: 'stand', at: DAMA_A, turn: facing(DAMA_A, HC), depth: -HF, palette: [0xf4f0ea, 0xe8e2d6, 0xc0a0a8], height: 1.64, wears: { hat: 'wide', hatColor: 0xe2d4b8 },
      note: once('Придворная дама в светлом.', 'Отчёт: в зале собрались «придворныя и городскія дамы» (с. 11). Светлые длинные платья — по снимку Bain 1909 г. (Библиотека Конгресса, LC-B2-870-11); широкая шляпа — по тому же снимку.', at('slova1914', 'с. 11'), at('bain1909', 'LC-B2-870-11')) },
    { id: 'wp14-dama-b', space: 'zal', dress: 'dress-1917', pose: 'talk', at: DAMA_B, turn: facing(DAMA_B, DAMA_A), depth: -HF, palette: [0xe6e0d4, 0xd6cec0, 0x6a7a9a], height: 1.62, wears: { hat: 'wide', hatColor: 0x3a3a44 },
      note: once('Городская дама.', 'Отчёт, с. 11; облик по снимку Bain 1909 г. (LC-B2-870-11). Фигура наша.', at('slova1914', 'с. 11'), at('bain1909', 'LC-B2-870-11')) },
    { id: 'wp14-ceremony', space: 'zal', dress: 'frockcoat-19c', pose: 'walk', at: [HC[0] + 5.8, HC[1] + 5.2], path: [[HC[0] + 5.8, HC[1] + 5.2], [HC[0] + 12, HC[1] + 5.4]], depth: -HF, palette: [0x1c2030, 0x2a2e3a, 0xc9a24a], height: 1.76,
      note: once('Церемониймейстер обходит круг.', 'Отчёт: их величества вошли «въ предшествіи двухъ церемоніймейстеровъ — барона Штакельберга и Гирса» (с. 13). Кто из них это и куда он идёт, — наше.', at('slova1914', 'с. 13')) },
    /* the balcony */
    { id: 'wp14-lakey', space: 'balkon', dress: 'frockcoat-19c', pose: 'stand', at: [2.6, 1.6], turn: 180, depth: -HF, palette: [0x7a1c1c, 0x2a1e1a, 0xc9a24a], height: 1.82,
      note: ours('Дворцовый служитель у открытой двери балкона ждёт выхода.', 'Что их величества «изволили выйти на балконъ», — отчёт (с. 15); служитель, его ливрея и место — наши.', at('slova1914', 'с. 15')) },
    /* the square */
    { id: 'wp14-khorugv', space: 'ploshchad', dress: 'peasant-19c', pose: 'stand', at: KHORUGV, turn: KHORUGV_TURN, palette: [0x6a5a46, 0xd8ccb0, 0x6a5a46], height: 1.76,
      note: once('Хоругвеносец ждёт выхода царя.', 'Хоругви на площади — Палеолог (фр., с. 46); кто их нёс, не сказано: фигура наша.', at('paleo1921', 'т. 1, с. 46')),
      does: [{ act: 'hold', holds: 'banner', goal: 'Ждёт выхода царя на балкон, чтобы склонить хоругвь.',
        note: once('Держит древко хоругви обеими руками.', 'Площадь пришла «с флагами, хоругвями, иконами и портретами царя» (Палеолог, фр., т. 1, с. 46); когда царь вышел на балкон, «національные флаги склонились» (отчёт, с. 15). Кто держал эту хоругвь, не сказано: хоругвеносец наш.',
          at('paleo1921', 'т. 1, с. 46'), at('slova1914', 'с. 15')) }] },
    { id: 'wp14-baba', space: 'ploshchad', dress: 'dress-1917', pose: 'pray', at: [-4.4, 36.6], turn: -7, palette: [0x3a3440, 0xd8cfc0, 0xa03030], height: 1.6,
      note: once('Женщина в платке крестится.', 'Иконы в толпе — Палеолог (фр., с. 46). Фигура наша.', at('paleo1921', 'т. 1, с. 46')) },
    { id: 'wp14-student', space: 'ploshchad', dress: 'suit-1917', pose: 'talk', at: [-9.2, 40.6], turn: facing([-9.2, 40.6], [-12.6, 41.4]), palette: [0x1e2a3a, 0x2a3442, 0xe4e0d4], height: 1.78, wears: { hat: 'peakcap', hatColor: 0x24405a },
      note: once('Студент рассказывает соседу о манифесте.', 'Палеолог за день до того: подъём «в рабочих кварталах так же, как в богатых» (англ., т. 1, с. 46). Фигура и разговор наши.', at('paleo1925', 'т. 1, с. 46')) },
    { id: 'wp14-rabochiy', space: 'ploshchad', dress: 'worker-1917', pose: 'stand', at: [6.2, 39.2], turn: 9, palette: [0x2e3036, 0xd8d0c0, 0x2e3036], height: 1.72,
      note: once('Рабочий в картузе.', 'Палеолог: подъём всеобщий, «в рабочих кварталах» тоже (англ., т. 1, с. 46). Фигура наша.', at('paleo1925', 'т. 1, с. 46')) },
    { id: 'wp14-zapasnoy', space: 'ploshchad', dress: 'tunic-1914', pose: 'stand', at: [3.8, 41.6], turn: 5, palette: [0x767056, 0x5a5644, 0x9a8f66], height: 1.74, years: 32, wears: { hat: 'peakcap' },
      note: ours('Солдат, призванный по мобилизации.', 'Мобилизация объявлена 18 (31) июля (Палеолог, англ., т. 1, с. 46); был ли на площади этот солдат, не сказано.', at('paleo1925', 'т. 1, с. 46')) },
    { id: 'wp14-portret', space: 'ploshchad', dress: 'suit-1917', pose: 'stand', at: [10.4, 36.8], turn: 17, palette: [0x3a3830, 0x2c2a26, 0xe4e0d4], height: 1.7,
      note: once('Человек принёс портрет царя.', 'Портреты царя в толпе — Палеолог (фр., с. 46). Рама и поясной портрет — общие для всех сцен (handthings.ts): какой портрет и в какой раме был у него, не сказано.', at('paleo1921', 'т. 1, с. 46')),
      does: [{ act: 'hold', holds: 'portrait', goal: 'Поднять портрет, когда царь выйдет на балкон.',
        note: once('Держит портрет царя перед собой обеими руками.', 'Палеолог: толпа на площади — «с флагами, хоругвями, иконами и портретами царя» (фр., т. 1, с. 46). Кто держал портрет и как, не сказано.', at('paleo1921', 'т. 1, с. 46')) }] },
    { id: 'wp14-chitatel', space: 'ploshchad', dress: 'suit-1917', pose: 'read', at: [-12.6, 41.4], turn: facing([-12.6, 41.4], [-9.2, 40.6]), palette: [0x4a4236, 0x2a2622, 0xd8d0c0], height: 1.68, wears: { hat: 'bowler' },
      note: ours('Читатель с газетой.', 'Фигура наша: какие газеты читали на площади, не сказано.') },
    { id: 'wp14-gorodovoy', space: 'ploshchad', dress: 'greatcoat-1917', pose: 'walk', at: [-14, 35.6], path: [[-14, 35.6], [-30, 34]], palette: [0x1a1a1c, 0x2a2a2c, 0x8a8a8a], height: 1.82,
      note: ours('Городовой у края прохода.', 'Отчёт называет рапорт градоначальника и коменданта при встрече на набережной (с. 13); полиция на площади — наше допущение.', at('slova1914', 'с. 13')) },
    { id: 'wp14-kupchikha', space: 'ploshchad', dress: 'dress-1917', pose: 'stand', at: [1.6, 35.2], turn: 3, palette: [0x2a3a5a, 0xe8e2d4, 0x6a2a3a], height: 1.63,
      note: once('Горожанка смотрит на балкон.', 'Толпа ждёт выхода на балкон (отчёт, с. 15). Фигура наша.', at('slova1914', 'с. 15')) },
    { id: 'wp14-starik', space: 'ploshchad', dress: 'peasant-19c', pose: 'pray', at: [8.8, 44.2], turn: 12, palette: [0x8a7e66, 0x5a5048, 0x8a7e66], height: 1.68,
      note: once('Старик молится, глядя на дворец.', 'Иконы и хоругви в толпе (Палеолог, фр., с. 46). Фигура наша.', at('paleo1921', 'т. 1, с. 46')),
      does: [{ act: 'hold', holds: 'icon', for: 24, mind: 'Молится о победе, глядя на дворец.',
        note: once('Держит образ перед грудью.', 'Иконы в толпе на площади — Палеолог (фр., т. 1, с. 46). Какой образ и чей, не сказано: образ общий для всех сцен (handthings.ts).', at('paleo1921', 'т. 1, с. 46')) },
        { act: 'cross-self', for: 8, note: once('Крестится на дворец.', 'Иконы и хоругви в толпе (Палеолог, фр., т. 1, с. 46); когда он крестился, — наше.', at('paleo1921', 'т. 1, с. 46')) }] },
  ],
  view: 'river',
  water: [
    { id: 'neva', kind: 'river', bounds: [-500, 500, -900, -176], level: -1.6, flow: [270, 0.6], shores: ['s'],
      note: yes('Нева за окнами Николаевского зала: «ура» толпы на набережной долетает в зал.', at('paleo1925', 'т. 1, с. 50—51')) },
  ],
  roads: [
    { line: [[-400, -168], [400, -168]], width: 12, surface: 'paved', kerbs: true,
      note: ours('Дворцовая набережная.', 'Ширина и мостовая — допущение; народ на набережной встретил царя на коленях (отчёт, с. 13).', at('slova1914', 'с. 13')) },
  ],
  clutter,
  sources: [
    { id: 'slova1914', sourceType: 'archival_doc', host: 'facsimile', authorOrInstitution: 'Николай II; отчёт о Высочайшем выходе',
      title: 'Слова Государя Императора Николая Александровича о войне. СПб.: Тип. «Виктория», [1914]', year: 1914,
      url: 'https://archive.org/details/nikolajiiimpslovagosudarjaimperator25',
      note: 'Брошюра 1914 г. (год — по описанию копии): «Великий исторический день» (с. 7), Высочайший манифест 20 июля (с. 8—10), отчёт «Высочайший выход» с речью царя (с. 11—15), указ о возобновлении занятий Совета и Думы (с. 16). Страницы — по колонтитулам на снимках; с. 11, 13, 14, 15 сверены по снимкам листов 16, 18, 19, 20; с. 8—10, 12, 16 — по распознанному тексту листов 13—15, 17, 21, 23.12.2026. Орфография в выдержках — как в издании.' },
    { id: 'altai1914', sourceType: 'archival_doc', host: 'facsimile', authorOrInstitution: 'Газета «Алтайский крестьянин» (Барнаул)',
      title: 'Высочайший манифест // Алтайский крестьянин. Барнаул, 1914. № 29', year: 1914,
      url: 'https://archive.org/details/pmv011',
      note: 'Вырезка в два листа: начало манифеста (без колонтитула, по порядку — с. 3) и с. 4 с колонтитулом «4 „Алтайскій Крестьянинъ“ № 29». Оба листа сверены по снимкам 23.12.2026; сноска «Пропускъ телеграфа; „судьбу безучастно“» — на первом листе. Дата 26 июля — по описанию копии.' },
    { id: 'paleo1921', sourceType: 'memoir', host: 'facsimile', authorOrInstitution: 'М. Палеолог',
      title: 'La Russie des tsars pendant la grande guerre. T. 1: 20 juillet 1914 — 2 juin 1915. Paris: Plon, 1921', year: 1921,
      url: 'https://archive.org/details/larussiedestsarspendantlagrandeguerret63',
      note: 'Посол Франции, очевидец. Распознанный текст копии испорчен; с. 43, 45, 46, 106 — по записям исследовательской базы (data/research/v90/raw/C.json), сверенным по снимкам листов 60, 62, 63, 125. Зал на с. 45 назван «salle de Saint-Georges». Перевод редакции.' },
    { id: 'paleo1925', sourceType: 'memoir', host: 'facsimile', authorOrInstitution: 'M. Paléologue; transl. F. A. Holt',
      title: 'An Ambassador\'s Memoirs. Vol. 1. New York: George H. Doran, 1925', year: 1925,
      url: 'https://archive.org/details/ambassadorsmemoi01pal',
      note: 'Английский перевод тех же записок; с. 35, 46, 48, 50—52, 108 прочитаны по распознанному тексту 23.12.2026, страницы — по колонтитулам. Записи датированы по новому стилю. Перевод на русский — редакции.' },
    { id: 'buchanan1923', sourceType: 'memoir', host: 'facsimile', authorOrInstitution: 'Sir George Buchanan',
      title: 'My Mission to Russia and Other Diplomatic Memories. Vol. 1. Boston: Little, Brown, 1923', year: 1923,
      url: 'https://archive.org/details/mymissiontorussi01buch',
      note: 'Посол Великобритании; о молебне пишет со слов: приглашён был только французский посол (с. 211). С. 211—212 прочитаны по распознанному тексту 23.12.2026. Перевод редакции.' },
    { id: 'bain1909', sourceType: 'museum_catalog', host: 'library', authorOrInstitution: 'Bain News Service; Library of Congress, Prints and Photographs',
      title: 'Spectators at unveiling of monument to Peter the Great, St. Petersburg, 1909. LC-B2-870-11 [P&P]', year: 1909,
      url: 'https://www.loc.gov/item/2014684167/',
      note: 'Снимок без известных ограничений (no known restrictions); по нему — светлые платья и широкие шляпы дам петербургского двора за пять лет до сцены. Не копируется: только облик одежды.' },
    { id: 'otrechenie1927', sourceType: 'archival_doc', host: 'facsimile', authorOrInstitution: 'Ред. П. Е. Щёголев',
      title: 'Отречение Николая II: воспоминания очевидцев, документы. 2-е изд., доп. Л.: Красная газета, 1927', year: 1927,
      url: 'https://archive.org/details/otrechenienikolajaiivospominanijaochevi75',
      note: 'Манифест об отречении, с. 221 — по записи исследовательской базы (data/research/v90/raw/G.json), сверенной по снимку листа n226.' },
    { id: 'brest1918', sourceType: 'archival_doc', host: 'facsimile', authorOrInstitution: 'United States. Department of State',
      title: 'Texts of the Russian «Peace». Washington: Government Printing Office, 1918', year: 1918,
      url: 'https://archive.org/details/textsofrussianpe00unit',
      note: 'Текст Брестского договора 3 марта 1918 г.; с. 13 — по записи исследовательской базы (data/research/v90/raw/E.json), сверенной по снимку листа.' },
    { id: 'bogdanova', sourceType: 'academic_monograph', authorOrInstitution: 'A. Bogdanova',
      title: 'The Study of the Great Russian Revolution in the Light of Historical and Cultural Standard and the Newest Educational Literature on History in Secondary School',
      year: 2017, note: 'DOI 10.5281/zenodo.1116638; заглавие и аннотация прочитаны (OpenAlex) 16.12.2026 для сцены «Смольный»; здесь — только заглавие.' },
  ],
  weather: { cover: 0.35, snow: false,
    note: ours('Летний день — по дате.', 'Погоды 2 августа 1914 года в Петербурге прочитанные источники не записали.') },
  gaps: [
    'Зал. Задание проекта и Палеолог называют его Георгиевским («salle de Saint-Georges», фр. т. 1, с. 45; англ. — «St. George\'s gallery», с. 50), но Палеолог же пишет, что он тянется вдоль набережной Невы. Отчёт «Высочайший выход» 1914 года четырежды называет Николаевский зал (с. 11, 13). Сцена идёт за отчётом; дневника Николая II за 1914 год на archive.org мы не нашли (там издание 1890—1906 гг.).',
    'Порядок службы: по отчёту сначала прочитан манифест, затем отслужен молебен (с. 13); по Палеологу — сначала служба, потом манифест (англ., с. 51). Сцена показывает минуту после молебна — клятву.',
    'Час: Палеолог приехал во дворец «в три часа» (англ., с. 50); по отчёту собирались к четырём, их величества вошли в зал «въ началѣ пятаго часа» (с. 11, 13). Сцена — пятый час дня.',
    'Иностранцы: Палеолог пишет, что был единственным иностранцем (англ., с. 50; так и Бьюкенен со слов, с. 211); отчёт называет также сербского посланника Сполайковича с чинами миссии (с. 11). Показаны оба.',
    'Слова клятвы: по отчёту — «не заключу мира до тѣхъ поръ, пока послѣдній непріятельскій воинъ не уйдетъ съ земли Нашей» (с. 14); у Палеолога и Бьюкенена в переводе — «пока хоть один враг на земле отечества». На экране — русский текст отчёта.',
    'Палеолог: Кутузов молился перед Казанской иконой, уезжая к армии «в Смоленск» (фр., с. 45; англ., с. 50). Кутузов принял армию не в Смоленске; на экране — только «уезжая к армии».',
    'Мобилизационного объявления, газеты, флажка и офицерской шашки с изданием и страницей мы не нашли: объявление на щите — наша вещь (текст не воспроизводит подлинник), газета — барнаульская, на шесть дней позже; флажков и шашки в сцене нет, флаги — только в толпе.',
    'Портреты царя, иконы и хоругви в толпе названы Палеологом без описания; их рисунок наш. Фотографий площади 2 августа 1914 г. в собрании Bain на loc.gov мы не нашли; по снимку 1909 г. взят только облик дамской одежды.',
    'Дворец, зал, площадь, колонна и Главный штаб — схема без обмеров; балкон над главными воротами — допущение (отчёт: «на балконъ Зимняго дворца», с. 15). Цвет фасада в 1914 году не прочитан.',
    'Толпа одета так же, как ближайшие к ней живые фигуры, кто в чём стоял — наше допущение; коленопреклонённые на площади переданы сидящими фигурами, посаженными ниже. Фасон шляп императрицы, великих княжон и дам — наш, по моде тех лет.',
    'Лица Палеолога, великого князя Николая Николаевича, Сполайковича, о. Васильева и всех без имени свои, ни с кого не списаны: их записей в полосе «Портреты» пока нет. Облик царя, императрицы, великих княжон и Фредерикса — из записей likeness.ts. Великий князь был выше 1,85 м — предела фигуры.',
    'Воспоминаний Коковцова (т. II) о 20 июля 1914 года мы не нашли: в июле 1914 года он уже не был министром, и день в его книге не описан.',
    'Хоругвь держит хоругвеносец (R-20): древко упёрто крестовиной в мостовую, руки на древке. Склонить её, когда царь выйдет на балкон, фигура не умеет. Портрет царя у человека на площади и образ у старика — общие для всех сцен вещи (handthings.ts): какие портреты и иконы несли, источники не пишут. Национальных флагов в руках нет: у каркаса только красный флажок.',
  ],
};
