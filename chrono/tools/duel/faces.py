"""The four men's builds and faces: MakeHuman's own targets weighed by eye against the portraits in briefs/duel (Pushkin: the death mask
in Shchegolev 1917, p. 13, and Thomas Wright's engraving of 1837; Dantes: the portrait at p. 64 of the same book; d'Archiac: no portrait
could be opened, so his face is a reconstruction and must say so)."""

PEOPLE = {
    'pushkin': dict(age=37, weight=-.35, muscle=.45, height=1.66, face={
        'head/head-oval': .45, 'head/head-scale-horiz-decr': .15, 'head/head-fat-decr': .55, 'head/head-age-incr': .45, 'head/head-scale-vert-incr': .0,
        'forehead/forehead-scale-vert-incr': .1, 'forehead/forehead-nubian-incr': .2, 'forehead/forehead-temple-decr': .25,
        'nose/nose-scale-vert-incr': .24, 'nose/nose-point-down': .32, 'nose/nose-scale-depth-incr': .05, 'nose/nose-curve-convex': .12, 'nose/nose-base-down': .15,
        'nose/nose-width1-decr': .10, 'nose/nose-flaring-incr': .30, 'nose/nose-greek-incr': .15, 'nose/nose-septumangle-incr': .25,
        'mouth/mouth-lowerlip-volume-incr': .7, 'mouth/mouth-lowerlip-height-incr': .45, 'mouth/mouth-upperlip-volume-incr': .55, 'mouth/mouth-upperlip-height-incr': .35, 'mouth/mouth-scale-horiz-incr': .12,
        'mouth/mouth-trans-forward': .35, 'mouth/mouth-cupidsbow-incr': .45, 'mouth/mouth-philtrum-volume-incr': .35, 'mouth/mouth-trans-down': .10, 'mouth/mouth-angles-down': .05,
        'chin/chin-prominent-incr': .10, 'chin/chin-width-decr': .35, 'chin/chin-triangle': .45, 'chin/chin-bones-decr': .45, 'chin/chin-height-decr': .1,
        '*/cheek/cheek-bones-incr': .45, '*/cheek/cheek-volume-decr': .5, '*/cheek/cheek-inner-decr': .1,
        '*/eyes/eye-scale-incr': .6, '*/eyes/eye-height2-incr': .55, 'expression/units/caucasian/eye-left-opened-up': .55, 'expression/units/caucasian/eye-right-opened-up': .5, '*/eyes/eye-push1-out': .10, '*/eyes/eye-trans-out': .10, '*/eyes/eye-bag-incr': .30, '*/eyes/eye-corner2-down': .2,
        'eyebrows/eyebrows-trans-up': .10, 'eyebrows/eyebrows-trans-forward': .25, 'eyebrows/eyebrows-angle-down': .15, 'asym/asym-brown-1-l': .3, 'asym/asym-mouth-1-r': .25, 'neck/neck-scale-vert-decr': .2}),
    'dantes': dict(age=25, weight=.05, muscle=.72, height=1.80, face={
        'head/head-oval': .3, 'head/head-square': .2, 'chin/chin-width-incr': .1, 'chin/chin-cleft-incr': .25, 'chin/chin-prominent-incr': .15,
        'nose/nose-scale-vert-incr': .2, 'nose/nose-width2-decr': .3, 'nose/nose-greek-incr': .3, 'nose/nose-point-up': .05, 'nose/nose-point-width-decr': .2,
        'mouth/mouth-scale-horiz-decr': .2, 'mouth/mouth-angles-up': .18, 'mouth/mouth-lowerlip-volume-incr': .3, 'mouth/mouth-cupidsbow-incr': .3,
        '*/eyes/eye-eyefold-down': .3, '*/eyes/eye-corner2-down': .15, '*/cheek/cheek-volume-incr': .25, 'eyebrows/eyebrows-angle-up': .3, 'asym/asym-brown-1-r': .3}),
    'danzas': dict(age=36, weight=.12, muscle=.55, height=1.80, face={}),                  # the viewer: his face is never seen; his height is a guess
    'darchiac': dict(age=30, weight=-.35, muscle=.42, height=1.74, face={
        'head/head-invertedtriangular': .35, 'head/head-scale-horiz-decr': .35, 'head/head-fat-decr': .5, 'chin/chin-height-incr': .35, 'chin/chin-width-decr': .3,
        'nose/nose-scale-vert-incr': .35, 'nose/nose-hump-incr': .45, 'nose/nose-width2-decr': .4, 'nose/nose-scale-depth-incr': .3, 'nose/nose-width3-decr': .3,
        'mouth/mouth-lowerlip-volume-decr': .3, 'mouth/mouth-angles-up': .12, 'mouth/mouth-upperlip-volume-decr': .5, 'mouth/mouth-scale-horiz-incr': .15,
        '*/eyes/eye-trans-in': .15, '*/eyes/eye-eyefold-down': .35, '*/cheek/cheek-bones-incr': .4, '*/cheek/cheek-volume-decr': .3,
        'forehead/forehead-scale-vert-incr': .35, 'eyebrows/eyebrows-trans-down': .25, 'asym/asym-jaw-1-l': .4}),
}
