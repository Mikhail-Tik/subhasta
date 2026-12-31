"""What the room, its light and the page must agree about. The room: x to the right, y ahead, z up, metres; the windows are in the wall at +x."""
import math
import numpy as np

# Two o'clock and twenty-five minutes («Къ 2½ часамъ условія были выработаны», Shchegolev 1917, p. 143): 59.94 N, declination -15.0, 14:11 by the sun: 10.6 up, azimuth 212.
# Where the house of the embassy stood is not found yet: that its windows look south-west over a wide place is ours.
SUN_UP, SUN_AZ, WINDOWS = math.radians(10.6), math.radians(212.), math.radians(246.)                 # what the windows look to
a = SUN_AZ - WINDOWS                                                                                 # clockwise from +x seen from above
SUN = np.array([math.cos(a) * math.cos(SUN_UP), -math.sin(a) * math.cos(SUN_UP), math.sin(SUN_UP)])  # azimuth grows towards -y
W, D, H = 6.4, 5.6, 3.85                                                                             # x -3.2…3.2, y -1.9…3.7
X0, X1, Y0, Y1 = -3.2, 3.2, -1.9, 3.7
WIN = ((.35, 1.62), (2.05, 3.32))                                                                    # y of the two windows
SILL, HEAD = .62, 3.05
DESK = (.55, 1.30)                                                                                   # its middle
EYE = (-.28, -.42, 1.60)
