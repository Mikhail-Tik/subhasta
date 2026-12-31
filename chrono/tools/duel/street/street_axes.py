"""What the scene, the light and the page must agree about: the sun, where the sleigh stands, where the viewer stands, what moves."""
import math
import numpy as np
from web import rot, sm

# the sun: 59.94 N, declination -15.0; «27 Генваря в 1-м пополудни» (Danzas to the court, 1900, p. 98-99): a quarter to one by the clock, half an hour past the
# true noon (the clock runs 14 minutes ahead in February): 14.8 degrees up, azimuth 188; the bridge looks to azimuth 86 (it is laid on the street that ends at the cathedral of the Transfiguration)
SUN_UP, SUN_AZ, AXIS = math.radians(14.8), math.radians(188.), math.radians(86.)
SUN = np.array([math.sin(SUN_AZ - AXIS) * math.cos(SUN_UP), math.cos(SUN_AZ - AXIS) * math.cos(SUN_UP), math.sin(SUN_UP)])
SLEIGH, SLEIGH_TURN, HORSE = (1.75, -8.4), .06, (0, 3.05, 0)
OWN_BACK = True                                                                     # own.py's figure looks to -y; here he looks to +y
EYE = (4.70, -12.0, 1.60)


def moves(group, V, K):
    """1 goes with the horse's head, -1 with its tail"""
    if group != 'horse':
        return np.zeros(len(V))
    q = (V - [*SLEIGH, 0]) @ rot(SLEIGH_TURN) - HORSE                                # its own axes: it looks to +y
    head = sm(.52, 1.0, q[:, 1]) * sm(1.0, 1.25, q[:, 2])
    tail = sm(-.80, -.92, q[:, 1]) * sm(1.30, .60, q[:, 2]) * (K == 8)
    return head - tail
