import{t as e}from"./rolldown-runtime-DK3Fl9T5.js";import{r as t}from"./three-CTLxo5um.js";import{B as n,Dt as r,Ot as i,Ut as a,rt as o}from"./index-DF_1x_MO.js";import{Lt as s,Rt as c}from"./timemachine-CMPFia7w.js";var l=e({warmSkin:()=>g}),u=1,d=.9,f=.64,p=Promise.resolve(),m=null;function h(){if(m)return m;let e=(e,t,n)=>{let r=new o(new Uint8Array([e,t,n,255]),1,1);return r.needsUpdate=!0,r},l={uSkinTone:{value:e(128,128,128)},uSkinBump:{value:e(128,128,255)},uSkinK:{value:new r(u,d,f,1)}};if(m=l,typeof document<`u`){let e=e=>(e.colorSpace=``,e.anisotropy=4,e.wrapS=e.wrapT=a,e),r=typeof createImageBitmap==`function`?new t().setOptions({imageOrientation:`flipY`,premultiplyAlpha:`none`,colorSpaceConversion:`none`}):null,o=new n,u=(t,n)=>new Promise(a=>{r?r.load(t,t=>{let r=e(new i(t));r.flipY=!1,r.needsUpdate=!0,l[n].value=r,a()},void 0,()=>a()):o.load(t,t=>{l[n].value=e(t),a()},void 0,()=>a())});p=Promise.all([u(c,`uSkinTone`),u(s,`uSkinBump`)]).then(()=>void 0)}return l}function g(e){let t=h();p.then(()=>{e.initTexture(t.uSkinTone.value),setTimeout(()=>e.initTexture(t.uSkinBump.value),0)})}var _={pars:`attribute vec2 skinUv; attribute vec2 skinW; varying vec2 vSkinUv; varying vec2 vSkinW;`,main:`vSkinUv = skinUv; vSkinW = skinW;`},v={pars:`uniform sampler2D uSkinTone; uniform sampler2D uSkinBump; uniform vec4 uSkinK; varying vec2 vSkinUv; varying vec2 vSkinW;`,color:`float skW = vSkinW.x * uSkinK.w, skAge = smoothstep(.3, .95, vSkinW.y); vec2 skDx = dFdx(vSkinUv), skDy = dFdy(vSkinUv); vec3 skQ0 = dFdx(-vViewPosition), skQ1 = dFdy(-vViewPosition);
  if (skW > .001) {
    vec4 skT4 = textureGrad(uSkinTone, vSkinUv, skDx, skDy); float skA = textureGrad(uSkinBump, vSkinUv, skDx, skDy).a;
    diffuseColor.rgb *= mix(vec3(1.), skT4.rgb * 2., skW * uSkinK.x);
    float skE = skW * skAge, skSpot = clamp(1. - 2. * skA, 0., 1.), skVein = clamp(2. * skA - 1., 0., 1.);
    diffuseColor.rgb *= mix(vec3(1.), vec3(.8, .68, .58), skSpot * skE) * mix(vec3(1.), vec3(.84, .87, .98), .8 * skVein * skE) * (1. + .3 * min(0., skT4.a * 2. - 1.) * skE);
  }`,rough:`if (skW > .001) roughnessFactor = mix(roughnessFactor, uSkinK.z, skW);`,normal:`if (skW > .001) {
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
  }`};export{l as i,_ as n,h as r,v as t};