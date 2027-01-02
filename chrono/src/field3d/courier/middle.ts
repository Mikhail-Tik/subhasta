import { B, P, infantryman, teamHorse } from '../geometry';

// The road can be approached from either side. Use the field's detailed
// anatomy as a single instanced middle tier, without the army's pose shader.
// Extend only the ends of the *local* sleeves, trousers and stockings.
// On either side of a cuff the same continuous bend is applied in road.ts.
export function middle(mounted: boolean, detail: 'hero' | 'near' | 'far' = 'hero') {
  const source = mounted ? teamHorse(detail, 'cap') : infantryman(detail, 'kiver');
  const { position: p, bone, part } = source.attributes;
  for (let i = 0; i < p.count; i++) {
    const b = bone.getX(i), panel = part.getX(i);
    const y = p.getY(i), elbow = mounted ? 1.89 : 1.13;
    if (b === B.upperArmL || b === B.upperArmR)
      p.setY(i, y - .073 * Math.max(0, 1 - Math.abs(y - elbow) * 5));
    if (b === B.foreArmL || b === B.foreArmR)
      p.setY(i, y + .059 * Math.max(0, 1 - Math.abs(y - elbow) * 5));
    if (b === B.thighL || b === B.thighR) p.setY(i, y - .065 * Math.max(0, (.81 - y) / .28));
    if (b === B.shinL || b === B.shinR) p.setY(i, y + .048 * Math.max(0, (y - .23) / .23));
    if (!mounted && panel === P.boots && y < .45) {
      // Retain the ankle pinch and broaden the toe box and the calf.
      const side = Math.sign(p.getX(i)), axis = .095 * side;
      const toe = b === B.footL || b === B.footR;
      const calf = Math.max(0, 1 - Math.abs(y - .316) * 6);
      p.setX(i, axis + (p.getX(i) - axis) * (toe ? 1.18 : 1 + .17 * calf));
      p.setZ(i, p.getZ(i) * (toe ? 1.08 : 1 + .14 * calf) + .008 * calf);
      if (toe) p.setY(i, .003 + 1.12 * (y - .003));
    }
    if (b === B.musket && panel === P.steel && y > 1.4) {
      // The socket seats on the muzzle. Broaden the blade enough to cover
      // a pixel at the middle distance and keep it attached through the sway.
      p.setX(i, p.getX(i) * 1.42);
      if (p.getZ(i) < -.044) p.setZ(i, p.getZ(i) + .011);
    }
    if (b >= B.legFL && b <= B.legHRlow) {
      const high = b < B.legHL ? .455 : .556;
      if (b % 2 === 0) p.setY(i, y - .098 * Math.max(0, 1 - Math.abs(y - high) * 3.7));
      else p.setY(i, y + .07 * (y - .31) / .2);
    }
  }
  return source;
}
