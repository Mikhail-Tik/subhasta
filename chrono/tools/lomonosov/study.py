"""The study before the hall's far wall, and the wooden things of the hall. Run from bench.py, with its names.

What the sources give (briefs/lomonosov-komnata-istochniki.md of the project): the study stood by the front of the house and had a window of its own
"to the garden, on the sunny side"; the plan of 1748 names it for writing down trials, for small instruments and for books. Its size, the
place of its door, the shelf, the desk are ours. The tub, the black board, the steps are of the museum's model of the laboratory."""
BEFORE = set(bpy.data.objects)
SY0, SY1, SE = YB + .4, YB + 2.75, 4.75       # from the back of the wall to the front of the house; the wall towards the store
FLOOR2 = (XW + SE) / 2, (SY0 + SY1) / 2
box('floor2', (SE - XW + .1, SY1 - SY0 + .5, .1), (FLOOR2[0], FLOOR2[1] - .2, -.05), floor, bevel=0, cuts=3)
box('ceil', (SE - XW + .2, SY1 - SY0 + .2, .1), (FLOOR2[0], FLOOR2[1], 2.95), plaster, bevel=0, cuts=4, wear=.006)
box('side2', (.2, SY1 - SY0 + .2, 2.95), (SE + .1, FLOOR2[1], 1.475), plaster, bevel=0, cuts=5, wear=.008)
# the front wall, with the window of the study to the garden: the wall itself is made below, in one piece
pierced('front2', SY1, 0, [(.75, 1.85)], (XW - .1, SE + .1))
# the doorway's lining, and the leaf of the door swung into the study
for e in (-1, 1):
    box('doorframe', (.09, .50, SH), (SX + e * (SW / 2 - .0), YB + .20, SH / 2), oak, bevel=.012, cuts=2, wear=.002)
box('doorframe', (SW + .18, .50, .09), (SX, YB + .20, SH + .02), oakX, bevel=.012, cuts=2, wear=.002)
box('threshold', (SW, .44, .03), (SX, YB + .20, .012), oakX, bevel=.01, cuts=2, wear=.002)
# the shelf of books on the front wall, straight before whoever looks in from the hall
BX, BY = 3.62, SY1 - .16
for z in (1.02, 1.42, 1.84):
    box('bookshelf', (1.24, .26, .028), (BX, BY, z), oakX, bevel=.004, cuts=3, wear=.002)
for e in (-1, 1):
    box('bookshelf', (.030, .27, 1.12), (BX + e * .63, BY, 1.46), oak, bevel=.004, cuts=3, wear=.002)
enamel2 = earthy('enamel2', 0xc4c7bd, 0xd9dbd2, 0xe6e7e0, 30, .22, .0002)
paper2 = earthy('paper2', 0xb7a987, 0xd0c4a5, 0xe0d6bb, 30, .92, .0004, 0x8d7a55)
# what he had bought in Marburg or leans on in his own works (the brief, section 5); quartos and octavos, their bindings are ours
SHELF = [(.160, .205, .052, calf, 5, 'boerhaave'), (.155, .200, .040, vellum, 4, 'stahl'), (.110, .172, .030, calf2, 4, 'teichmeyer'), (.108, .170, .034, calf, 4, 'stabel'), (.110, .175, .036, vellum, 4, 'wolff'),
         (.108, .172, .058, calf, 5, 'henckel'), (.107, .168, .044, calf2, 4, 'kunckel'), (.096, .160, .022, vellum, 3, 'boyle'), (.160, .202, .030, calf, 5, 'hoffmann'), (.190, .245, .048, calf2, 5, 'commentarii')]
from spines import spines  # noqa: E402
spines(os.path.join(W, 'spines.png'), [(d, h, m.name, n, name) for w, d, h, m, n, name in SHELF])
spine = picture('spine', image('spines.png'), .55)


def out(o, to=None):
    """its faces to the air, or to the side `to`"""
    bm = bmesh.new(); bm.from_mesh(o.data)
    if to is None: bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    else:
        bm.normal_update()
        if sum((f.normal * f.calc_area() for f in bm.faces), Vector()).dot(Vector(to)) < 0: bmesh.ops.reverse_faces(bm, faces=bm.faces)
    bm.to_mesh(o.data); bm.free()
    return o


def tome(w, d, h, T, m, bands, col, slips=()):
    """a book of the time standing on its foot: boards proud of the leaves, a back with cords and its title, worked bands at head and tail"""
    got = []
    for z in (.0016, h - .0016):                          # the boards, their corners rubbed round
        got.append(box('tome', (w, d, .0032), (0, 0, z), m, bevel=.0012, wear=.0006, cuts=4))
    n, rows = 10, 54
    v, f = [], []
    for j in range(rows + 1):
        y = (j / rows - .5) * (d + .001)
        k = max(math.exp(-((y - (b + 1) / (bands + 1) * d + d / 2) / .0028) ** 2) for b in range(bands))
        cap = max(0, abs(y) / (d / 2) - .965) / .035                    # the leather turned in over the bands
        for i in range(n + 1):
            a = math.pi * (i / n - .5)
            v.append((-w / 2 + .004 - math.cos(a) * (.0078 + .0021 * k - .0016 * cap), y, h / 2 + math.sin(a) * (h / 2 + .0008 * k)))
    for j in range(rows):
        for i in range(n):
            q = j * (n + 1) + i
            f.append((q, q + n + 1, q + n + 2, q + 1))
    o = mesh('spine', v, f, spine)
    layer = o.data.uv_layers.new(name='art')
    for p in o.data.polygons:
        for li in p.loop_indices:
            q = o.data.loops[li].vertex_index
            layer.data[li].uv = ((col + .02 + .96 * (1 - (q % (n + 1)) / n)) / len(SHELF), .004 + .992 * (q // (n + 1)) / rows)
    got.append(out(o, (-1, 0, 0)))
    v, f, leaves = [], [], 70                              # the leaves, no two cut quite alike, hollow at the fore-edge
    for j in range(leaves + 1):
        z = .0032 + (h - .0064) * j / leaves
        e = .0042 + .0008 * R.random()
        hollow = .0035 * math.sin(math.pi * j / leaves)
        v += [(-w / 2 + .003, -d / 2 + e, z), (w / 2 - e - hollow, -d / 2 + e, z), (w / 2 - e - hollow, d / 2 - e, z), (-w / 2 + .003, d / 2 - e, z)]
        if j:
            b = 4 * j
            f += [(b - 4, b - 3, b + 1, b), (b - 3, b - 2, b + 2, b + 1), (b - 2, b - 1, b + 3, b + 2)]
    got.append(out(mesh('tome', v, f, leafedge, smooth=False)))
    for e in (-1, 1):
        got.append(tube('tome', [(-w / 2 + .001, e * (d / 2 - .0035), .003), (-w / 2 - .003, e * (d / 2 - .0030), h / 2), (-w / 2 + .001, e * (d / 2 - .0035), h - .003)], .0016, linen, res=6, steps=5))
    for z, long, lean in slips:                            # a slip of paper at a page he came back to
        got.append(box('slip', (.014, long, .0004), (w * .1 + z * .02, d / 2 + long / 2 - .012, h * z), vellum, (lean, 0, 0), 0, .0008, 4))
    for o in got:
        bpy.context.view_layer.update()
        o.data.transform(T @ o.matrix_world)
        o.matrix_world = Matrix()



UP = Matrix.Rotation(math.radians(90), 4, 'X')
def stands(x, y, z, w, d, h, lean=0.):
    """on its foot, the back to the room (towards -y); `lean` to the right, about its lower edge"""
    return Matrix.Translation((x, y, z)) @ Matrix.Rotation(math.radians(lean), 4, 'Y') @ Matrix.Translation((h / 2, 0, d / 2)) @ Matrix.Rotation(math.radians(90), 4, 'Z') @ UP @ Matrix.Translation((0, 0, -h / 2))


x = BX - .585
BOOKS = {}
FOOT_Z = 1.434
LEAN = {'wolff': 7., 'commentarii': 0}
SLIPS = {'boerhaave': ((.3, .030, 5), (.62, .024, -7)), 'stahl': ((.5, .026, 4),), 'boyle': ((.45, .034, -4), (.6, .022, 9)), 'hoffmann': ((.4, .028, 3),), 'henckel': ((.7, .02, -5),)}
for i, (w, d, h, m, n, name) in enumerate(SHELF):
    lean = LEAN.get(name, R.gauss(0, .25))
    y = BY - .118 + w / 2 + R.gauss(0, .004)
    tome(w, d, h, stands(x, y, FOOT_Z, w, d, h, lean), m, n, i, SLIPS.get(name, ()))
    BOOKS[name] = [round(x + h / 2 + d / 2 * math.sin(math.radians(lean)), 4), round(BY - .125, 4), round(FOOT_Z + d / 2, 4)]
    x += h + .0025 + (d * math.sin(math.radians(lean)) if lean > 1 else 0) + (.012 if name == 'wolff' else 0)
END = x
# ——— the lower board: what the report of May 1752 names, a microscope and thermometers; their make is ours. And things in jars, tied over and named
def jar(x, y, z, r, h, m, turn):
    T = (x, y, z)
    lathe('jar2', rounded([(0, 0), (r * .93, 0), (r, r * .12), (r * 1.02, h * .55), (r * .96, h * .80), (r * .74, h * .90), (r * .72, h * .95), (r * .80, h * .98), (r * .80, h), (0, h)]), m, T, (0, 0, turn), 28, .0008)
    lathe('tied', [(0, h + .004), (r * .5, h + .0045), (r * .80, h + .002), (r * .86, h - .006), (r * .80, h * .93), (r * .86, h * .905), (r * .98, h * .86)], linen, T, (0, 0, turn + 30), 32, .0014)
    lathe('string', [(r * .82, h * .925), (r * .85, h * .932), (r * .82, h * .94)], linen, T, seg=30)
    n = 9                                                 # the name on a slip pasted round
    a = [math.radians(-90 + turn + (i / (n - 1) - .5) * 74) for i in range(n)]
    v = [(x + math.cos(q) * (r * 1.02 + .0009), y + math.sin(q) * (r * 1.02 + .0009), z + h * k) for k in (.26, .60) for q in a]
    o = mesh('label', v, [(i, i + 1, n + i + 1, n + i) for i in range(n - 1)], label, uv=lambda q, x=x, y=y, t=turn: (.5 + math.degrees(math.atan2(q.y - y, q.x - x) - math.radians(-90 + t)) / 76, (q.z - z - h * .26) / (h * .34)))
    out(o, (0, -1, 0))


label = picture('label', image('label.png'), .9)
LOWZ = 1.034
for x, r, h, m, t in ((BX - .545, .046, .135, enamel2, 8), (BX - .438, .040, .118, clay, -14), (BX - .340, .047, .150, enamel2, -3), (BX + .490, .044, .128, clay, 10), (BX + .565, .034, .100, enamel2, -9)):
    jar(x, BY - .035 + R.gauss(0, .008), LOWZ, r, h, m, t)
MX2, MY2 = BX - .16, BY - .02                             # the microscope: a turned foot, three scrolls, the tube in its collar
lathe('microfoot', rounded([(0, 0), (.062, 0), (.066, .006), (.062, .014), (.054, .018), (.050, .024), (0, .024)]), walnut, (MX2, MY2, LOWZ), seg=56)
for i in range(3):
    a = math.tau * i / 3 + .5
    c, q = math.cos(a), math.sin(a)
    for k, z0, z1 in ((.048, .024, .108), (.036, .112, .186)):
        tube('micro', [(MX2 + c * k, MY2 + q * k, LOWZ + z0), (MX2 + c * (k + .010), MY2 + q * (k + .010), LOWZ + z0 + .022), (MX2 + c * (k - .012), MY2 + q * (k - .012), LOWZ + (z0 + z1) / 2), (MX2 + c * (k - .004), MY2 + q * (k - .004), LOWZ + z1 - .02), (MX2 + c * (k - .010), MY2 + q * (k - .010), LOWZ + z1)], .0032, brass, 'metal', 10, 6, flat=1.5)
lathe('micro', [(.012, .108), (.050, .108), (.052, .110), (.050, .112), (.012, .112), (.012, .108)], brass, (MX2, MY2, LOWZ), seg=48, kind='metal')
lathe('micro', rounded([(.004, .128), (.007, .130), (.009, .150), (.016, .156), (.017, .184), (.030, .186), (.031, .190), (.021, .192), (.0205, .262), (.024, .264), (.024, .270), (.020, .272), (.019, .300), (.015, .306), (.006, .307), (.005, .304)]), brass, (MX2, MY2, LOWZ), seg=48, kind='metal')
lathe('microskin', [(.0212, .196), (.0216, .198), (.0216, .256), (.0212, .258)], leather, (MX2, MY2, LOWZ), seg=48)
lathe('micro', [(0, .004), (.017, .005), (.019, .003), (.019, .001)], steel, (MX2, MY2 - .012, LOWZ + .034), (32, 0, 0), 30, kind='metal')
scale = picture('scale', image('scale.png'), .85)
for i, (dx, t) in enumerate(((.06, 5), (.135, -4), (.215, 7))):      # thermometers on their boards, set against the wall
    T = Matrix.Translation((BX + dx, BY + .075, LOWZ + .001)) @ Matrix.Rotation(math.radians(t), 4, 'Y') @ Matrix.Rotation(math.radians(-13), 4, 'X')
    L3 = .325 - i * .022
    got = [box('thermo', (.040, .008, L3), (0, 0, L3 / 2), walnut if i % 2 else oak, bevel=.002, wear=.0006, cuts=2),
           out(mesh('scale', [(-.016, -.0046, .05), (.016, -.0046, .05), (.016, -.0046, L3 - .015), (-.016, -.0046, L3 - .015)], [(0, 1, 2, 3)], scale, uv=lambda q, L3=L3: ((q.x + .016) / .032, (q.z - .05) / (L3 - .065))), (0, -1, 0)),
           tube('thread', [(0, -.0072, .035), (0, -.0072, .1), (0, -.0072, .12 + .05 * i)], .0011, steel, 'metal', 8, 3), tube('stem', [(0, -.0070, .12 + .05 * i), (0, -.0070, L3 - .03), (0, -.0070, L3 - .022)], .0013, white, res=8, steps=2),
           lathe('thread', [(0, -.0075), (.0045, -.006), (.0075, 0), (.0045, .006), (.001, .012)], steel, (0, -.0078, .026), seg=20, kind='metal')]
    for z in (.075, L3 - .04):
        got.append(tube('thread', [(-.004, -.0050, z), (0, -.0092, z), (.004, -.0050, z)], .0006, brass, 'metal', 5, 4))
    bpy.context.view_layer.update()
    for o in got:
        o.data.transform(T @ o.matrix_world); o.matrix_world = Matrix()
# ——— the upper board: drawings in rolls tied with tape, papers in their covers
for i, (dx, r, long, turn, z) in enumerate(((-.36, .026, .47, 3, 0), (-.30, .022, .52, -2, 0), (-.335, .020, .44, 1, .043), (-.42, .019, .40, -4, 0))):
    T = Matrix.Translation((BX + dx + .05, BY, 1.8545 + r + z)) @ Matrix.Rotation(math.radians(90 + turn * .5), 4, 'Y')
    v, f, n = [], [], 90                                 # paper wound on itself
    for e in range(9):
        for k in range(n + 1):
            a, rr = k / n * math.tau * 3.2, r * (.62 + .38 * k / n)
            v.append(T @ Vector((math.cos(a) * rr, math.sin(a) * rr * 1.0, (e / 8 - .5) * long + .004 * math.sin(a * .8 + i) * (1 if e in (0, 8) else 0))))
    f = [(e * (n + 1) + k, e * (n + 1) + k + 1, (e + 1) * (n + 1) + k + 1, (e + 1) * (n + 1) + k) for e in range(8) for k in range(n)]
    out(mesh('roll', v, f, paper2))
    o = lathe('tape', [(r * 1.005, -.006), (r * 1.03, -.005), (r * 1.03, .005), (r * 1.005, .006)], cloth_b, seg=30)
    o.data.transform(T); o.matrix_world = Matrix()
def bundle(x, y, z, w, d, n, m, tie=True, turn=0.):
    """written sheets under a cover, tied crosswise"""
    for i in range(n):
        box('papers', (w + R.gauss(0, .003), d + R.gauss(0, .003), .0036), (x + R.gauss(0, .002), y + R.gauss(0, .002), z + .0022 + i * .0040), paper2, (0, 0, turn + R.gauss(0, .9)), 0, .0010, 2)
    top = z + n * .0040 + .003
    box('cover2', (w + .008, d + .008, .0028), (x, y, top), m, (R.gauss(0, .3), 0, turn), .001, .0012, 5)
    if tie:
        Q = Matrix.Translation((x, y, 0)) @ Matrix.Rotation(math.radians(turn), 4, 'Z')
        for a, b in (((w / 2 + .005, 0), (1, 0)), ((0, d / 2 + .005), (0, 1))):
            p = [Q @ Vector((s * a[0], s * a[1], q)) for s, q in ((-1, z + .002), (-1, top + .002), (0, top + .0032), (1, top + .002), (1, z + .002))]
            for k in range(4): tube('tape', [p[k], p[k + 1]], .0022, linen, res=6, steps=2, flat=.4)
        for s in (-1, 1): tube('tape', [Q @ Vector((0, 0, top + .004)), Q @ Vector((s * .020, .012, top + .011)), Q @ Vector((s * .034, -.004, top + .004)), Q @ Vector((s * .012, -.006, top + .005))], .0018, linen, res=6, steps=5, flat=.4)
bundle(BX + .10, BY - .005, 1.8545, .235, .185, 13, calf2, True, 2)
bundle(BX + .40, BY, 1.8545, .240, .190, 8, cloth_b, True, -4)
bundle(BX + .41, BY + .004, 1.8545 + .0375, .200, .165, 6, vellum, False, 6)
# his own papers beside the books: a heap of loose sheets, two stitched notebooks on it, one slipped askew
bundle(BX + .43, BY + .006, FOOT_Z, .225, .175, 15, calf2, False, 2)
box('papers', (.190, .150, .010), (BX + .435, BY - .004, FOOT_Z + .0715), vellum, (0, 0, -9), .003, .001, 4)
# a case of small drawers for weights, corks and samples: "small instruments"
CX3, CZ3 = BX + .145, FOOT_Z
box('chest', (.250, .165, .190), (CX3, BY + .01, CZ3 + .095), walnut, (0, 0, -1.5), .003, .0012, 4)
box('chest', (.266, .180, .008), (CX3, BY + .01, CZ3 + .194), walnut, (0, 0, -1.5), .003, .0010, 4)
for i in range(3):
    for j in range(3):
        slid = .010 if (i, j) == (1, 2) else R.uniform(0, .0012)
        q = Matrix.Rotation(math.radians(-1.5), 4, 'Z') @ Vector(((i - 1) * .078, -.0835 - slid, 0))
        box('chest', (.074, .010, .054), (CX3 + q.x, BY + .01 + q.y, CZ3 + .036 + j * .059), oakX, (0, 0, -1.5), .0022, .0006, 3)
        lathe('knob', rounded([(0, .013), (.006, .0125), (.0072, .009), (.004, .005), (.0036, 0)]), brass, (CX3 + q.x, BY + .01 + q.y - .005, CZ3 + .036 + j * .059), (90, 0, 0), 18, kind='metal')
# the desk under the window: an open book, sheets, a pounce-pot, a candle
DX, DY, DZ = 1.30, SY1 - .43, .76
box('desk2', (1.30, .64, .040), (DX, DY, DZ - .02), oakX, bevel=.008, wear=.002, cuts=5)
box('desk2', (1.18, .52, .11), (DX, DY, DZ - .095), oakX, bevel=.006, cuts=2)
for ex in (-1, 1):
    for ey in (-1, 1):
        lathe('leg', rounded([(.030, 0), (.034, .04), (.020, .09), (.028, .22), (.020, .40), (.034, .54), (.036, .62), (.030, .64)]), oak, (DX + ex * .56, DY + ey * .24, 0), seg=20)
book(.19, .245, .046, (DX + .36, DY + .05, DZ), 12, calf, 5)
book(.15, .20, .030, (DX + .37, DY + .06, DZ + .046), 24, vellum, 4)
for i in range(6):
    box('sheet2', (.20, .30, .0008), (DX - .10 + R.gauss(0, .02), DY - .06 + R.gauss(0, .02), DZ + .001 + i * .0011), vellum, (0, 0, R.gauss(4, 6)), 0)
lathe('inkpot2', rounded([(0, 0), (.024, 0), (.025, .012), (.017, .030), (.020, .036), (.012, .034), (.011, .02), (0, .02)]), lead, (DX + .12, DY + .12, DZ), seg=30, kind='metal')
feather('quill2', (DX + .10, DY - .02, DZ + .006), (DX + .26, DY - .12, DZ + .014), (0, .004, .01), white)
lathe('candlestick', rounded([(0, 0), (.052, 0), (.054, .006), (.046, .012), (.013, .02), (.010, .05), (.014, .056), (.0125, .09), (.019, .096), (.019, .1), (.011, .1)]), brass, (DX - .42, DY + .10, DZ), seg=40, kind='metal')
lathe('candle', [(0, .19), (.004, .193), (.0098, .187), (.0105, .15), (.0112, .095), (0, .095)], wax, (DX - .42, DY + .10, DZ), seg=24, wear=.0011)
# the chair, pushed back a little
CX2, CY2 = DX - .06, DY - .62
box('seat2', (.44, .42, .045), (CX2, CY2, .45), leather, (0, 0, 8), .016, .004, 4)
for ex in (-1, 1):
    for ey in (-1, 1):
        q = Matrix.Rotation(math.radians(8), 4, 'Z') @ Vector((ex * .19, ey * .18, 0))
        box('leg', (.042, .042, .45 if ey > 0 else 1.02), (CX2 + q.x, CY2 + q.y, .225 if ey > 0 else .51), oak, (0, 0, 8), .006, .002, 2)
q = Matrix.Rotation(math.radians(8), 4, 'Z') @ Vector((0, -.18, 0))
box('seatback2', (.36, .035, .34), (CX2 + q.x, CY2 + q.y, .83), leather, (0, 0, 8), .010, .004, 3)

# ———————— the hall: a tub of water, the black board, the steps
def tub(x, y, r, h, water):
    n = 18
    for i in range(n):
        a = math.tau * i / n
        long = h + (.13 if i in (0, n // 2) else 0)            # two staves stand higher, with a hole for the pole
        box('stave', (.022, math.tau * r / n * .985, long), (x + math.cos(a) * r, y + math.sin(a) * r, long / 2 + .01), pineZ, (0, 0, math.degrees(a)), .003, .0016, 3)
    lathe('hoop2', [(r + .010, 0), (r + .017, 0), (r + .017, .026), (r + .010, .026), (r + .010, 0)], iron, (x, y, .09), seg=44, kind='metal')
    lathe('hoop2', [(r + .010, 0), (r + .017, 0), (r + .017, .026), (r + .010, .026), (r + .010, 0)], iron, (x, y, h - .10), seg=44, kind='metal')
    lathe('tubfloor', [(0, .05), (r - .01, .05)], pine, (x, y, 0), seg=30)
TUB = (2.20, 5.02, .235, .40)                  # by the hearth's corner, out of the way
tub(*TUB, .30)
# steps for the shelves of glass
LX0, LY0 = 2.62, YB - .52
for ex in (-1, 1):
    box('steps', (.030, .07, 1.36), (LX0 + ex * .22, LY0 - .10, .67), pineZ, (-14, 0, 0), .005, .002, 3)
    box('steps', (.026, .045, 1.34), (LX0 + ex * .19, LY0 + .20, .66), pineZ, (13, 0, 0), .005, .002, 3)
for i in range(4):
    z = .28 + i * .30
    box('steps', (.44, .15, .026), (LX0, LY0 - .10 - (.67 - z) * math.tan(math.radians(14)), z), pine, (0, 0, 0), .004, .002, 3)
box('steps', (.46, .20, .030), (LX0, LY0 + .05, 1.345), pine, (0, 0, 0), .005, .002, 3)
# the board of black lacquer on its easel, between the windows
black = earthy('black', 0x050505, 0x0b0b0c, 0x151517, 5, .30, .0004, 0x20201e)
BYB = 5.02
box('blackboard', (.026, 1.02, .72), (XW + .20, BYB, 1.50), black, (0, -9, 0), .004, .0008, 6)
for z, h in ((1.87, 0), (1.13, 0)):
    box('blackframe', (.040, 1.10, .045), (XW + .20 - (z - 1.5) * math.tan(math.radians(9)), BYB, z), oakY, (0, -9, 0), .005, .001, 3)
for e in (-1, 1):
    box('blackframe', (.040, .045, .74), (XW + .20, BYB + e * .53, 1.50), oak, (0, -9, 0), .005, .001, 3)
    box('easel', (.034, .045, 1.95), (XW + .24, BYB + e * .34, .97), pineZ, (0, -9, 0), .005, .002, 3)
box('easel', (.05, .92, .035), (XW + .27, BYB, 1.10), pine, (0, 0, 0), .005, .002, 3)
# ———————— the doors: planks, forged hinges, a lock with its key and a ring
def door(T, w, h, lock=1, ring=True, m=None, seen=False):
    """in its own axes: x across from the hinges, +y to the viewer, z up"""
    m, got, n = m or plankZ, [], 5
    ws = [w / n * k for k in (1.04, .93, 1.07, .98, .98)]
    x = -w / 2
    for i, q in enumerate(ws):
        got.append(box('leafboard', (q - .005, .042, h), (x + q / 2, R.gauss(0, .0012), h / 2 + .012), m, (0, 0, R.gauss(0, .15)), .005, .0022, 7, seg=3)); x += q
    if seen:                                              # its other side is seen too: two ledges hold the planks
        for z in (h * .16, h * .80): got.append(box('leafboard', (w * .92, .028, .13), (0, -.033, z), oakX, (0, R.gauss(0, .3), 0), .006, .002, 5))
        got.append(box('leafback', (w - .02, .010, h - .02), (0, 0, h / 2 + .012), plankZ, bevel=0))
    else: got.append(box('leafback', (w - .02, .02, h - .02), (0, -.016, h / 2 + .012), char, bevel=0))
    for z in (h * .16, h * .80):                          # a strap of the smith: broad at the pin, drawn out, a leaf at its end
        L4, k, v, f = w * .84, 40, [], []
        for i in range(k + 1):
            t = i / k
            half = .030 - .013 * min(1, t / .74) if t < .80 else .012 + .021 * math.sin(math.pi * min(1, (t - .80) / .20) ** .8)
            half = max(half, .0015); y = .0235 + .0006 * math.sin(i * 1.7) + .0004 * R.random()
            v += [(-w / 2 + t * L4, y - .003, z - half), (-w / 2 + t * L4, y + .0035, z - half + .003), (-w / 2 + t * L4, y + .0035, z + half - .003), (-w / 2 + t * L4, y - .003, z + half)]
            if i: b = 4 * i; f += [(b - 4 + j, b + j, b + j + 1, b - 4 + j + 1) for j in range(3)]
        got.append(out(mesh('hinge', v, f, iron, 'metal'), (0, 1, 0)))
        got.append(tube('hinge', [(-w / 2 - .008, .022, z - .042), (-w / 2 - .008, .022, z), (-w / 2 - .008, .022, z + .042)], .011, iron, 'metal', 14, 2))
        for i in range(6): got.append(lathe('hinge', rounded([(0, .0055), (.007, .0045), (.0098, .001), (.0105, 0)]), iron, (-w / 2 + .045 + i * L4 * .158, .0262 + .0006, z + R.gauss(0, .002)), (-90, 0, 0), 12, kind='metal'))
    for i, (q, x0) in enumerate(zip(ws, [sum(ws[:i]) - w / 2 for i in range(n)])):
        for z in (h * .16, h * .80):
            for e in (-1, 1): got.append(lathe('hinge', [(0, .0025), (.0048, .0018), (.0055, 0)], iron, (x0 + q * (.5 + .24 * e), .0212, z + .052 * e), (-90, 0, 0), 8, kind='metal'))
    X, Z = w / 2 - .105, h * .485
    got.append(box('lockplate', (.150, .010, .105), (X, .0265, Z), iron, (0, 0, 0), .003, .0010, 4, 'metal'))
    for ex in (-1, 1):
        for ez in (-1, 1): got.append(lathe('hinge', rounded([(0, .005), (.0065, .004), (.0085, 0)]), iron, (X + ex * .062, .0315, Z + ez * .040), (-90, 0, 0), 12, kind='metal'))
    got.append(box('keyhole', (.007, .002, .022), (X + .022, .0322, Z - .012), char, bevel=.001))
    if lock:
        got += [tube('key', [(X + .022, .030, Z), (X + .022, .060, Z), (X + .022, .074, Z)], .0042, iron, 'metal', 10, 3), tube('key', [(X + .022, .074, Z), (X + .010, .082, Z + .010), (X + .006, .095, Z + .002), (X + .022, .101, Z - .006), (X + .038, .095, Z + .002), (X + .034, .082, Z + .010), (X + .022, .074, Z)], .0032, iron, 'metal', 8, 6)]
    if ring:
        got.append(lathe('hinge', rounded([(0, .012), (.010, .010), (.026, .003), (.028, 0)]), iron, (X - .022, .0225, Z + .125), (-90, 0, 0), 24, kind='metal'))
        got.append(tube('hinge', [(X - .022 + .043 * math.sin(a), .041 + .004 * math.cos(a), Z + .125 - .034 + .043 * math.cos(a)) for a in [k * math.tau / 16 for k in range(17)]], .0055, iron, 'metal', 10, 3))
        got.append(tube('hinge', [(X - .030, .024, Z + .132), (X - .022, .048, Z + .140), (X - .014, .024, Z + .132)], .0045, iron, 'metal', 8, 4))
    bpy.context.view_layer.update()
    for o in got:
        o.data.transform(T @ o.matrix_world); o.matrix_world = Matrix()
        if T.determinant() < 0: o.data.flip_normals()
    return got


YARD = Matrix.Translation((XE - .02, 1.89, 0)) @ Matrix.Rotation(math.radians(90), 4, 'Z')
GONE = {'door', 'strap', 'latch', 'wall', 'lintel', 'rear', 'side', 'far', 'front2', 'side2'}
for o in list(BEFORE):
    k = o.name.split('.')[0]
    if k in GONE or k == 'nail' and o.data.vertices[0].co.x > 8 or k == 'sill' and (o.matrix_world.translation.y > 2):
        BEFORE.discard(o); bpy.data.objects.remove(o)
for o in [o for o in bpy.data.objects if o.name.split('.')[0] in GONE]:
    bpy.data.objects.remove(o)
HALLS = door(YARD @ Matrix.Translation((0, .105, 0)), .95, 2.06) + door(Matrix.Translation((6.6, YB - .075, 0)) @ Matrix.Rotation(math.radians(180), 4, 'Z'), .94, 2.05, 0, False)
HALLS.append(box('threshold2', (.34, 1.10, .035), (XE - .10, 1.89, .015), stone, bevel=.010, wear=.004, cuts=5))
HINGE = Vector((SX - SW / 2 + .05, SY0 + .03, 0))
door(Matrix.Translation(HINGE) @ Matrix.Rotation(math.radians(102), 4, 'Z') @ Matrix.Rotation(math.radians(180), 4, 'Z') @ Matrix.Scale(-1, 4, (1, 0, 0)) @ Matrix.Translation((.44, 0, 0)), .87, 1.99, 1, True, None, True)


# ———————— the walls, each in one piece: plaster laid by hand, the edges of its openings rubbed round
def wall(name, face, along, out, lo, hi, high, holes, deep=.6, wear=.007):
    n = lambda a, b, s: [a + (b - a) * i / max(1, round((b - a) / s)) for i in range(1, max(1, round((b - a) / s)))]
    def lines(a, b, cuts):
        c = sorted({a, b} | {q for k in cuts for q in k if a <= q <= b})
        r = []
        for p, q in zip(c, c[1:] + [None]):
            r.append(p)
            if q is not None:
                if q - p > .08: r += [p + .022] + n(p + .022, q - .022, .16) + [q - .022]
        return r
    T, Z = lines(lo, hi, [(a, b) for a, b, _, _ in holes]), lines(0, high, [(c, d) for _, _, c, d in holes])
    seed = len(name) * 3.7 + face
    def put(t, d, z): return (t, face + out * d, z) if along == 0 else (face + out * d, t, z)
    def off(t, z):
        d = noise.noise(Vector((t * 1.1, z * 1.1, seed))) * wear + noise.noise(Vector((t * 4, z * 4, seed))) * wear * .35
        edge = any(abs(t - q) < 1e-6 and c - 1e-6 <= z <= e + 1e-6 for a, b, c, e in holes for q in (a, b)) or any(abs(z - q) < 1e-6 and a - 1e-6 <= t <= b + 1e-6 for a, b, c, e in holes for q in (c, e) if 0 < q < high)
        return d + (.009 if edge else 0)
    v = [put(t, off(t, z), z) for z in Z for t in T]
    hole = lambda t, z: any(a < t < b and c < z < e for a, b, c, e in holes)
    k = len(T)
    f = [(j * k + i, j * k + i + 1, (j + 1) * k + i + 1, (j + 1) * k + i) for j in range(len(Z) - 1) for i in range(k - 1) if not hole((T[i] + T[i + 1]) / 2, (Z[j] + Z[j + 1]) / 2)]
    for a, b, c, e in holes:                               # the thickness of the wall within the opening
        loop = [(a, z) for z in Z if c - 1e-6 <= z <= e + 1e-6] + [(t, e) for t in T if a + 1e-6 < t < b - 1e-6] + [(b, z) for z in reversed(Z) if c - 1e-6 <= z <= e + 1e-6]
        if c > 0: loop += [(t, c) for t in reversed(T) if a + 1e-6 < t < b - 1e-6] + [loop[0]]
        ring = None
        for q in (0, .024, .10, .22, .36, .50, deep) if deep > .1 else ():
            base = len(v)
            for t, z in loop:
                w = 0 if q else .0
                s = .010 if q >= .024 else 0               # past the rubbed edge the reveal stands a finger's breadth inside
                v.append(put(t, off(t, z) if q == 0 else q + .009, z))
            if ring is not None: f += [(ring + i, ring + i + 1, base + i + 1, base + i) for i in range(len(loop) - 1)]
            ring = base
    o = mesh(name, v, f, plaster)
    bm = bmesh.new(); bm.from_mesh(o.data)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    ref = next(q for q in bm.faces if abs(q.normal[1 - along]) > .9)
    if ref.normal[1 - along] * out > 0: bmesh.ops.reverse_faces(bm, faces=bm.faces)
    bm.to_mesh(o.data); bm.free(); o.data.shade_smooth()
    return o


W3 = lambda q: [(a, b, Z0, Z1) for a, b in q]
HALLS += [wall('wall', XW, 1, -1, YR - .1, YB + .1, H, [(.62, 1.72, 0, Z1)] + W3(wins[1:])), wall('rear', YR, 0, -1, XW - .1, XE + .1, H, W3([(1.21, 2.31), (6.01, 7.11)])),
          wall('side', XE, 1, 1, YR - .1, YB + .1, H, W3([(-.46, .64), (6.04, 7.14)])), wall('far', YB, 0, 1, XW - .1, XE + .1, H, [(SX - SW / 2, SX + SW / 2, 0, SH)], .4)]
wall('wall2', XW, 1, -1, SY0 - .1, SY1 + .1, 2.95, []); wall('side2', SE, 1, 1, SY0 - .1, SY1 + .1, 2.95, []); wall('front2', SY1, 0, 1, XW - .1, SE + .1, 2.95, W3([(.75, 1.85)]))
wall('back2', SY0, 0, -1, XW - .1, SE + .1, 2.95, [(SX - SW / 2, SX + SW / 2, 0, SH)], 0)
# split birch: its faces to the air
for o in bpy.data.objects:
    if o.name.split('.')[0] == 'log':
        bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(o.data); bm.free()
# the panes: thin glass before the picture of the yard (yard.py), which keeps its place in the baking alone
for o in [o for o in bpy.data.objects if o.name.split('.')[0] == 'yard']:
    o['hid'] = 1
    o.visible_shadow = False                              # the low sun comes through it
glassy = bpy.data.materials.new('pane')
def pane(at, along, face, out):
    q = [(face + out * .43, at + t, z) if along else (at + t, face + out * .43, z) for t, z in ((-.55, Z0), (.55, Z0), (.55, Z1), (-.55, Z1))]
    e = -1 if (along == 0) == (out > 0) else 1
    o = mesh('pane', q, [(0, 1, 2, 3)], glassy, 'yard', uv=lambda c: (.5 + ((c.y if along else c.x) - at) / 1.1, (c.z - Z0) / (Z1 - Z0)))
    for k in ('camera', 'diffuse', 'glossy', 'transmission', 'shadow'): setattr(o, 'visible_' + k, False)
for a, b in wins: pane((a + b) / 2, 1, XW, -1)
for a in (1.76, 6.56): pane(a, 0, YR, -1)
for a in (.09, 6.59): pane(a, 1, XE, 1)
pane(1.30, 0, SY1, 1)
# the low sun of a late winter morning through the study's window, "to the sunny side": a cone no wider than that window
sun = bpy.data.lights.new('daysun', 'SPOT')
far2 = 60
sun.energy, sun.color, sun.shadow_soft_size, sun.spot_size, sun.spot_blend = float(os.environ.get('SUN', 7e5)), (1., .80, .58), .28, 2 * math.atan(1.5 / far2), .05
sun.use_custom_distance = False
so = bpy.data.objects.new('daysun', sun)
AIM, az, up = Vector((1.30, SY1 + .3, 2.02)), math.radians(33), math.radians(19)
so.location = AIM + Vector((-math.sin(az) * math.cos(up), math.cos(az) * math.cos(up), math.sin(up))) * far2
so.rotation_euler = (AIM - so.location).to_track_quat('-Z', 'Y').to_euler()
link(so, 'light')
for o in set(bpy.data.objects) - BEFORE - set(HALLS):        # maps of their own, set c (bake.py): the hall's keep their sharpness
    o['bag'] = 'c'
