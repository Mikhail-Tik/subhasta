"""The man as he stands at the sleigh, out of the bones of duel/sleigh/people.ts (rig.json, by bones.mjs) and MakeHuman's net: <work>/pose.npz.
    python3 stance.py <work> [frame]"""
import json
import sys
import numpy as np

work, frame = sys.argv[1], int(sys.argv[2]) if len(sys.argv) > 2 else 55
R = json.load(open(f'{work}/rig.json'))
names, J = [b[0] for b in R['bones']], np.array(R['J'])


def turn(q):
    x, y, z, w = q
    return np.array([[1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)], [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)], [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]])


P, W = np.load(f'{work}/P.npy'), np.fromfile(f'{work}/W.f32', 'f4').reshape(-1, 67)
f = R['frames'][frame]
o = np.array([f['X'][0][0], 0, f['X'][0][2]])
M = np.zeros((67, 4, 4))
for b in range(67):
    M[b, :3, :3], M[b, 3, 3] = turn(f['W'][b]), 1
    M[b, :3, 3] = np.array(f['X'][b]) - o - M[b, :3, :3] @ J[b]
X = np.einsum('vb,bij,vj->vi', W, M, np.c_[P, np.ones(len(P))])[:, :3]
np.savez(f'{work}/pose.npz', P=P, W=W, X=X, M=M, J=np.array(f['X']) - o, rest=J, names=names)
