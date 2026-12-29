"""How each stands or sits and what he does. Bones aim in the man's own frame: x his left, -y ahead of him, z up."""

def arm(side, up, fore, hand=None, tu=0, tf=0):
    s = side
    out = {f'upperarm01.{s}': (up, tu), f'upperarm02.{s}': up, f'lowerarm01.{s}': (fore, tf), f'lowerarm02.{s}': fore}
    out[f'wrist.{s}'] = hand or fore
    return out


def leg(side, up, low, toe):
    s = side
    return {f'upperleg01.{s}': up, f'upperleg02.{s}': up, f'lowerleg01.{s}': low, f'lowerleg02.{s}': low, f'foot.{s}': toe}


POSES = {
    # sits deep in the drift, wrapped to the chin; the right hand holds the collar, the left lies across; he looks along the way, past the work
    'pushkin': dict(turns={'spine05': [((1, 0, 0), -9)], 'spine04': [((1, 0, 0), 5)], 'spine03': [((1, 0, 0), 8)], 'spine02': [((1, 0, 0), 7)], 'spine01': [((1, 0, 0), 3)],
                           'clavicle.R': [((0, 1, 0), 5)], 'neck01': [((0, 0, 1), -8), ((1, 0, 0), 2)], 'neck02': [((0, 0, 1), -8)], 'head': [((0, 0, 1), -13), ((1, 0, 0), -9), ((0, 1, 0), 3)]},
                    aims={**arm('R', (-.42, -.42, -.80), (.60, -.38, .62), (.75, -.25, .45), 0, 40), **arm('L', (.40, -.34, -.85), (-.62, -.74, -.10), (-.8, -.6, -.1), 0, 0),
                          **leg('R', (-.20, -.955, -.10), (-.05, -.42, -.90), (-.30, -.90, -.25)), **leg('L', (.27, -.94, -.02), (.06, -.60, -.80), (.32, -.90, -.10))}),
    # treads the snow down: the weight on the left leg, the right heel lifted to stamp, eyes on his own feet, arms off the body for balance
    'dantes': dict(turns={'spine05': [((1, 0, 0), 4), ((0, 1, 0), -3)], 'spine03': [((1, 0, 0), 6)], 'spine02': [((1, 0, 0), 5), ((0, 0, 1), 5)], 'neck01': [((1, 0, 0), 10)], 'neck02': [((1, 0, 0), 8)], 'head': [((1, 0, 0), 14), ((0, 0, 1), -7)]},
                   aims={**arm('R', (-.40, .10, -.90), (-.30, -.52, -.80), (-.2, -.6, -.75)), **arm('L', (.50, -.16, -.85), (.42, -.62, -.66), (.3, -.7, -.62)),
                         **leg('L', (.07, -.05, -1), (.03, .06, -1), (.25, -.95, -.12)), **leg('R', (-.12, -.80, -.60), (-.04, .16, -.98), (-.16, -.93, -.32))}),
    # his coat already lies on the snow; one hand keeps the hat on in the wind, the other has closed the frock coat; he looks up at how much light is left
    'darchiac': dict(turns={'spine05': [((1, 0, 0), -2)], 'spine03': [((0, 1, 0), 3)], 'spine02': [((1, 0, 0), -3), ((0, 1, 0), 3)], 'clavicle.R': [((0, 1, 0), 16)], 'neck01': [((0, 0, 1), 12)], 'head': [((1, 0, 0), -8), ((0, 0, 1), 16), ((0, 1, 0), -4)]},
                     aims={**arm('R', (-.80, -.30, .30), (.40, -.42, .82), (.75, -.1, .60)), **arm('L', (.34, -.05, -.93), (-.62, -.70, .12), (-.9, -.42, .05)),
                           **leg('L', (.13, -.12, -.98), (.05, .06, -1), (.35, -.92, -.12)), **leg('R', (-.10, .10, -.99), (-.06, .14, -.99), (-.30, -.94, -.12))}),
}
