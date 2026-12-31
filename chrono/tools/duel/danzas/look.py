import sys, numpy as np
from bvh import Bvh
for path in sys.argv[1:]:
    b = Bvh(path); W, P = b.fk()
    print(path.split('/')[-1], 'frames', b.n, 'sec', round(b.n * b.dt, 1), 'joints', len(b.names))
    step = int(round(0.5 / b.dt))
    for f in range(0, b.n, step):
        fwd = W[f, 0] @ np.array([0, 0, 1.0])
        g = min(b.n - 1, f + 12)
        v = np.linalg.norm((P[g, 0] - P[f, 0])[[0, 2]]) / ((g - f) * b.dt + 1e-9)
        print(f'  t={f*b.dt:5.1f} x={P[f,0,0]:6.2f} z={P[f,0,2]:6.2f} hip={P[f,0,1]:.2f} head={np.degrees(np.arctan2(fwd[0],fwd[2])):6.0f} v={v:.2f}')
