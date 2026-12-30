/* The drawing tricks our scenes lean on, each tried alone on a picture of a few points and read back (`#proverka`). Raw WebGL 2, no
   library between: a trick that fails here fails by the browser or the card, not by a scene. The shaders are checked without a browser
   by tools/proverka/shaders.py. */
type GL = WebGL2RenderingContext;
export interface Probe { name: string; run(gl: GL): string | null | Promise<string | null> }

const HEAD = '#version 300 es\nprecision highp float;\nprecision highp int;\nprecision highp sampler3D;\n';
export const SHADERS = {
  /* the laboratory's shapes: places in two bytes, slopes in one, a fourth byte that names the material */
  formsV: /* glsl */ `in vec3 position; in vec3 normal; in float grain; uniform vec3 lo, span; centroid out vec3 n; out float g; invariant gl_Position;
    void main() { n = normal; g = grain; gl_Position = vec4(lo + position * span, 1.); }`,
  formsF: /* glsl */ `centroid in vec3 n; in float g; out vec4 o; void main() { o = vec4(n * .5 + .5, g / 10.); }`,
  /* the same surface drawn twice, first for its depth, then for its colour */
  hillV: /* glsl */ `in vec2 at; uniform mat4 see; out vec3 p; invariant gl_Position;
    void main() { p = vec3(at.x, sin(at.x * 3.1) * .3 + cos(at.y * 2.3) * .3, at.y); vec4 q = vec4(p.x, p.z, p.y - 4., 1.); p = q.xyz; gl_Position = see * q; }`,
  hillDepthF: /* glsl */ `out vec4 o; void main() { o = vec4(0.); }`,
  hillF: /* glsl */ `in vec3 p; out vec4 o; void main() { vec3 n = normalize(cross(dFdx(p), dFdy(p))); o = vec4(1., .25 + .5 * abs(n.z), 0., 1.); }`,
  /* a plain rectangle: x from..to, its depth and its colour */
  boxV: /* glsl */ `in vec2 at; uniform vec4 where; out vec2 uv; void main() { uv = at; gl_Position = vec4(mix(where.x, where.y, at.x), at.y * 2. - 1., where.z, 1.); }`,
  boxF: /* glsl */ `uniform vec4 colour; out vec4 o; void main() { o = colour; }`,
  seenF: /* glsl */ `uniform sampler2D map, depth; in vec2 uv; out vec4 o; void main() { o = vec4(texture(map, uv).rgb * .25, texture(depth, uv).r); }`,
  farF: /* glsl */ `uniform sampler2D map; in vec2 uv; out vec4 o; void main() { o = vec4(textureLod(map, uv, 5.).rgb, 1.); }`,
  /* the light of the air: a lattice of half-floats handed to a function */
  airF: /* glsl */ `uniform highp sampler3D air; in vec2 uv; out vec4 o;
    vec4 side(highp sampler3D t, float k) { return texture(t, vec3(uv, (k + .5) / 6.)); }
    void main() { vec4 a = side(air, floor(uv.x * 6.)); o = vec4(a.r / 8., a.g / 4., a.b, a.a); }`,
};
export const PROGRAMS: Record<string, [keyof typeof SHADERS, keyof typeof SHADERS]> = {
  forms: ['formsV', 'formsF'], hillDepth: ['hillV', 'hillDepthF'], hill: ['hillV', 'hillF'], box: ['boxV', 'boxF'], seen: ['boxV', 'seenF'], far: ['boxV', 'farF'], air: ['boxV', 'airF'],
};

function program(gl: GL, name: keyof typeof PROGRAMS): WebGLProgram {
  const [v, f] = PROGRAMS[name]!, p = gl.createProgram()!;
  for (const [type, text] of [[gl.VERTEX_SHADER, SHADERS[v]], [gl.FRAGMENT_SHADER, SHADERS[f]]] as const) {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, HEAD + text); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error('программа не собралась: ' + (gl.getShaderInfoLog(s) ?? '').slice(0, 120));
    gl.attachShader(p, s);
  }
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('программа не связалась: ' + (gl.getProgramInfoLog(p) ?? '').slice(0, 120));
  gl.useProgram(p);
  return p;
}
const buffer = (gl: GL, kind: number, data: AllowSharedBufferSource): void => { gl.bindBuffer(kind, gl.createBuffer()); gl.bufferData(kind, data, gl.STATIC_DRAW); };
function attribute(gl: GL, p: WebGLProgram, name: string, size: number, type: number, norm: boolean, stride: number, offset: number): void {
  const i = gl.getAttribLocation(p, name);
  if (i < 0) throw new Error('нет входа ' + name);
  gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, size, type, norm, stride, offset);
}
/** a rectangle over the picture from x0 to x1 (−1..1) */
function box(gl: GL, p: WebGLProgram, x0: number, x1: number, z: number): void {
  gl.bindVertexArray(gl.createVertexArray());
  buffer(gl, gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]));
  attribute(gl, p, 'at', 2, gl.FLOAT, false, 0, 0);
  gl.uniform4f(gl.getUniformLocation(p, 'where'), x0, x1, z, 0);
  gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
}
function texture(gl: GL, unit: number, inside: number, w: number, h: number, levels = 1): WebGLTexture {
  const t = gl.createTexture()!;
  gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, levels, inside, w, h);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, levels > 1 ? gl.LINEAR_MIPMAP_LINEAR : gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, levels > 1 ? gl.LINEAR : gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return t;
}
/** a picture of plain bytes to read back, with depth if asked */
function sheet(gl: GL, size: number, depth = false): void {
  gl.bindFramebuffer(gl.FRAMEBUFFER, gl.createFramebuffer());
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture(gl, 7, gl.RGBA8, size, size), 0);
  if (depth) {
    const r = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, r); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, size, size);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, r);
  }
  whole(gl); gl.viewport(0, 0, size, size); gl.clearColor(0, 0, 1, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
}
function whole(gl: GL): void { const s = gl.checkFramebufferStatus(gl.FRAMEBUFFER); if (s !== gl.FRAMEBUFFER_COMPLETE) throw new Error('холст не собрался: 0x' + s.toString(16)); }
const read = (gl: GL, x: number, y: number, w = 1, h = 1): Uint8Array => { const b = new Uint8Array(w * h * 4); gl.readPixels(x, y, w, h, gl.RGBA, gl.UNSIGNED_BYTE, b); return b; };
/** what was read against what was to come, in 0..1 */
const differs = (got: Uint8Array, want: number[], within = .03): string | null =>
  want.some((v, i) => Math.abs(got[i]! / 255 - v) > within) ? `вышло ${[...got.slice(0, 4)].map((v) => (v / 255).toFixed(2)).join(' ')}, ждали ${want.map((v) => v.toFixed(2)).join(' ')}` : null;
/** 0, 1, 2, 4, 8 and halves as half-floats */
export const half = (v: number): number => { if (!v) return 0; const e = Math.floor(Math.log2(v)); return ((e + 15) << 10) | Math.round((v / 2 ** e - 1) * 1024); };

export const PROBES: Probe[] = [
  { name: 'формы вещей', run(gl) {
    sheet(gl, 16);
    const p = program(gl, 'forms');
    gl.bindVertexArray(gl.createVertexArray());
    buffer(gl, gl.ARRAY_BUFFER, new Uint16Array([0, 0, 0, 0, 65535, 0, 0, 0, 0, 65535, 0, 0, 65535, 65535, 0, 0]));
    attribute(gl, p, 'position', 3, gl.UNSIGNED_SHORT, true, 8, 0);
    buffer(gl, gl.ARRAY_BUFFER, new Int8Array([0, 0, 127, 5, 0, 0, 127, 5, 0, 0, 127, 5, 0, 0, 127, 5]));
    attribute(gl, p, 'normal', 3, gl.BYTE, true, 4, 0); attribute(gl, p, 'grain', 1, gl.BYTE, false, 4, 3);
    buffer(gl, gl.ELEMENT_ARRAY_BUFFER, new Uint32Array([0, 1, 2, 2, 1, 3]));
    gl.uniform3f(gl.getUniformLocation(p, 'lo'), -1, -1, 0); gl.uniform3f(gl.getUniformLocation(p, 'span'), 2, 2, 0);
    gl.drawElements(gl.TRIANGLES, 6, gl.UNSIGNED_INT, 0);
    return differs(read(gl, 8, 8), [.5, .5, 1, .5]);
  } },
  { name: 'двойной проход глубины', run(gl) {
    const N = 40, S = 96, at: number[] = [], ix: number[] = [];
    for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) at.push(i / N * 8 - 4, j / N * 8 - 4);
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = j * (N + 1) + i; ix.push(a, a + 1, a + N + 1, a + N + 1, a + 1, a + N + 2); }
    sheet(gl, S, true);
    const n = .05, f = 30, see = new Float32Array([1.8, 0, 0, 0, 0, 1.8, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, 2 * f * n / (n - f), 0]);
    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL);
    try {
      for (const name of ['hillDepth', 'hill'] as const) {
        const p = program(gl, name), first = name === 'hillDepth';
        gl.bindVertexArray(gl.createVertexArray());
        buffer(gl, gl.ARRAY_BUFFER, new Float32Array(at)); attribute(gl, p, 'at', 2, gl.FLOAT, false, 0, 0);
        buffer(gl, gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(ix));
        gl.uniformMatrix4fv(gl.getUniformLocation(p, 'see'), false, see);
        gl.colorMask(!first, !first, !first, !first);
        if (first) { gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1, 2); } else gl.disable(gl.POLYGON_OFFSET_FILL);
        gl.drawElements(gl.TRIANGLES, ix.length, gl.UNSIGNED_INT, 0);
      }
    } finally { gl.disable(gl.DEPTH_TEST); gl.disable(gl.POLYGON_OFFSET_FILL); gl.colorMask(true, true, true, true); }
    const b = read(gl, 0, 0, S, S); let gone = 0;
    for (let i = 0; i < b.length; i += 4) if (b[i]! < 128) gone++;
    return gone ? `потеряно точек: ${Math.ceil(gone / (S * S) * 100)} %` : null;
  } },
  { name: 'сглаживание и глубина', run(gl) {
    const S = 16, most = gl.getParameter(gl.MAX_SAMPLES) as number, map = texture(gl, 0, gl.RGBA16F, S, S), depth = texture(gl, 1, gl.DEPTH_COMPONENT24, S, S);
    const many = gl.createFramebuffer(), one = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, one);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, map, 0); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, depth, 0); whole(gl);
    gl.bindFramebuffer(gl.FRAMEBUFFER, many);
    for (const [inside, spot] of [[gl.RGBA16F, gl.COLOR_ATTACHMENT0], [gl.DEPTH_COMPONENT24, gl.DEPTH_ATTACHMENT]] as const) {
      const r = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, r); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, Math.min(4, most), inside, S, S); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, spot, gl.RENDERBUFFER, r);
    }
    whole(gl); gl.viewport(0, 0, S, S); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL);
    /* the left half, handed over; then the right half over the same picture, handed over again: the left must still be there */
    const p = program(gl, 'box'), colour = gl.getUniformLocation(p, 'colour');
    for (const [x0, x1, z, c] of [[-1, 0, 0, [2, 1, .5]], [0, 1, .5, [.5, 1, 2]]] as [number, number, number, number[]][]) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, many);
      gl.uniform4f(colour, c[0]!, c[1]!, c[2]!, 1); box(gl, p, x0, x1, z);
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER, many); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, one);
      gl.blitFramebuffer(0, 0, S, S, 0, 0, S, S, gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT, gl.NEAREST);
    }
    gl.disable(gl.DEPTH_TEST);
    sheet(gl, S);
    const q = program(gl, 'seen');
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, map); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, depth);
    gl.uniform1i(gl.getUniformLocation(q, 'map'), 0); gl.uniform1i(gl.getUniformLocation(q, 'depth'), 1);
    box(gl, q, -1, 1, 0);
    return differs(read(gl, 4, 8), [.5, .25, .125, .5]) ?? differs(read(gl, 12, 8), [.125, .25, .5, .75]);
  } },
  { name: 'уменьшенные копии', run(gl) {
    const S = 32, map = texture(gl, 0, gl.RGBA16F, S, S, 6);
    gl.bindFramebuffer(gl.FRAMEBUFFER, gl.createFramebuffer()); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, map, 0); whole(gl);
    gl.viewport(0, 0, S, S); gl.clearColor(0, .5, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT);
    const p = program(gl, 'box'); gl.uniform4f(gl.getUniformLocation(p, 'colour'), 1, .5, 0, 1); box(gl, p, -1, 0, 0);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, map); gl.generateMipmap(gl.TEXTURE_2D);
    sheet(gl, 16);
    const q = program(gl, 'far'); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, map); gl.uniform1i(gl.getUniformLocation(q, 'map'), 0); box(gl, q, -1, 1, 0);
    return differs(read(gl, 8, 8), [.5, .5, 0, 1]);
  } },
  { name: 'свет воздуха', run(gl) {
    /* read from the middle of a longer store, as the laboratory's own is */
    const X = 5, Y = 3, before = 24, data = new Uint16Array(before + X * Y * 6 * 4).fill(half(1));
    for (let z = 0; z < 6; z++) for (let i = 0; i < X * Y; i++) data.set([half(z), half(4 - z * .5), half(z % 2), half(.5)], before + (z * X * Y + i) * 4);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_3D, gl.createTexture()); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.texStorage3D(gl.TEXTURE_3D, 1, gl.RGBA16F, X, Y, 6);
    gl.texSubImage3D(gl.TEXTURE_3D, 0, 0, 0, 0, X, Y, 6, gl.RGBA, gl.HALF_FLOAT, new Uint16Array(data.buffer, before * 2, X * Y * 6 * 4));
    for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_3D, k, gl.LINEAR);
    for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T, gl.TEXTURE_WRAP_R]) gl.texParameteri(gl.TEXTURE_3D, k, gl.CLAMP_TO_EDGE);
    sheet(gl, 60);
    const p = program(gl, 'air'); gl.uniform1i(gl.getUniformLocation(p, 'air'), 0); box(gl, p, -1, 1, 0);
    for (let z = 0; z < 6; z++) { const bad = differs(read(gl, z * 10 + 5, 30), [z / 8, (4 - z * .5) / 4, z % 2, .5]); if (bad) return bad; }
    return null;
  } },
  { name: 'ответ видеокарты', async run(gl) {
    const s = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0)!, from = performance.now(); gl.flush();
    while (performance.now() - from < 2000) {
      const r = gl.clientWaitSync(s, 0, 0);
      if (r === gl.ALREADY_SIGNALED || r === gl.CONDITION_SATISFIED) return null;
      if (r === gl.WAIT_FAILED) return 'отказ';
      await new Promise((d) => setTimeout(d, 8));
    }
    return 'не ответила за две секунды';
  } },
];
/** every trick in turn; a throw is a failure told in words */
export async function tryAll(gl: GL, told: (name: string) => void): Promise<{ name: string; bad: string | null }[]> {
  const out: { name: string; bad: string | null }[] = [];
  gl.getExtension('EXT_color_buffer_float'); gl.getExtension('EXT_color_buffer_half_float');
  for (const p of PROBES) {
    told(p.name);
    while (gl.getError() !== gl.NO_ERROR) { /* what was before is not this one's */ }
    let bad: string | null;
    try { bad = await p.run(gl); const e = gl.getError(); if (!bad && e !== gl.NO_ERROR) bad = 'ошибка 0x' + e.toString(16); } catch (e) { bad = (e as Error).message; }
    out.push({ name: p.name, bad });
  }
  return out;
}
