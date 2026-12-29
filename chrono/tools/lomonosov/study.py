"""The study before the hall's far wall, and the wooden things of the hall. Run from bench.py, with its names.

What the sources give (briefs/lomonosov-komnata-istochniki.md of the project): the study stood by the front of the house and had a window of its own
"to the garden, on the sunny side"; the plan of 1748 names it for writing down trials, for small instruments and for books. Its size, the
place of its door, the shelf, the desk are ours. The tub, the black board, the steps are of the museum's model of the laboratory."""
BEFORE = set(bpy.data.objects)
SY0, SY1, SE = YB + .4, YB + 2.75, 4.75       # from the back of the wall to the front of the house; the wall towards the store
FLOOR2 = (XW + SE) / 2, (SY0 + SY1) / 2
box('floor', (SE - XW + .1, SY1 - SY0 + .5, .1), (FLOOR2[0], FLOOR2[1] - .2, -.05), floor, bevel=0, cuts=3)
box('ceil', (SE - XW + .2, SY1 - SY0 + .2, .1), (FLOOR2[0], FLOOR2[1], 2.95), plaster, bevel=0, cuts=4, wear=.006)
box('side2', (.2, SY1 - SY0 + .2, 2.95), (SE + .1, FLOOR2[1], 1.475), plaster, bevel=0, cuts=5, wear=.008)
# the front wall, with the window of the study to the garden
pierced('front2', SY1, 0, [(.75, 1.85)], (XW - .1, SE + .1))
# the window wall goes on past the partition
box('wall', (.6, SY1 - SY0 + .7, 2.95), (XW - .3, FLOOR2[1] + .1, 1.475), plaster, bevel=.012, cuts=5, wear=.006)
# the doorway's lining, and the leaf of the door swung into the study
for e in (-1, 1):
    box('doorframe', (.09, .50, SH), (SX + e * (SW / 2 - .0), YB + .20, SH / 2), oak, bevel=.012, cuts=2, wear=.002)
box('doorframe', (SW + .18, .50, .09), (SX, YB + .20, SH + .02), oakX, bevel=.012, cuts=2, wear=.002)
box('threshold', (SW, .44, .03), (SX, YB + .20, .012), oakX, bevel=.01, cuts=2, wear=.002)
HINGE = Vector((SX - SW / 2 + .05, SY0 + .03, 0))
for i in range(4):
    a = math.radians(102)
    d = .12 + i * .215
    box('door2', (.212, .05, 1.98), HINGE + Vector((math.cos(a) * d, math.sin(a) * d, 1.01)), plankZ, (0, 0, 102), .006, .003, 3)
for z in (.40, 1.60):
    a = math.radians(102)
    box('strap', (.74, .012, .05), HINGE + Vector((math.cos(a) * .42 + .031 * math.cos(math.radians(12)), math.sin(a) * .42 + .031 * math.sin(math.radians(12)), z)), iron, (0, 0, 102), .004)
# the shelf of books on the front wall, straight before whoever looks in from the hall
BX, BY = 3.62, SY1 - .16
for z in (1.02, 1.42, 1.84):
    box('bookshelf', (1.24, .26, .028), (BX, BY, z), oakX, bevel=.004, cuts=3, wear=.002)
for e in (-1, 1):
    box('bookshelf', (.030, .27, 1.12), (BX + e * .63, BY, 1.46), oak, bevel=.004, cuts=3, wear=.002)
# what he had bought in Marburg or leans on in his own works (the brief, section 5); quartos and octavos, their bindings are ours
SHELF = [(.160, .205, .052, calf, 5, 'boerhaave'), (.155, .200, .040, vellum, 4, 'stahl'), (.110, .172, .030, calf2, 4, 'teichmeyer'), (.108, .170, .034, calf, 4, 'stabel'), (.110, .175, .036, vellum, 4, 'wolff'),
         (.108, .172, .058, calf, 5, 'henckel'), (.107, .168, .044, calf2, 4, 'kunckel'), (.096, .160, .022, vellum, 3, 'boyle'), (.160, .202, .030, calf, 5, 'hoffmann'), (.190, .245, .048, calf2, 5, 'commentarii')]
x = BX - .50
BOOKS = {}
for i, (w, d, h, m, n, name) in enumerate(SHELF):
    book(w, d, h, (x + h / 2, BY - .11 + w / 2 + R.gauss(0, .004), 1.434 + d / 2), 90, m, n, up=True)
    BOOKS[name] = [round(x + h / 2, 4), round(BY - .11, 4), round(1.434 + d / 2, 4)]
    x += h + .004 + (.05 if i == 4 else 0)
# small instruments and papers on the other boards
for i in range(5):
    lathe('jar', rounded([(0, 0), (.036, 0), (.038, .05), (.022, .072), (.024, .08), (0, .08)]), R.choice((clay, enamel)), (BX - .45 + i * .15 + R.gauss(0, .02), BY - .02, 1.034), seg=24)
for i in range(3):
    box('packet', (.22, .16, .030), (BX - .32 + i * .30, BY, 1.870), vellum, (0, 0, R.gauss(0, 7)), .003, .002, 3)
# his own papers beside the books: loose sheets in a heap, two stitched notebooks on them, one slipped askew
for i in range(9):
    box('packet', (.21, .17, .0045), (BX + .34 + R.gauss(0, .006), BY + .01 + R.gauss(0, .004), 1.4365 + i * .0050), vellum, (0, 0, R.gauss(0, 3)), .001, .0012, 3)
box('packet', (.20, .16, .012), (BX + .335, BY + .005, 1.4365 + .0525), calf2, (0, 0, 5), .003, .001, 3)
box('packet', (.19, .155, .010), (BX + .345, BY - .006, 1.4365 + .0640), vellum, (0, 0, -9), .003, .001, 3)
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
for o in set(bpy.data.objects) - BEFORE:        # maps of their own, set c (bake.py): the hall's keep their sharpness
    o['bag'] = 'c'
