import{t as e}from"./rolldown-runtime-DK3Fl9T5.js";import{r as t}from"./three-Bov6R-17.js";import{H as n,Jt as r,Mt as i,Nt as a,at as o}from"./index-CTHQgxl5.js";import{Kt as s,qt as c}from"./timemachine-hBbI-NBi.js";var l=e({warmSkin:()=>_}),u=1,d=.9,f=.64,p=Promise.resolve(),m=()=>(g(),p),h=null;function g(){if(h)return h;let e=(e,t,n)=>{let r=new o(new Uint8Array([e,t,n,255]),1,1);return r.needsUpdate=!0,r},l={uSkinTone:{value:e(128,128,128)},uSkinBump:{value:e(128,128,255)},uSkinK:{value:new i(u,d,f,1)}};if(h=l,typeof document<`u`){let e=e=>(e.colorSpace=``,e.anisotropy=4,e.wrapS=e.wrapT=r,e),i=typeof createImageBitmap==`function`?new t().setOptions({imageOrientation:`flipY`,premultiplyAlpha:`none`,colorSpaceConversion:`none`}):null,o=new n,u=(t,n)=>new Promise(r=>{i?i.load(t,t=>{let i=e(new a(t));i.flipY=!1,i.needsUpdate=!0,l[n].value=i,r()},void 0,()=>r()):o.load(t,t=>{l[n].value=e(t),r()},void 0,()=>r())});p=Promise.all([u(c,`uSkinTone`),u(s,`uSkinBump`)]).then(()=>void 0)}return l}function _(e){let t=g();p.then(()=>{e.initTexture(t.uSkinTone.value),setTimeout(()=>e.initTexture(t.uSkinBump.value),0)})}var v={pars:`attribute vec2 skinUv; attribute vec2 skinW; varying vec2 vSkinUv; varying vec2 vSkinW;`,main:`vSkinUv = skinUv; vSkinW = skinW;`},y={pars:`uniform sampler2D uSkinTone; uniform sampler2D uSkinBump; uniform vec4 uSkinK; varying vec2 vSkinUv; varying vec2 vSkinW;`,color:`float skW = vSkinW.x * uSkinK.w, skPox = step(1.5, vSkinW.y), skAge = smoothstep(.3, .95, vSkinW.y - 2. * skPox); vec2 skDx = dFdx(vSkinUv), skDy = dFdy(vSkinUv); vec3 skQ0 = dFdx(-vViewPosition), skQ1 = dFdy(-vViewPosition);
  if (skW > .001) {
    vec4 skT4 = textureGrad(uSkinTone, vSkinUv, skDx, skDy); float skA = textureGrad(uSkinBump, vSkinUv, skDx, skDy).a;
    diffuseColor.rgb *= mix(vec3(1.), skT4.rgb * 2., skW * uSkinK.x);
    float skE = skW * skAge, skSpot = clamp(1. - 2. * skA, 0., 1.), skVein = clamp(2. * skA - 1., 0., 1.);
    diffuseColor.rgb *= mix(vec3(1.), vec3(.8, .68, .58), skSpot * skE) * mix(vec3(1.), vec3(.84, .87, .98), .8 * skVein * skE) * (1. + .3 * min(0., skT4.a * 2. - 1.) * skE);
    /* P-17: the pocks of the smallpox on a pockmarked face (skinW.y over 2, heads.ts): shallow pits of 1.5 to 3 mm, scattered over a grid of
       4 mm, darker in their hollow and with a paler rim, thickest on the cheeks and the nose; the painting's freckles alone, made stronger,
       read as a rash or as dirt, not as scars */
    if (skPox > .5 && vRest.z < -.04) {
      float skPk = min(1., skW) * (.55 + .45 * exp(-pow((abs(vRest.x) - .03) / .03, 2.))), skBest = 9.;
      vec2 skP = vRest.xy / .0042, skC = floor(skP), skF = fract(skP);
      for (int i = -1; i <= 1; i++) for (int j = -1; j <= 1; j++) {
        vec2 d = vec2(float(i), float(j)), h = fract(sin(vec2(dot(skC + d, vec2(127.1, 311.7)), dot(skC + d, vec2(269.5, 183.3)))) * 43758.5453);
        if (h.x < .35) continue;
        skBest = min(skBest, length(d + h - skF) / (.55 + .5 * h.y));
      }
      float skPit = 1. - smoothstep(.2, .34, skBest), skRim = smoothstep(.24, .34, skBest) - smoothstep(.34, .48, skBest);
      diffuseColor.rgb *= 1. - skPk * (.16 * skPit - .05 * skRim);
    }
  }`,rough:`if (skW > .001) roughnessFactor = mix(roughnessFactor, uSkinK.z, min(skW, 1.));`,normal:`if (skW > .001) {
    /* (and a third as deep down the neck and over the jaw at the sides: the painting is drawn out there, and its pores, taken as a relief,
       read under a light from the side as notches; the lines of the years across the neck stay as they are) */
    float skNeck = max(1. - smoothstep(1.488, 1.528, vRest.y), smoothstep(.034, .056, abs(vRest.x)) * (1. - smoothstep(1.53, 1.562, vRest.y)));
    vec3 skN = textureGrad(uSkinBump, vSkinUv, skDx, skDy).xyz * 2. - 1.; skN.xy *= uSkinK.y * skW * (.5 + .5 * skAge) * (1. - .67 * skNeck);
    /* (the lines of the years: their relief's slope on the sheet, a texel each way) */
    if (skAge > .001) {
      vec2 skPx = 1. / vec2(textureSize(uSkinTone, 0)); float skH = textureGrad(uSkinTone, vSkinUv, skDx, skDy).a;
      vec2 skG = vec2(textureGrad(uSkinTone, vSkinUv + vec2(skPx.x, 0.), skDx, skDy).a - skH, textureGrad(uSkinTone, vSkinUv + vec2(0., skPx.y), skDx, skDy).a - skH);
      skN.xy -= skG * 3.5 * skW * skAge;
    }
    vec3 q1p = cross(skQ1, normal), q0p = cross(normal, skQ0);
    vec3 skT = q1p * skDx.x + q0p * skDy.x, skB = q1p * skDx.y + q0p * skDy.y;
    float skDet = max(dot(skT, skT), dot(skB, skB)), skS = skDet == 0. ? 0. : inversesqrt(skDet);
    normal = normalize(skT * (skN.x * skS) + skB * (skN.y * skS) + normal * skN.z);
  }`};export{l as a,g as i,v as n,m as r,y as t};