#!/usr/bin/env python3
"""tools/torzhok-morning/grishka_head.py — G-8: Гришка's head from a child's base, not from a grown man's.

    python3 chrono/tools/torzhok-morning/grishka_head.py      # writes chrono/src/field3d/torzhok-morning/grishka-head.json

MakeHuman's own forms of age (CC0; the same base mesh and targets as tools/gen_heads.py reads, from the same place): a boy between
its «child» (ten years) and its «young» (twenty-five), nearer the child, with a few of its forms of the face over that. The head comes
out in the one lay of all heads of field3d/room (the cut of gen_heads.py, made the same way), in metres from the eyes' middle, facing -z,
and is then brought to the size of the grown head it will sit on: living/person.ts lays a face on a skull of that size, and the boy as a
whole is drawn smaller afterwards (grishka.ts). The face is invented: no one's likeness."""
import base64, json, math, os, struct, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..', '..', '..', 'tools'))
import gen_heads as G

OUT = os.path.join(HERE, '..', '..', 'src', 'field3d', 'torzhok-morning', 'grishka-head.json')
CHILD = 0.8   # of the way from «young» to «child»: about twelve or thirteen
# the face over the age (MakeHuman's own names). Each is a reconstruction of a boy one likes to look at; none is a measure of anyone.
FACE = {
    'head/head-round': 0.1, 'head/head-oval': 0.3, 'cheek/l-cheek-volume-incr': 0.08, 'cheek/r-cheek-volume-incr': 0.08, 'mouth/mouth-angles-up': 0.5,
    'eyes/l-eye-scale-incr': 0.15, 'eyes/r-eye-scale-incr': 0.15, 'eyes/l-eye-height2-incr': 0.3, 'eyes/r-eye-height2-incr': 0.3,
    'nose/nose-scale-vert-decr': 0.3, 'nose/nose-scale-horiz-decr': 0.35, 'nose/nose-point-up': 0.4, 'nose/nose-volume-decr': 0.3,
    'mouth/mouth-upperlip-volume-incr': 0.2, 'mouth/mouth-lowerlip-volume-incr': 0.1, 'mouth/mouth-scale-horiz-incr': 0.15,
    'chin/chin-width-decr': 0.3, 'chin/chin-prominent-decr': 0.2, 'neck/neck-scale-horiz-decr': 0.4,
}

def weights(child):
    w = {}
    for age, k in (('child', child), ('young', 1 - child)):
        w['macrodetails/caucasian-male-%s' % age] = k
        w['macrodetails/universal-male-%s-averagemuscle-averageweight' % age] = k
    return w

def bake(V, src, ws):
    P = [v[:] for v in V]
    for name, w in ws.items():
        if not w: continue
        for i, (dx, dy, dz) in G.target(src['targets'], name).items(): P[i][0] += w * dx; P[i][1] += w * dy; P[i][2] += w * dz
    return P

def eyes(P, eyes_of):
    eye = {s: [sum(P[i][k] for i in eyes_of[s]) / len(eyes_of[s]) for k in range(3)] for s in 'lr'}
    er = sum(math.dist(P[i], eye['l']) for i in eyes_of['l']) / len(eyes_of['l'])
    return eye, er, [(eye['l'][k] + eye['r'][k]) / 2 for k in range(3)]

def main():
    spec = json.load(open(G.SPEC)); src = spec['source']
    V, faces_ = G.load_base(src['base']); body = faces_['body']
    eyes_of = {s: sorted(set(i for f in faces_['helper-%s-eye' % s] for i in f)) for s in 'lr'}
    # the cut, exactly as gen_heads.py makes it (on its first person), so that the points are the same 4164 in the same order
    first = next(iter(spec['people'].values())); P0 = bake(V, src, {**G.macro(first['age'], first['weight']), **first['targets']})
    _, _, mid0 = eyes(P0, eyes_of); cut = mid0[1] - 1.22
    keep = [f for f in body if all(P0[i][1] > cut for i in f)]; used = sorted(set(i for f in keep for i in f)); m = {i: k for k, i in enumerate(used)}
    tris = []
    for f in keep: a, b, c, d = [m[i] for i in f]; tris += [a, b, c, a, c, d]
    missing = []
    ws = weights(CHILD)
    for name, w in FACE.items():
        try: G.target(src['targets'], name); ws[name] = w
        except Exception as e: missing.append(name)
    P = bake(V, src, ws); eye, er, mid = eyes(P, eyes_of)
    Q = [[-(P[i][0] - mid[0]) * 0.1, (P[i][1] - mid[1]) * 0.1, -(P[i][2] - mid[2]) * 0.1] for i in used]
    Q = G.taubin(Q, tris, 2)
    # the size of the grown head: by the skull's breadth and its height over the eyes, against the middle head of gen_heads.py
    A = bake(V, src, G.macro(45, 0.3)); _, _, midA = eyes(A, eyes_of); QA = [[-(A[i][0] - midA[0]) * 0.1, (A[i][1] - midA[1]) * 0.1, -(A[i][2] - midA[2]) * 0.1] for i in used]
    size = lambda X: (max(q[0] for q in X) - min(q[0] for q in X), max(q[1] for q in X))
    (bw, bh), (aw, ah) = size(Q), size(QA); k = 0.5 * (aw / bw + ah / bh)
    Q = [[x * k for x in q] for q in Q]
    enc = lambda xs: base64.b64encode(struct.pack('<%dh' % len(xs), *[int(round(x * 20000)) for x in xs])).decode()
    out = {'about': 'Сгенерировано chrono/tools/torzhok-morning/grishka_head.py из форм возраста MakeHuman (CC0); руками не править.',
           'basis': 'Вымышленное лицо мальчика 12–13 лет: формы возраста MakeHuman (child %.2f, young %.2f) и его же формы лица; реконструкция.' % (CHILD, 1 - CHILD),
           'evidence': 'reconstruction', 'source': src, 'weights': ws, 'missing': missing, 'grown': round(k, 4),
           'scale': "pos: int16, metres × 20000, from the eyes' middle, facing -z", 'points': len(used), 'pos': enc([x for q in Q for x in q]),
           'eyes': [[round(-(eye[s][0] - mid[0]) * 0.1 * k, 5), round((eye[s][1] - mid[1]) * 0.1 * k, 5), round(-(eye[s][2] - mid[2]) * 0.1 * k, 5)] for s in 'lr'], 'eyeR': round(er * 0.1 * k, 5)}
    json.dump(out, open(OUT, 'w'), ensure_ascii=False, separators=(',', ':'))
    print('grishka head:', len(used), 'points · grown by', round(k, 3), '· breadth', round(bw * k, 4), '· eyes', out['eyes'], out['eyeR'], '· missing forms:', missing or 'none')

if __name__ == '__main__': main()
