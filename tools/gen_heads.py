#!/usr/bin/env python3
"""tools/gen_heads.py — the detailed heads of the key people for the near view (board P-11).

The base mesh and the targets of MakeHuman (CC0 1.0) are read from its repository (cached in /tmp/mh-cache), the targets are
weighted for each person as data/research/heads/spec.json says (age, weight, and the face's own), the head is cut off at the
neck and written as chrono/src/field3d/room/heads.generated.json: one topology for all, each person's points in our head's
frame (metres from the eyes' middle, facing -z), a tint for the skin at each point (the creases darker, the lips and the
cheeks warmer, the bags under the eyes), the eyes' centres and radius and the line of the brows. Do not edit the output by hand.
"""
import base64, json, math, os, struct, sys, urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
SPEC = os.path.join(HERE, '..', 'data', 'research', 'heads', 'spec.json')
OUT = os.path.join(HERE, '..', 'chrono', 'src', 'field3d', 'room', 'heads.generated.json')
CACHE = '/tmp/mh-cache'

def fetch(url, name):
    os.makedirs(CACHE, exist_ok=True)
    p = os.path.join(CACHE, name.replace('/', '_'))
    if not os.path.exists(p):
        with urllib.request.urlopen(url, timeout=60) as r, open(p, 'wb') as f: f.write(r.read())
    return p

def load_base(url):
    V, faces, G = [], {}, None
    for line in open(fetch(url, 'base.obj')):
        if line.startswith('v '): V.append([float(x) for x in line.split()[1:4]])
        elif line.startswith('g '): G = line.split()[1]
        elif line.startswith('f '): faces.setdefault(G, []).append([int(t.split('/')[0]) - 1 for t in line.split()[1:]])
    return V, faces

def load_uv(url):
    """P-16: the base mesh's own unwrapping (MakeHuman's skins are painted on it): its points of the sheet, and each face of the body by
    the points of the sheet at its corners, in the order of `load_base`'s body faces"""
    VT, body, G = [], [], None
    for line in open(fetch(url, 'base.obj')):
        if line.startswith('vt '): VT.append([float(x) for x in line.split()[1:3]])
        elif line.startswith('g '): G = line.split()[1]
        elif line.startswith('f ') and G == 'body': body.append([int(t.split('/')[1]) - 1 for t in line.split()[1:]])
    return VT, body

# P-16: the head's part of the skins' sheet (u from, u to, v from, v to): the head's own island, cut out of the 2048 maps by tools/gen_skin.py
ISLAND = (0.64, 1.0, 0.0, 0.82)

def target(root, name):
    out = {}
    for line in open(fetch(root + name + '.target', name + '.target')):
        if line.startswith('#') or not line.strip(): continue
        a = line.split(); out[int(a[0])] = (float(a[1]), float(a[2]), float(a[3]))
    return out

def macro(age, weight, sex='male'):
    """MakeHuman's own mixing of a male's (or a female's) age (25 young … 90 old) and weight (0 average … 1 the most)"""
    a = min(1.0, max(0.0, (age - 25) / 65.0)); w = weight
    return {'macrodetails/caucasian-%s-young' % sex: 1 - a, 'macrodetails/caucasian-%s-old' % sex: a,
            'macrodetails/universal-%s-young-averagemuscle-maxweight' % sex: (1 - a) * w, 'macrodetails/universal-%s-old-averagemuscle-maxweight' % sex: a * w,
            'macrodetails/universal-%s-young-averagemuscle-averageweight' % sex: (1 - a) * (1 - w), 'macrodetails/universal-%s-old-averagemuscle-averageweight' % sex: a * (1 - w)}

def main():
    spec = json.load(open(SPEC)); src = spec['source']
    V, faces_ = load_base(src['base'])
    body = faces_['body']
    eyes_of = {s: sorted(set(i for f in faces_['helper-%s-eye' % s] for i in f)) for s in 'lr'}
    people, topo = {}, None
    for pid, p in spec['people'].items():
        P = [v[:] for v in V]
        weights = {**macro(p['age'], p['weight']), **p['targets']}
        for name, w in weights.items():
            if not w: continue
            for i, (dx, dy, dz) in target(src['targets'], name).items(): P[i][0] += w * dx; P[i][1] += w * dy; P[i][2] += w * dz
        eye = {s: [sum(P[i][k] for i in eyes_of[s]) / len(eyes_of[s]) for k in range(3)] for s in 'lr'}
        er = sum(math.dist(P[i], eye['l']) for i in eyes_of['l']) / len(eyes_of['l'])
        mid = [(eye['l'][k] + eye['r'][k]) / 2 for k in range(3)]
        if topo is None:
            # P-20: where the head is cut off, and so the one topology of all heads and of the traits of the nameless, comes from the
            # spec's `cut` (the first person as the cut was first made), not from whoever stands first now: refitting Kutuzov moved the
            # cut by a row of faces under his double chin, and with it every nameless face's points
            if 'cut' in spec:
                C = [v[:] for v in V]
                for name, w in {**macro(spec['cut']['age'], spec['cut']['weight']), **spec['cut']['targets']}.items():
                    if not w: continue
                    for i, (dx, dy, dz) in target(src['targets'], name).items(): C[i][0] += w * dx; C[i][1] += w * dy; C[i][2] += w * dz
                ce = {s: [sum(C[i][k] for i in eyes_of[s]) / len(eyes_of[s]) for k in range(3)] for s in 'lr'}
                cmid = [(ce['l'][k] + ce['r'][k]) / 2 for k in range(3)]
            else:
                C, cmid = P, mid
            cut = cmid[1] - 1.22
            kept = [k for k, f in enumerate(body) if all(C[i][1] > cut for i in f)]; keep = [body[k] for k in kept]
            used = sorted(set(i for f in keep for i in f)); m = {i: k for k, i in enumerate(used)}
            tris = []
            for f in keep: a, b, c, d = [m[i] for i in f]; tris += [a, b, c, a, c, d]
            topo = {'used': used, 'tris': tris, 'uv': head_uv(src['base'], kept, keep, m)}
        used, tris = topo['used'], topo['tris']
        # our frame: metres from the eyes' middle; MakeHuman faces +z with its left at +x, we face -z with the left at -x
        Q = [[-(P[i][0] - mid[0]) * 0.1, (P[i][1] - mid[1]) * 0.1, -(P[i][2] - mid[2]) * 0.1] for i in used]
        Q = taubin(Q, tris, p.get('smooth', 4))
        eyes_q = [[round(-(eye[s][0] - mid[0]) * 0.1, 5), round((eye[s][1] - mid[1]) * 0.1, 5), round(-(eye[s][2] - mid[2]) * 0.1, 5)] for s in 'lr']
        eye_r = round(er * 0.1, 5)
        # P-20: a key person with their own sculpt (data/research/heads/<id>/sculpt.json, made by tools/sculpt_head.py) keeps the shared
        # topology but takes its points, its balls' centres and their size from there; a stale sculpt stops the bake
        import sculpt_head
        sc = sculpt_head.load(pid, spec)
        if sc: Q, eyes_q, eye_r = sc
        tint, mouth_y, nose = skin_tint(Q, tris, p.get('spots', 1))
        enc = lambda xs: base64.b64encode(struct.pack('<%dh' % len(xs), *[int(round(x * 20000)) for x in xs])).decode()
        people[pid] = {
            'pos': enc([x for q in Q for x in q]),
            'tint': base64.b64encode(bytes(int(max(0, min(255, round(t * 127.5)))) for q in tint for t in q)).decode(),
            'eyes': eyes_q,
            'eyeR': eye_r, 'mouth': round(mouth_y, 5), 'nose': [round(x, 5) for x in nose], 'basis': p['basis'],
        }
    out = {'about': 'Сгенерировано tools/gen_heads.py из data/research/heads/spec.json; руками не править.', 'source': src,
           'scale': 'pos: int16, metres × 20000, from the eyes\' middle, facing -z; tint: 0…255 for 0…2 of the skin',
           'tris': base64.b64encode(struct.pack('<%dH' % len(topo['tris']), *topo['tris'])).decode(), 'points': len(topo['used']),
           'uv': topo['uv'], 'people': people}
    json.dump(out, open(OUT, 'w'), ensure_ascii=False, separators=(',', ':'))
    print('heads:', ', '.join(people), '·', len(topo['used']), 'points,', len(topo['tris']) // 3, 'triangles ·', os.path.getsize(OUT) // 1024, 'KB')
    faces(spec, V, faces_, eyes_of, topo)

def faces(spec, V, faces_, eyes_of, topo):
    """the traits for every other face: one head at the middle of the ages and the weights, the change of age and of weight over all
    its points, and each target of the face (nose, mouth, chin, cheeks, eyes, brows, the head's shape) as the few points it moves, so that
    a face is a few dozen numbers (heads.ts mixes them)"""
    src, used = spec['source'], topo['used']
    def bake(weights):
        P = [v[:] for v in V]
        for name, w in weights.items():
            if not w: continue
            for i, (dx, dy, dz) in target(src['targets'], name).items(): P[i][0] += w * dx; P[i][1] += w * dy; P[i][2] += w * dz
        return P
    base = bake(macro(45, 0.3))
    eye = {s: [sum(base[i][k] for i in eyes_of[s]) / len(eyes_of[s]) for k in range(3)] for s in 'lr'}
    mid = [(eye['l'][k] + eye['r'][k]) / 2 for k in range(3)]
    ours = lambda d: [-d[0] * 0.1, d[1] * 0.1, -d[2] * 0.1]
    pos = [ours([base[i][k] - mid[k] for k in range(3)]) for i in used]
    q16 = lambda xs: base64.b64encode(struct.pack('<%dh' % len(xs), *[int(round(x * 20000)) for x in xs])).decode()
    where = {i: k for k, i in enumerate(used)}
    def dense(a, b):
        d = [ours([b[i][k] - a[i][k] for k in range(3)]) for i in used]
        top = max(1e-6, max(abs(x) for q in d for x in q))
        # how the eyes' middles move with it (the eyeballs follow their sockets)
        eyes = []
        for s_ in 'lr':
            idx = eyes_of[s_]; eyes += [round(x, 5) for x in ours([sum(b[i][k] - a[i][k] for i in idx) / len(idx) for k in range(3)])]
        return {'scale': top / 127, 'eyes': eyes, 'd': base64.b64encode(struct.pack('<%db' % (3 * len(d)), *[int(round(x / top * 127)) for q in d for x in q])).decode()}
    age = dense(bake(macro(25, 0.3)), bake(macro(90, 0.3))); heavy = dense(bake(macro(45, 0)), bake(macro(45, 1)))
    # P-15: a woman's head, the same middle of the ages and weights (MakeHuman's female macro targets, CC0)
    woman = dense(base, bake(macro(45, 0.3, 'female')))
    out = {}
    for name in spec['traits']:
        t = target(src['targets'], name)
        pts = [(where[i], ours(d)) for i, d in t.items() if i in where and max(abs(x) for x in ours(d)) > 0.00025]
        top = max(1e-6, max((abs(x) for _, d in pts for x in d), default=1e-6))
        shift = []
        for s_ in 'lr':
            idx = eyes_of[s_]; m = [sum(t.get(i, (0, 0, 0))[k] for i in idx) / len(idx) for k in range(3)]; shift += [round(x, 5) for x in ours(m)]
        out[name] = {'i': base64.b64encode(struct.pack('<%dH' % len(pts), *[k for k, _ in pts])).decode(),
                     'd': base64.b64encode(struct.pack('<%db' % (3 * len(pts)), *[int(round(x / top * 127)) for _, d in pts for x in d])).decode(),
                     'scale': top / 127, 'eyes': shift}
    er = sum(math.dist(base[i], eye['l']) for i in eyes_of['l']) / len(eyes_of['l'])
    doc = {'about': 'Сгенерировано tools/gen_heads.py из data/research/heads/spec.json; руками не править.', 'source': src,
           'scale': 'pos: int16, metres × 20000, from the eyes\' middle, facing -z; d: int8 × scale (m)',
           'pos': q16([x for q in pos for x in q]), 'eyes': [[round(x, 5) for x in ours([eye[s_][k] - mid[k] for k in range(3)])] for s_ in 'lr'],
           'eyeR': round(er * 0.1, 5), 'age': age, 'heavy': heavy, 'woman': woman, 'traits': out}
    path = os.path.join(os.path.dirname(OUT), 'faces.generated.json')
    json.dump(doc, open(path, 'w'), ensure_ascii=False, separators=(',', ':'))
    print('faces:', len(out), 'traits ·', os.path.getsize(path) // 1024, 'KB')

def head_uv(base, kept, keep, m):
    """P-16: where each point of the head lies on the skins' island (ISLAND), as int16 pairs 0…65534; 65535 where it lies off it (the
    ears, the neck's front, which the sheet puts elsewhere), and the corners of the triangles that lie elsewhere on the sheet than their
    point (the island's seams) as (corner, u, v) triples, the corner counted in the order of `tris`"""
    VT, faces_uv = load_uv(base)
    u0, u1, v0, v1 = ISLAND
    def q(t):
        u, v = VT[t]
        if not (u0 <= u <= u1 and v0 <= v <= v1): return (65535, 65535)
        return (round((u - u0) / (u1 - u0) * 65534), round((v - v0) / (v1 - v0) * 65534))
    corners = []
    for k, f in zip(kept, keep):
        t = faces_uv[k]; a, b, c, d = [m[i] for i in f]; ta, tb, tc, td = t
        corners += [(a, ta), (b, tb), (c, tc), (a, ta), (c, tc), (d, td)]
    count = {}
    for i, t in corners: count.setdefault(i, {}); count[i][t] = count[i].get(t, 0) + 1
    own = {i: max(c, key=lambda t: (q(t)[0] != 65535, c[t])) for i, c in count.items()}
    point = [q(own[i]) for i in range(len(m))]
    seam = [(k, *q(t)) for k, (i, t) in enumerate(corners) if t != own[i] and q(t) != q(own[i])]
    return {'island': list(ISLAND), 'point': base64.b64encode(struct.pack('<%dH' % (2 * len(point)), *[x for p in point for x in p])).decode(),
            'seam': base64.b64encode(struct.pack('<%dH' % (3 * len(seam)), *[x for s in seam for x in s])).decode()}

def taubin(Q, tris, rounds):
    """Taubin's smoothing (λ, μ): the cage of MakeHuman is meant to be subdivided before it is seen, and its targets leave dents and
    lumps a few centimetres wide; this takes them out and keeps the head's size; the rim of the neck stays where it is"""
    import collections
    nb = [set() for _ in Q]; edges = collections.Counter()
    for t in range(0, len(tris), 3):
        a, b, c = tris[t:t + 3]
        for x, y in ((a, b), (b, c), (c, a)): nb[x].add(y); nb[y].add(x); edges[(min(x, y), max(x, y))] += 1
    rim = set(i for e, n in edges.items() if n == 1 for i in e)
    Q = [q[:] for q in Q]
    for _ in range(rounds):
        for lam in (0.5, -0.53):
            new = []
            for i, q in enumerate(Q):
                if i in rim or not nb[i]: new.append(q); continue
                m = [sum(Q[j][k] for j in nb[i]) / len(nb[i]) for k in range(3)]
                new.append([q[k] + lam * (m[k] - q[k]) for k in range(3)])
            Q = new
    return Q

def skin_tint(Q, tris, spots=1):
    """what the skin's colour does at each point: creases and folds darker (the points about lie in front of it), the lips and the
    cheeks warmer, the bags under the eyes a little dark and violet; 1 is the skin itself"""
    n = len(Q); nb = [set() for _ in range(n)]; N = [[0.0, 0.0, 0.0] for _ in range(n)]
    for t in range(0, len(tris), 3):
        a, b, c = tris[t:t + 3]
        for x, y in ((a, b), (b, c), (c, a)): nb[x].add(y); nb[y].add(x)
        u = [Q[b][k] - Q[a][k] for k in range(3)]; v = [Q[c][k] - Q[a][k] for k in range(3)]
        cr = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]
        for i in (a, b, c):
            for k in range(3): N[i][k] += cr[k]
    out = []
    # the mouth's line and the nose's tip on the face's middle
    front = [q for q in Q if abs(q[0]) < 0.004 and q[2] < -0.03]
    nose = min(front, key=lambda q: q[2])
    lips = [q for q in front if nose[1] - 0.06 < q[1] < nose[1] - 0.015]
    mouth_y = max(lips, key=lambda q: q[2])[1] if lips else nose[1] - 0.035
    # the front of the face in bins of 2 mm: what lies well behind it there is inside a pocket (the mouth, the sockets behind the eyes)
    bins = {}
    for q in Q:
        k = (round(q[0] / 0.002), round(q[1] / 0.002)); bins[k] = min(bins.get(k, 1), q[2])
    def front_at(x, y):
        best = 1
        for dx in (-1, 0, 1):
            for dy in (-1, 0, 1): best = min(best, bins.get((round(x / 0.002) + dx, round(y / 0.002) + dy), 1))
        return best
    for i, q in enumerate(Q):
        nl = math.sqrt(sum(x * x for x in N[i])) or 1; nn = [x / nl for x in N[i]]
        if nb[i]:
            m = [sum(Q[j][k] for j in nb[i]) / len(nb[i]) for k in range(3)]
            el = sum(math.dist(Q[j], q) for j in nb[i]) / len(nb[i]) or 1e-4
            concave = sum((m[k] - q[k]) * nn[k] for k in range(3)) / el
        else: concave = 0
        shade = max(0.55, min(1.06, 1 - 1.5 * concave))
        r = g = b = shade
        x, y, z = q
        if z < -0.02:
            lip = math.exp(-((x / 0.026) ** 2 + ((y - mouth_y) / 0.0072) ** 4))
            cheek = math.exp(-(((abs(x) - 0.045) / 0.022) ** 2 + ((y + 0.03) / 0.02) ** 2))
            nosey = math.exp(-((x / 0.012) ** 2 + ((y - nose[1]) / 0.012) ** 2))
            bags = math.exp(-(((abs(x) - 0.032) / 0.014) ** 2 + ((y + 0.016) / 0.006) ** 2))
            r *= 1 + 0.08 * cheek + 0.09 * nosey - 0.05 * bags; g *= 1 - 0.2 * lip - 0.1 * cheek - 0.08 * nosey - 0.12 * bags; b *= 1 - 0.14 * lip - 0.08 * cheek - 0.06 * nosey - 0.02 * bags
        deep = q[2] - front_at(x, y)
        # (only in the face's front half: behind it, at the mouth's height, lies the nape, darkened as a mouth's inside, P-15)
        if abs(x) < 0.03 and abs(y - mouth_y) < 0.009 and deep > 0.003 and q[2] < 0.01:
            k = min(1, (deep - 0.003) / 0.005); r *= 1 - 0.62 * k; g *= 1 - 0.74 * k; b *= 1 - 0.72 * k
        elif abs(y) < 0.016 and 0.012 < abs(x) < 0.05 and deep > 0.004 and nn[2] > -0.2 and q[2] < 0.01:
            k = min(1, (deep - 0.004) / 0.006); r *= 1 - 0.25 * k; g *= 1 - 0.32 * k; b *= 1 - 0.3 * k
        # the skin is never one colour: a faint mottle a few centimetres wide, warmer and paler by turns
        mot = math.sin(x * 97 + 1.3) * math.sin(y * 83 + 0.7) * math.sin(z * 71 + 2.1) + 0.5 * math.sin(x * 211 + y * 173 + z * 157)
        r *= 1 + 0.04 * mot; g *= 1 - 0.03 * mot; b *= 1 - 0.035 * mot
        # an old skin: brown spots a centimetre or so across on the brow, the temples and the bald crown, and small red veins on the cheeks
        # (P-20: `spots` in the spec, a person's own: fainter where the lifetime images show an even skin)
        spot = spots * max(0.0, math.sin(x * 173 + 0.4) * math.sin(y * 151 + 1.9) * math.sin(z * 137 + 0.8)) ** 3 * (1 if y > 0.02 or abs(x) > 0.05 else 0.3)
        vein = max(0.0, math.sin(x * 420 + y * 90) * math.sin(y * 380 - x * 60)) ** 4 * math.exp(-(((abs(x) - 0.045) / 0.02) ** 2 + ((y + 0.025) / 0.02) ** 2))
        r *= 1 - 0.1 * spot + 0.06 * vein; g *= 1 - 0.2 * spot - 0.05 * vein; b *= 1 - 0.28 * spot - 0.04 * vein
        out.append([r, g, b])
    return out, mouth_y, nose

if __name__ == '__main__': main()
