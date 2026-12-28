/* field3d/shared/textures.ts — what pictures a scene holds, to hand them to the GPU before its first frame (D-72). */
import * as THREE from 'three';

/** D-72: the pictures a scene's materials hold (their maps and the textures among a shader's uniforms), each once, those that have
 *  finished loading; render targets' own textures are left out (they are made when drawn into) */
export function texturesOf(root: THREE.Object3D): THREE.Texture[] {
  const out = new Set<THREE.Texture>();
  const take = (v: unknown): void => {
    if (!(v instanceof THREE.Texture) || out.has(v) || (v as { isRenderTargetTexture?: boolean }).isRenderTargetTexture) return;
    const img = v.image as { complete?: boolean; width?: number } | null | undefined;
    if (!img || img.complete === false || !img.width) return;
    out.add(v);
  };
  root.traverse((o) => {
    const ms = (o as THREE.Mesh).material;
    if (!ms) return;
    for (const m of Array.isArray(ms) ? ms : [ms]) {
      for (const k of Object.keys(m)) take((m as unknown as Record<string, unknown>)[k]);
      const u = (m as THREE.ShaderMaterial).uniforms;
      if (u) for (const k in u) { const v = u[k]!.value; if (Array.isArray(v)) v.forEach(take); else take(v); }
    }
  });
  return [...out];
}
