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


def tripod():
    """Right hand. Joint angles fitted to three contact patches on a 3/4 inch cylinder."""
    wrist = np.array([104.178, -74.552, -7.219])
    basis = np.array([[.84774, .36228, -.38741],
                      [.19486, -.89204, -.40779],
                      [.49332, -.27021, .82681]])
    turns = [
        [.8282, -.2193, -.1565], [.154, .2278, -.4064], [.107, .2793, -.4414],
        [-.056, -.0625, -.7705], [0, 0, -.3308], [0, 0, .0895],
        [.0553, .089, -.7009], [0, 0, -.6063], [0, 0, -.2088],
        [.1404, .0904, -.7884], [0, 0, -.9608], [0, 0, -.5663],
        [.2822, .0863, -1.1844], [0, 0, -.9205], [0, 0, -.5096]]
    points = bend(turns) @ basis.T + wrist
    # Broaden the proximal joints without moving the three points of contact.
    for centre, radius, amount in [
        ((18,-20,8),13,.17), ((43,-36,13),15,.095),
        ((6,5,23),10,.13), ((26,9,34),12,.16), ((51,4,34),14,.12),
        ((31,22,6),12,.09), ((60,16,19),14,.08)]:
        delta = points - centre
        points += delta * (amount * np.exp(-np.sum(delta*delta,axis=1)/radius**2))[:,None]
    # Tendon relief over the metacarpals. The wrist and pads stay fixed.
    x,y,z=points.T
    q=(x-56)*.58-(y-6)*.81
    v=(x-56)*.81+(y-6)*.58
    mask=np.clip(q/15,0,1)*np.clip((88-q)/16,0,1)
    for line,level in [(2,34),(18,18),(30,1)]:
        d=(v-line+.095*q)**2+(z-level+.24*q)**2
        points[:,2] += 1.75*mask*np.exp(-d/108.)
    r = np.linalg.norm(points[:, 1:], axis=1)
    # Compress pads. The sub-millimetre overlap disappears on subdivision.
    active = points[:, 0] < 58
    points[active, 1:] *= np.maximum(1, 9.48 / r[active])[:, None]
    # Beneath the cuff, blend the last section of the old wrist into the sleeve axis.
    t = np.clip((rest[:, 1] + 18) / 43, 0, 1)[:, None]
    axis = np.array([.78, -.61, -.105])
    delta = points - wrist
    d = (delta @ axis)[:, None]
    points -= (delta-d*axis)*t*.56
    return points, wrist, axis
