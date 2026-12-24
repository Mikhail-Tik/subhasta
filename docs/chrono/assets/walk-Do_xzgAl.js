import{c as e,o as t,t as n}from"./geometry-D4E5fOB9.js";var r=1.16,i=.9;function a(e,t){let n=Math.abs(t),r=Math.sin((.93+.069*n)*e+n*2.7)*Math.sign(t);return r*Math.abs(r)*(.66+.34*Math.cos(.57*e+n))}function o(t,r=!1){for(let i of[-1,1]){let a=i<0?n.footL:n.footR;t.ell([i*.095,.042,-.033],[.045,.041,.108],a,e.boots,r?5:7,3)}}var s=`
float pelvisDip(float stride, float reach) {
 return stride * (.007 + .045 * stride * reach * reach);
}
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
 bool foot = b == ${n.footL}. || b == ${n.footR}.;
 if (!foot && (b < ${n.thighL}. || b > ${n.shinR}.)) return false;
 bool left = b == ${n.thighL}. || b == ${n.shinL}. || b == ${n.footL}.;
 float t = fract(cycle + (left ? 0. : .5));
 float swing = max(0., 2. * t - 1.);
 float bell = 4. * swing * (1. - swing);
 float lift = .068 * stride * bell * bell * (1.5 - swing);
 float travel = stride * (t - .25 - smoothstep(0., 1., swing));
 const float hip = ${t.hipL[1]}, knee = ${t.kneeL[1]}, ankle = ${t.ankleL[1]};
 if (foot) {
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
 bool thigh = b == ${n.thighL}. || b == ${n.thighR}.;
 vec2 axis = thigh ? upper : (target - a * upper) / l;
 mat2 turn = mat2(axis.x, axis.y, -axis.y, axis.x);
 p.yz = turn * (p.yz - vec2(thigh ? hip : knee, 0.)) + vec2(hip, 0.);
 if (!thigh) p.yz -= a * upper;
 n.yz = turn * n.yz;
 }
 return true;
}`,c=`
vec2 ik2(vec2 h, vec2 t, float L1, float L2, bool hock) {
 vec2 d = t - h;
 float D = clamp(length(d), abs(L1 - L2) + 1e-3, L1 + L2 - 1e-4);
 float phi = atan(1e-5 - d.y, -d.x);
 float b = PI - acos(clamp((L1 * L1 + L2 * L2 - D * D) / (2.0 * L1 * L2), -1.0, 1.0));
 float psi = acos(clamp((L1 * L1 + D * D - L2 * L2) / (2.0 * L1 * D), -1.0, 1.0));
 return hock ? vec2(phi - psi, phi - psi + b) : vec2(phi + psi, phi + psi - b);
}
vec2 foot(float s, float beta, float d, float lift) {
 if (s < beta) return vec2(-0.5 * d + (s / beta) * d, 0.0);
 float u = (s - beta) / (1.0 - beta), e = u * u * (3.0 - 2.0 * u);
 return vec2(0.5 * d - e * d, lift * sin(PI * u));
}
`;export{a,s as i,i as n,o,r,c as t};