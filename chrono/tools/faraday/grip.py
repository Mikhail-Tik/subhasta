"""Pose the existing CC0 HM08 mesh. Coordinates in mm, from the wrist.
See ../../LICENSES.md (MakeHuman, Skins 02), src/gallium/hand.ts for the packed layout.
"""
from pathlib import Path
import json
import numpy as np

SRC = Path(__file__).resolve().parents[2] / 'src'
doc = json.loads((SRC / 'lomonosov/live.json').read_text())
part = next(p for p in doc['parts'] if p['item'] == 'handL')
data = (SRC / 'gallium/hand.dat').read_bytes()


def read(name, dtype, channels=4):
    n = part['indices'] if name == 'index' else part['vertices'] * channels
    offset = part[name] - part['position']
    return np.frombuffer(data, dtype=dtype, count=n, offset=offset).reshape(-1, channels)


rest = 1000 * (np.array(part['min']) + read('position', '<u2')[:, :3] * part['size'] / 65535)
weights = read('weights', 'u1') / 255.
links = read('joints', 'u1')
joint = 1000 * np.array(doc['rig']['joints']['L'])
uv = read('uv', '<u2', 2) / 65535
faces = read('index', '<u4', 3)


def rotation(x, y, z):
    a, b, c = np.cos((x, y, z))
    i, j, k = np.sin((x, y, z))
    return np.array([[b, 0, j], [0, 1, 0], [-j, 0, b]]) @ np.array([
        [c, -k, 0], [k*a, c*a, -i], [k*i, c*i, a]])


def bend(angles):
    bones = np.tile(np.eye(4), (17, 1, 1))
    for i, (o, turn) in enumerate(zip(joint, angles)):
        step = np.eye(4)
        step[:3, :3] = rotation(*turn)
        step[:3, 3] = o - step[:3, :3] @ o
        bones[i + 1] = bones[i if i % 3 else 0] @ step
    transform = np.einsum('ij,ijkl->ikl', weights, bones[links])
    return (np.einsum('ijk,ik->ij', transform[:, :3, :3], rest)
            + transform[:, :3, 3]) / weights.sum(axis=1)[:, None]


def grasp():
    turns = [
        [-.127, .325, -.194], [.458, -.048, .202], [.694, -.111, -.120],
        [.04, 0, -.72], [0, 0, -.975], [0, 0, -.52],
        [.03, 0, -.94], [0, 0, -1.13], [0, 0, -.53],
        [.06, 0, -.99], [0, 0, -1.08], [0, 0, -.57],
        [.06, 0, -1.03], [0, 0, -1.22], [0, 0, -.68]]
    centre = np.array([-33.5, -84, 26])
    along = np.array([.03, .40, -.91])
    along /= np.linalg.norm(along)
    up = np.cross(along, [0, 1, 0])
    up /= np.linalg.norm(up)
    basis = rotation(-.396, 0, 0) @ np.stack((along, np.cross(along, up), up))
    def pose(points):
        return (points - centre) @ basis.T
    return pose(bend(turns)), pose(np.zeros(3)), basis
