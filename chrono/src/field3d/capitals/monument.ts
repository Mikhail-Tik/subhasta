import { BufferGeometry, Float32BufferAttribute } from 'three';

function mesh(vertices: number[], triangles: number[]) {
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(vertices, 3));
  geometry.setIndex(triangles);
  geometry.computeVertexNormals();
  return geometry;
}

/** A shaped granite pedestal, with a rising lip towards the river. The
 * contours as well as the bronze are an interpretation (U), in metres. */
export function graniteWave() {
  const vertices: number[] = [], triangles: number[] = [];
  const profile = [
    [-5.82, .96, 1.7], [-5.32, 1.87, 2.43], [-3.88, 2.92, 2.81], [-2.15, 3.61, 3.03],
    [-.57, 3.81, 3.26], [.98, 3.92, 3.18], [2.12, 4.38, 3.02], [3.49, 5.02, 2.82],
    [4.46, 5.34, 2.72], [5.28, 5.27, 2.19], [5.8, 4.91, .23],
  ] as const;
  for (let i = 0; i < profile.length; i++) {
    const [x, h, d] = profile[i]!;
    const contour = [[.38,d*.69],[1.1,d*.95],[h*.66,d],[h*.94,d*.88],[h,d*.51],
      [h*.991,-d*.59],[h*.88,-d*.87],[h*.63,-d],[1.02,-d*.97],[.42,-d*.71]];
    const n = contour.length;
    contour.forEach(([y,z], j) => {
      const overhang = Math.max(0, (x - 3) * .39);
      vertices.push(x - (1 - y! / h) * overhang, y! + Math.cos(i * 13 + j * 2) * .035, z!);
      if (!i) return;
      const a = i * n + j, b = i * n + (j + 1) % n;
      triangles.push(a - n, a, b, a - n, b, b - n);
    });
  }
  // Seal the ends.
  for (let i = 1; i < 9; i++) {
    const end = (profile.length - 1) * 10;
    triangles.push(0, i, i + 1, end, end + i + 1, end + i);
  }
  // Share the contour normals across faces so the polished granite rolls
  // into the lip. The shader supplies the shallow fractures in the stone.
  return mesh(vertices, triangles);
}

type Ring = [number, number, number, number, number?];

/** Static sculpture. Sections are x/y/z centres and half widths in the
 * silhouette and in depth. The complete silhouette costs one batch. */
export function horseman() {
  const p: number[] = [], indices: number[] = [];
  const cast = (...rings: Ring[]) => {
    const n = 12;
    rings.forEach(([x, y, z, r, depth = r], i) => {
      const a = rings[i-1] ?? rings[i]!, b = rings[i+1] ?? rings[i]!;
      const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx,dy) || 1;
      const start = p.length / 3;
      for (let j = 0; j < n; j++) {
        const t = 2 * Math.PI * j / n, v = Math.cos(t) * r / l;
        p.push(x - v * dy, y + v * dx, z + Math.sin(t) * depth);
        if (!i) continue;
        const u = start + j, w = start + (j + 1) % n;
        indices.push(u - n, w, u, u - n, w - n, w);
      }
      if (i === 0 || i === rings.length - 1) for (let j = 1; j < n - 1; j++) {
        indices.push(start, start + j + (i ? 0 : 1), start + j + (i ? 1 : 0));
      }
    });
  };
  // Croup, barrel and chest, then the curved neck and lowered muzzle.
  cast([-2.18,6.12,0,.21],[-2,6.13,0,.62,.61],[-1.61,6.16,0,.86,.83],[-1.24,6.2,0,.91,.89],
    [-.87,6.29,0,.82,.8],[-.51,6.35,0,.78,.81],[-.09,6.47,0,.87,.89],[.41,6.68,0,.93,.91],
    [.87,6.92,0,.99,.84],[1.26,7.12,0,.93,.79],[1.62,7.24,0,.65,.64],[1.81,7.32,0,.28]);
  cast([.72,7.01,0,.86,.66],[1.05,7.62,0,.79,.64],[1.43,8.11,0,.64,.49],
    [1.94,8.48,0,.51,.38],[2.38,8.52,0,.35,.31],[2.56,8.39,0,.23]);
  cast([2.13,8.44,0,.21],[2.34,8.42,0,.45,.42],[2.63,8.26,0,.47,.42],
    [2.83,8.05,0,.31,.28],[3.12,7.84,0,.23,.23],[3.24,7.76,0,.27,.28],[3.39,7.65,0,.18]);
  for (let i = 0; i < 7; i++) {
    const x = 2.06 - .216 * i, y = 8.94 - i * i * .027;
    cast([x,y-.15,0,.18,.32],[x-.18,y+.03,0,.14,.27],[x-.53,y-.075,0,.022,.11]);
  }
  // Tail, bronze support and serpent trail on the granite.
  cast([-1.99,6.41,0,.24],[-2.64,6.07,0,.29],[-2.98,5.44,0,.27],[-3.2,4.61,0,.39],
    [-3.49,4.04,0,.34],[-3.51,3.52,0,.31],[-3.21,3.08,0,.18],[-2.65,3.11,0,.07]);
  cast([-4.23,2.64,.03,.09],[-3.31,3.36,0,.18],[-2.49,3.52,.67,.14],
    [-1.96,3.63,.68,.12],[-1.41,3.85,.43,.085],[-.72,3.87,.16,.09]);
  for (const s of [-1,1]) {
    cast([2.45,8.73,s*.19,.14,.08],[2.5,8.95,s*.24,.103,.071],[2.56,9.19,s*.29,.012]);
    // Extended forelegs and folded fetlocks, offset into distinct profiles.
    const z = s * .52, h = s * .38;
    cast([1.04,7.23,z,.4,.34],[1.44,6.78,z,.42,.33],[1.83,6.57+h*.5,z,.27,.23],
      [2.29,6.54+h,z,.18,.15],[2.64+h,6.6+h,z,.21,.17],[2.73+h,6.48+h,z,.14],
      [2.75+h,5.89+h,z,.104],[2.91+h,5.69+h,z,.134],[2.92+h,5.52+h,z,.171],[2.88+h,5.31+h,z,.184]);
    const u = s * .31;
    cast([-1.49,6.54,z,.41],[-1.41,6.13,z,.65,.49],[-1.14,5.68,z,.54,.38],
      [-1.1+u,5.38,z,.31,.26],[-1.39+u,5.04,z,.21],[-1.73+u,4.83,z,.193],
      [-1.77+u,4.66,z,.16],[-1.64+u,4.03,z,.126],[-1.48+u,3.87,z,.17],
      [-1.4+u,3.72,z,.202],[-1.36+u,3.55,z,.224]);
    // Reins and stone-facing drape under the seated rider.
    cast([3.08,7.91,z*.46,.035],[2.42,7.69,z*.92,.03],[1.81,7.81,z*1.1,.03],[.46,8.26,z*.97,.047]);
    cast([-.66,7.27,s*.67,.42,.21],[-.14,7.09,s*.86,.31,.23],[.37,6.81,s*.89,.236,.19],
      [.28,6.44,s*.93,.195,.157],[.02,5.91,s*.95,.109,.114],[.18,5.85,s,.139,.147],[.48,5.88,s,.084,.111]);
  }
  // Upright rider, wind-folded mantle, hand above the horse's brow.
  cast([-.63,6.96,0,.42,.54],[-.59,7.41,0,.61,.59],[-.54,7.96,0,.484,.424],[-.47,8.29,0,.41,.39],
    [-.48,8.79,0,.476,.478],[-.51,9.13,0,.543,.67],[-.54,9.39,0,.464,.643],[-.49,9.58,0,.211,.251]);
  cast([-.52,9.32,0,.219],[-.49,9.68,0,.209],[-.46,9.77,0,.34,.32],[-.43,10.07,0,.373,.346],
    [-.48,10.29,0,.33,.34],[-.49,10.42,0,.21,.25],[-.54,10.48,0,.065,.09]);
  cast([-.2,10,0,.091],[.014,9.925,0,.039]);
  for (let j = 0; j < 5; j++) {
    const z = (j - 2) * .29;
    cast([-.71,9.32,z,.28,.285],[-1.22,8.78,z,.37,.28],[-1.65,8.1,z,.342,.27],
      [-2.26,7.65,z,.328,.31],[-2.71-j*.04,7.49,z,.18,.244],[-3.06+j*.06,7.51+(j%2)*.18,z,.036,.157]);
    cast([-.63,10.39,z*.42,.154,.12],[-.81,10.18,z*.47,.131],[-.86,9.87,z*.54,.119],[-.82,9.61,z*.55,.067]);
  }
  cast([-.59,9.21,.46,.3],[-.43,8.69,.76,.228],[-.21,8.25,.8,.19],[.37,8.39,.71,.12],[.59,8.4,.54,.154]);
  cast([-.53,9.29,-.53,.29],[-.21,9.35,-.71,.285],[.34,9.35,-.83,.223],[.76,9.36,-.9,.19],
    [1.24,9.48,-.93,.159],[1.77,9.56,-.92,.099],[2.05,9.58,-.95,.106,.174],[2.37,9.5,-.98,.046,.112]);
  return mesh(p, indices);
}
