"""Continuous copper leads. Each segment is a cubic in mm with explicit
handles. The tabletop is z=0. The winding and terminal ends rise from it.
"""

RADIUS = 1.36
Z = RADIUS
POSTS = [(-40, 120), (28, 85)]
CABLES = [
    [(-141,-6,79), (-146,19,100), (-138,53,62), (-130,85,43),
     (-119,129,17), (-122,151,Z), (-105,155,Z),
     (-80,161,Z), (-76,129,Z), (-63,121,Z),
     (-51,114,Z), (-57,118,24), (*POSTS[0],24)],
    [(-18,-5,79), (-14,13,86), (-13,44,73), (-7,49,49),
     (-3,52,33), (-6,51,Z), (1,56,Z),
     (7,60,Z), (17,58,Z), (23,62,Z),
     (36,70,Z), (25,68,24), (*POSTS[1],24)]
]


def samples(control, n=40):
    # Non-negative Bernstein weights sum to one. The lowest control
    # point bounds the bottom of the whole swept tube, even between samples.
    assert len(control) % 3 == 1
    assert min(p[2] for p in control) >= RADIUS
    points = []
    for i in range(0,len(control)-1,3):
        for k in range(n):
            u = k/n
            weights = ((1-u)**3, 3*u*(1-u)**2, 3*u*u*(1-u), u**3)
            xyz = tuple(sum(w*c for w,c in zip(weights, axis))
                        for axis in zip(*control[i:i+4]))
            points.append((*xyz[:2], max(xyz[2], Z)))
    return points + [control[-1]]
