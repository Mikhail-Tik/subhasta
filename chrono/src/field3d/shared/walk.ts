import { B, type Builder, JOINT, P } from '../geometry';

/** Local metres covered between two contacts of the same foot. */
export const STRIDE = 1.16;
export const SKIRT_STRIDE = .90;

/** Ankle-length skirts cover the legs. Model only the shoes below the hem
 * so a swinging knee cannot come through the cloth or the apron. */
export function skirtShoes(b: Builder, far = false): void {
  for (const side of [-1, 1]) {
    const foot = side < 0 ? B.footL : B.footR;
    b.ell([side*.095,.042,-.033], [.045,.041,.108], foot, P.boots, far ? 5 : 7, 3);
  }
}

/** All three street casts use the same leg lengths and face local −Z.
 * The planted foot tracks the pavement at the actor's speed. During recovery
 * it swings through with continuous velocity. Solve the knee from the ankle
 * target once per vertex, with no bone textures or additional draw passes. */
export const WALK_GLSL = /* glsl */ `
float pelvisDip(float stride, float reach) {
  return stride * (.007 + .045 * stride * reach * reach);
}

bool stepLeg(inout vec3 p, inout vec3 n, float b, float cycle, float stride, float dip) {
  bool foot = b == ${B.footL}. || b == ${B.footR}.;
  if (!foot && (b < ${B.thighL}. || b > ${B.shinR}.)) return false;
  bool left = b == ${B.thighL}. || b == ${B.shinL}. || b == ${B.footL}.;
  float t = fract(cycle + (left ? 0. : .5));
  float swing = max(0., 2. * t - 1.);
  float bell = 4. * swing * (1. - swing);
  float lift = .072 * stride * bell * bell;
  float travel = stride * (t - .25 - smoothstep(0., 1., swing));
  const float hip = ${JOINT.hipL[1]}, knee = ${JOINT.kneeL[1]}, ankle = ${JOINT.ankleL[1]};
  if (foot) {
    // A level sole through contact and a short toe-off while the heel lifts.
    float toe = -.29 * bell * bell * (1. - swing);
    mat2 turn = mat2(cos(toe), sin(toe), -sin(toe), cos(toe));
    p.yz = turn * (p.yz - vec2(ankle, 0.)) + vec2(ankle + lift + dip, travel);
    n.yz = turn * n.yz;
  } else {
    const float a = hip - knee, l = knee - ankle;
    vec2 target = vec2(a + l - lift - dip, -travel);
    float d2 = dot(target, target);
    float q = (d2 + a*a - l*l) / (2. * a * d2);
    vec2 upper = q * target + sqrt(max(0., 1. / d2 - q*q)) * vec2(-target.y, target.x);
    bool thigh = b == ${B.thighL}. || b == ${B.thighR}.;
    vec2 axis = thigh ? upper : (target - a * upper) / l;
    mat2 turn = mat2(axis.x, axis.y, -axis.y, axis.x);
    p.yz = turn * (p.yz - vec2(thigh ? hip : knee, 0.)) + vec2(hip, 0.);
    if (!thigh) p.yz -= a * upper;
    n.yz = turn * n.yz;
  }
  return true;
}`;
