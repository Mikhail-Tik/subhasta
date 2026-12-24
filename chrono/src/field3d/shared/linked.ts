import type * as THREE from 'three';

/* D-64: a scene's shader programs linked before its first frame, not in it. `compileAsync` makes the programs and, where the GPU has
   KHR_parallel_shader_compile, waits for their linking off the page's thread. Without that extension (a machine without a graphics
   card, some browsers) three.js first asks a program for its uniforms on the program's first draw, and that question waits for the
   driver to finish linking it — inside the first frame, which then stands for a second or more and makes the eye's first steps jump.
   Here each program is asked once, one to a task, before the first frame; a program already asked costs nothing. */
export async function linked(renderer: THREE.WebGLRenderer, alive: () => boolean = () => true): Promise<void> {
  for (const program of [...(renderer.info.programs ?? [])]) {
    if (!alive()) return;
    program.getUniforms();
    await new Promise((done) => setTimeout(done, 0));
  }
}
