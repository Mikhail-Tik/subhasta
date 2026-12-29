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
    # sits deep in the drift, wrapped to the chin, each hand pushed into the other sleeve; his face is open and he looks at the way they tread
    'pushkin': dict(turns={'spine05': [((1, 0, 0), -9)], 'spine04': [((1, 0, 0), 5)], 'spine03': [((1, 0, 0), 8)], 'spine02': [((1, 0, 0), 7)], 'spine01': [((1, 0, 0), 3)],
                           'neck01': [((0, 0, 1), -4), ((1, 0, 0), 2)], 'neck02': [((0, 0, 1), -5)], 'head': [((0, 0, 1), -8), ((1, 0, 0), -3), ((0, 1, 0), 3)]},
                    aims={**arm('R', (-.27, -.40, -.87), (.80, -.58, .10), (.95, -.25, .08), 0, 20), **arm('L', (.30, -.44, -.85), (-.80, -.60, .02), (-.95, -.25, -.02), 0, 0),
                          **leg('R', (-.20, -.955, -.10), (-.05, -.42, -.90), (-.30, -.90, -.25)), **leg('L', (.27, -.94, -.02), (.06, -.60, -.80), (.32, -.90, -.10))}),
    # treads the snow down. He is baked standing on both feet with slack knees; the steps are the page's (src/duel/tread.ts)
    'dantes': dict(turns={'spine05': [((1, 0, 0), 3)], 'spine03': [((1, 0, 0), 5)], 'spine02': [((1, 0, 0), 4)], 'neck01': [((1, 0, 0), 5)], 'neck02': [((1, 0, 0), 4)], 'head': [((1, 0, 0), 5), ((0, 0, 1), -5)]},
                   aims={**arm('R', (-.40, .04, -.90), (-.26, -.50, -.82), (-.2, -.6, -.75)), **arm('L', (.42, .02, -.90), (.30, -.52, -.80), (.24, -.62, -.72)),
                         **leg('L', (.06, -.17, -.98), (.02, .10, -.99), (.22, -.96, -.12)), **leg('R', (-.07, -.20, -.97), (-.02, .08, -.99), (-.24, -.95, -.12))}),
    # the viewer. The right arm hangs free, the left lies in its sling: a ball had broken the bone at Brailov (the court's file, p. 152)
    'danzas': dict(turns={'spine03': [((1, 0, 0), 3)]},
                   aims={**arm('R', (-.24, -.03, -.97), (-.13, -.30, -.94), (-.1, -.35, -.93)), **arm('L', (.20, -.16, -.96), (-.76, -.62, .17), (-.90, -.40, .12)),
                         **leg('L', (.05, -.06, -.99), (.02, .04, -1), (.22, -.96, -.12)), **leg('R', (-.05, -.06, -.99), (-.02, .04, -1), (-.22, -.96, -.12))}),
    # his coat already lies on the snow; one hand keeps the hat on in the wind, the other has closed the frock coat; he looks up at how much light is left
    'darchiac': dict(turns={'spine05': [((1, 0, 0), -2)], 'spine03': [((0, 1, 0), 3)], 'spine02': [((1, 0, 0), -3), ((0, 1, 0), 3)], 'clavicle.R': [((0, 1, 0), 16)], 'neck01': [((0, 0, 1), 12)], 'head': [((1, 0, 0), -8), ((0, 0, 1), 16), ((0, 1, 0), -4)]},
                     aims={**arm('R', (-.80, -.30, .30), (.40, -.42, .82), (.75, -.1, .60)), **arm('L', (.34, -.05, -.93), (-.62, -.70, .12), (-.9, -.42, .05)),
                           **leg('L', (.13, -.12, -.98), (.05, .06, -1), (.35, -.92, -.12)), **leg('R', (-.10, .10, -.99), (-.06, .14, -.99), (-.30, -.94, -.12))}),
}
