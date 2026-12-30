"""Builds the shaders of `#proverka` (src/proverka/probes.ts) in a GLES 3 context without a browser (EGL, Mesa llvmpipe):
     python3 tools/proverka/shaders.py
   It tells a slip in our own text from a browser's fault; what a real card draws only the page itself can tell."""
import ctypes as C, re, sys, os
src = open(os.path.join(os.path.dirname(__file__), '../../src/proverka/probes.ts'), encoding='utf8').read()
shaders = dict(re.findall(r"(\w+): /\* glsl \*/ `([^`]*)`", src))
programs = re.findall(r"(\w+): \['(\w+)', '(\w+)'\]", src)
head = '#version 300 es\nprecision highp float;\nprecision highp int;\nprecision highp sampler3D;\n'
egl, gl = C.CDLL('libEGL.so.1'), C.CDLL('libGLESv2.so.2')
egl.eglGetPlatformDisplay.restype = egl.eglCreateContext.restype = C.c_void_p
d = C.c_void_p(egl.eglGetPlatformDisplay(0x31DD, None, None))          # EGL_PLATFORM_SURFACELESS_MESA
assert egl.eglInitialize(d, None, None), 'no EGL'
egl.eglBindAPI(0x30A0)
cfg, n = C.c_void_p(), C.c_int()
egl.eglChooseConfig(d, (C.c_int * 3)(0x3040, 0x40, 0x3038), C.byref(cfg), 1, C.byref(n))
ctx = C.c_void_p(egl.eglCreateContext(d, cfg, None, (C.c_int * 3)(0x3098, 3, 0x3038)))
assert egl.eglMakeCurrent(d, None, None, ctx), 'no context'
bad = 0
for name, v, f in programs:
    p = gl.glCreateProgram(); log = C.create_string_buffer(2000)
    for kind, key in ((0x8B31, v), (0x8B30, f)):
        s = gl.glCreateShader(kind); t = C.c_char_p((head + shaders[key]).encode())
        gl.glShaderSource(s, 1, C.byref(t), None); gl.glCompileShader(s); gl.glAttachShader(p, s)
        gl.glGetShaderInfoLog(s, 2000, None, log)
        if log.value.strip(): print(key, log.value.decode())
    ok = C.c_int(); gl.glLinkProgram(p); gl.glGetProgramiv(p, 0x8B82, C.byref(ok)); gl.glGetProgramInfoLog(p, 2000, None, log)
    print('ok ' if ok.value else 'BAD', name, log.value.decode().strip()); bad += not ok.value
sys.exit(bad)
