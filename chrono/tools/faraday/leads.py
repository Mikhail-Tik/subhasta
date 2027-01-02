"""Continuous copper leads. Each segment is a cubic in mm with explicit
handles. The tabletop is z=0. The winding and terminal ends rise from it.
"""

RADIUS = 1.36
Z = RADIUS
POSTS = [(-45, 137), (4, 86)]
CABLES = [
    [(-141,-6,79), (-146,19,100), (-138,53,62), (-130,85,43),
     (-119,129,17), (-122,151,Z), (-105,155,Z),
     (-81,161,Z), (-78,143,Z), (-66,139,Z),
     (-54,135,Z), (-60,135,24), (*POSTS[0],24)],
    [(-18,-5,79), (-11,12,86), (-16,44,72), (-24,70,40),
     (-29,86,21), (-34,93,Z), (-27,91,Z),
     (-20,89,Z), (-17,88,Z), (-12,86,Z),
     (-3,82,Z), (-9,82,24), (*POSTS[1],24)]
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
