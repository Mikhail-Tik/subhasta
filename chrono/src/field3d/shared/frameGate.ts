/** Keep one frame in flight. A switch counts only after the GPU completes
 * a draw, including shadows and post-processing, on the shared canvas. */
export class FrameGate {
  private pending: WebGLSync | null = null;
  private calls = 0;
  private submitted = 0;
  constructor(private gl: WebGL2RenderingContext, private shown?: (calls: number) => void) {}

  ready(): boolean {
    if (this.pending) {
      const result = this.gl.clientWaitSync(this.pending, 0, 0);
      if (result === this.gl.TIMEOUT_EXPIRED) return false;
      this.dispose();
      if (result !== this.gl.WAIT_FAILED) this.shown?.(this.calls);
      // When a frame takes several refreshes, leave the next one for input
      // and compositing instead of immediately saturating the GPU again.
      if (performance.now() - this.submitted > 80) return false;
    }
    return true;
  }
  submit(calls: number): void {
    this.calls = calls;
    this.submitted = performance.now();
    this.pending = this.gl.fenceSync(this.gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    this.gl.flush();
  }
  dispose(): void {
    if (this.pending) this.gl.deleteSync(this.pending);
    this.pending = null;
  }
}

export function softwareRenderer(gl: WebGLRenderingContext | WebGL2RenderingContext): boolean {
  const info = gl.getExtension('WEBGL_debug_renderer_info');
  return !!info && /SwiftShader|llvmpipe|Software Rasterizer/i.test(gl.getParameter(info.UNMASKED_RENDERER_WEBGL) as string);
}
