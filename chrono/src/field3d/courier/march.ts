// CMU Graphics Lab, 07_01, BVH by Bruce Hahne (NSF EIA-0196217).
// The data used in this project was obtained from mocap.cs.cmu.edu.
// The database was created with funding from NSF EIA-0196217.
// https://github.com/una-dinosauria/cmu-mocap/blob/09a07f54f3bbb58797325f009282d0b2048a2871/READMEFIRST.txt#L169-L183
// FK from fable/danzas e39b96b9, tools/duel/danzas/bvh.py. Frames 86–215
// at 120 Hz, sampled every fifth frame after subtracting linear travel
// and blending the seam over twelve frames. Millimetres / milliradians.
// Per leg: ankle travel and lift, knee travel, sole pitch. Then lateral
// and vertical pelvis motion, shoulder yaw and the free wrist's travel.
const walk = [
  [-46, 0, -91, -10, 308, 170, -33, 1195, -14, 19, 21, 122],
  [14, 0, -30, -18, 239, 153, -83, 949, -18, 24, 23, 59],
  [70, 0, 0, 0, 161, 119, -123, 640, -20, 21, 9, -8],
  [125, 0, 25, 2, 69, 73, -153, 372, -20, 13, -10, -71],
  [180, 0, 66, 17, -32, 30, -167, 71, -19, 7, -14, -124],
  [235, 0, 132, 26, -143, 3, -172, -241, -18, 0, -26, -170],
  [289, 0, 169, 54, -236, 9, -188, -370, -17, -5, -37, -202],
  [340, 11, 192, 124, -278, 15, -207, -370, -15, -13, -46, -221],
  [389, 26, 212, 237, -251, 0, -200, -370, -9, -20, -68, -225],
  [430, 49, 225, 425, -223, 0, -208, -154, -4, -22, -85, -218],
  [456, 74, 203, 787, -178, 0, -210, -26, 2, -21, -107, -197],
  [444, 118, 121, 1132, -121, 0, -186, -7, 9, -13, -96, -174],
  [400, 153, 51, 1200, -65, 0, -145, 0, 14, -2, -67, -144],
  [337, 165, -11, 1075, -8, 0, -100, 9, 17, 8, -30, -109],
  [262, 148, -65, 874, 47, 0, -58, 29, 20, 15, 12, -67],
  [173, 114, -114, 673, 103, 0, -19, 37, 20, 13, 35, -21],
  [72, 71, -148, 390, 158, 1, 18, 65, 19, 11, 46, 35],
  [-51, 32, -167, 72, 212, 6, 67, 104, 19, 10, 46, 91],
  [-174, 9, -169, -221, 265, 8, 111, 143, 16, 5, 47, 142],
  [-280, 17, -176, -370, 315, 14, 159, 217, 13, -1, 43, 188],
  [-320, 25, -192, -370, 364, 27, 208, 320, 10, -6, 43, 218],
  [-289, 5, -194, -370, 407, 42, 225, 468, 7, -14, 47, 238],
  [-263, 1, -208, -123, 439, 62, 235, 685, 4, -15, 50, 244],
  [-220, 1, -212, -16, 443, 82, 171, 1008, 1, -14, 65, 232],
  [-164, 0, -186, 1, 421, 124, 94, 1200, -6, -6, 64, 208],
  [-106, 0, -144, -1, 374, 161, 27, 1200, -11, 6, 34, 170],
];

// Bake the pose once per visible soldier. A faster cadence shortens
// the measured stride in proportion so the boots keep the road speed.
export function walkSample(rows: { [index: number]: number }, at: number, id: number, seconds: number) {
  const seed = (id * 173 + 71) % 97;
  const period = 1.23 + .00138 * seed;
  const frame = (seconds / period + id * .621 + seed * .031);
  const f = (frame - Math.floor(frame)) * walk.length;
  const j = Math.floor(f), a = walk[j], b = walk[(j + 1) % walk.length];
  for (let k = 0; k < 12; k++) {
    const v = a[k] + (f - j) * (b[k] - a[k]);
    rows[at + k] = .001 * v * (k < 8 && !(k % 2) ? period * .83 / 1.49 : .73);
  }
}
