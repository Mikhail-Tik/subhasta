"""tools/living/hands.py — H-52: the skin of the hands: their place on MakeHuman's skin sheets (Skins 02, CC0: MargaretToigo «Light Skin Male
Freckles», the colour; Mindfront «Aksel», the relief) cut out, the colour as a ratio about its own mean, so that each man keeps his own tone.
  python3 tools/living/hands.py <light.webp> <skinN.webp>   → src/field3d/living/hands.webp, hands-n.webp"""
import sys
import numpy as np
from PIL import Image
BOX = (.36, 0, .78, .21)
def cut(path):
    im = Image.open(path).convert('RGB'); W, H = im.size
    return im.crop((int(BOX[0] * W), int((1 - BOX[3]) * H), int(BOX[2] * W), H)).resize((860, 430), Image.LANCZOS)
a = np.asarray(cut(sys.argv[1]), np.float32) / 255; back = a[200:300, 190:330].reshape(-1, 3).mean(0)
Image.fromarray((np.clip(a / back * .5, 0, 1) * 255 + .5).astype(np.uint8)).save('src/field3d/living/hands.webp', quality=88)
cut(sys.argv[2]).save('src/field3d/living/hands-n.webp', quality=88)
