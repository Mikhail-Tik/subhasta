import { B, type Builder, JOINT, P } from '../geometry';

/** Local metres covered between two contacts of the same foot. */
export const STRIDE = 1.16;
export const SKIRT_STRIDE = .90;

/** Members of a pair share a clock and take turns. The listener answers
 * with a nod after the speaking hand has started to come down. */
export function exchange(t: number, pair: number): number {
  const key = Math.abs(pair);
  const cue = Math.sin((.93 + .069 * key) * t + key * 2.7) * Math.sign(pair);
  return cue * Math.abs(cue) * (.66 + .34 * Math.cos(.57 * t + key));
}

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

// Leg contact leads the hip; shoulders rotate the other way a moment later.
// Transfer weight to the planted foot. Let the chest rise without raising
// the heels or sliding the legs laterally across the pavement.
void balanceBody(inout vec3 p, inout vec3 n, vec2 beat, float breath, float rest, float lean) {
  float body = smoothstep(.28,.9,p.y), chest = smoothstep(.92,1.37,p.y);
  float yaw = body * mix(.093*beat.x+.013*beat.y,-.097*beat.x-.033*beat.y,chest);
  float roll = body * mix(.049*beat.y,-.031*beat.y+.009*breath,chest);
  mat2 twist = mat2(1.,yaw,-yaw,1.), bank = mat2(1.,roll,-roll,1.);
  p.xz = twist*p.xz;
  n.xz = twist*n.xz;
  p.xy = bank*(p.xy-vec2(0.,.94))+vec2(0.,.94);
  n.xy = bank*n.xy;
  p.x += body*(rest-.034*beat.y);
  p.z += body*(p.y-.91)*lean-.006*breath*chest;
  p.y += chest*(.008*breath+.014*beat.x*beat.x);
}

bool stepLeg(inout vec3 p, inout vec3 n, float b, float cycle, float stride, float dip) {
  bool foot = b == ${B.footL}. || b == ${B.footR}.;
  if (!foot && (b < ${B.thighL}. || b > ${B.shinR}.)) return false;
  bool left = b == ${B.thighL}. || b == ${B.shinL}. || b == ${B.footL}.;
  float t = fract(cycle + (left ? 0. : .5));
  float swing = max(0., 2. * t - 1.);
  float bell = 4. * swing * (1. - swing);
  // Flex early in recovery, then extend the knee before heel strike.
  float lift = .068 * stride * bell * bell * (1.5 - swing);
  float travel = stride * (t - .25 - smoothstep(0., 1., swing));
  const float hip = ${JOINT.hipL[1]}, knee = ${JOINT.kneeL[1]}, ankle = ${JOINT.ankleL[1]};
  if (foot) {
    // A level sole through contact and a short toe-off while the heel lifts.
    float toe = .85 * bell * bell * (swing - .66);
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

/** Two bones from a joint to a target, and a foot in its stride: the legs of the field's men and horses (crowd.ts, life.ts). Wants `PI`. */
export const LIMB_GLSL = /* glsl */ `
/* two bones from a joint h to reach a target t, in the leg's plane (y up, z back; a positive turn swings the limb forward):
   the upper bone's turn from straight down, and the lower's from straight down; 'hock' bends the joint backwards (a horse's
   hind leg), else forwards (a man's knee, a horse's knee) */
vec2 ik2(vec2 h, vec2 t, float L1, float L2, bool hock) {
  vec2 d = t - h;
  float D = clamp(length(d), abs(L1 - L2) + 1e-3, L1 + L2 - 1e-4);
  /* never from an exact 0: some drivers turn atan(-0, x) half round, and the leg of a standing man went up beside his head */
  float phi = atan(1e-5 - d.y, -d.x);
  float b = PI - acos(clamp((L1 * L1 + L2 * L2 - D * D) / (2.0 * L1 * L2), -1.0, 1.0));
  float psi = acos(clamp((L1 * L1 + D * D - L2 * L2) / (2.0 * L1 * D), -1.0, 1.0));
  return hock ? vec2(phi - psi, phi - psi + b) : vec2(phi + psi, phi + psi - b);
}
/* a foot in its stride: s in 0..1 of the cycle, beta the share of the cycle on the ground, d the way the foot travels under
   the body while it bears, lift its height in the swing: (z under the hip, height) — planted, it slides back exactly as fast as
   the body goes forward */
vec2 foot(float s, float beta, float d, float lift) {
  if (s < beta) return vec2(-0.5 * d + (s / beta) * d, 0.0);
  float u = (s - beta) / (1.0 - beta), e = u * u * (3.0 - 2.0 * u);
  return vec2(0.5 * d - e * d, lift * sin(PI * u));
}
`;
