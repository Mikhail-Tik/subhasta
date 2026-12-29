import * as THREE from 'three';
import {Batch,solid} from './batch';

/** Wetness follows the cuff as the hand rises. Each patch uses local linen
 * coordinates, so dark threads and beads stay in place on the moving arm. */
export function dippedHand(parent:THREE.Group,palm:THREE.Mesh<THREE.BufferGeometry,THREE.MeshLambertMaterial>,
    sleeve:THREE.Mesh<THREE.BufferGeometry,THREE.MeshLambertMaterial>){
  const wet={value:0};
  for(const mesh of [palm,sleeve]){
    mesh.material.onBeforeCompile=s=>{
      s.uniforms.damp=wet;
      s.uniforms.cloth={value:Number(mesh===sleeve)};
      s.vertexShader='varying vec3 atHand,localHand;\n'+s.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        atHand=(modelMatrix*vec4(position,1.)).xyz;
        localHand=position;
      `);
      s.fragmentShader='varying vec3 atHand,localHand;uniform float damp,cloth;\n'+s.fragmentShader
        .replace('#include <color_fragment>',`
          #include <color_fragment>
          float rim=sin(localHand.x*82.+localHand.z*91.)*.029+sin(localHand.z*336.)*.008;
          float threads=sin(localHand.x*2450.+rim*.73)*sin(localHand.y*639.+localHand.z*1630.);
          float line=mix(1.,smoothstep(.584,.716,localHand.y+rim),cloth);
          float wet=max(damp*line,1.-smoothstep(-.082,-.037,atHand.y));
          diffuseColor.rgb*=mix(vec3(1.),mix(vec3(.93,.81,.76),vec3(.38,.44,.46),cloth),wet);
          diffuseColor.rgb*=1.+cloth*.085*threads;
        `)
        .replace('#include <opaque_fragment>',`
          vec3 V=normalize(vViewPosition);
          float f=pow(1.-max(0.,dot(normal,V)),3.);
          float sparkle=pow(max(0.,dot(normal,normalize(V+vec3(-.35,.58,.43)))),39.);
          outgoingLight+=wet*mix(1.,.093,cloth)*vec3(.93,.86,.68)*(.213*sparkle+.136*f);
          float depth=max(-.08-atHand.y,0.);
          float travel=cameraPosition.y<-.08?.36*length(vViewPosition):depth;
          outgoingLight=mix(vec3(.068,.066,.032),outgoingLight,exp(-4.*travel));
          #include <opaque_fragment>
        `);
    };
  }
  const seeds=new Batch(),p=palm.geometry.getAttribute('position'),n=palm.geometry.getAttribute('normal');
  // Place drops on the actual finger surface, slightly inside its tangent.
  for(let i=31;i<p.count;i+=47){
    if(p.getY(i)>-.018 || p.getY(i)<-.156)continue;
    const w=.00097+.00135*(.5+.5*Math.sin(3.7*i));
    const centre=new THREE.Vector3().fromBufferAttribute(p,i)
      .addScaledVector(new THREE.Vector3().fromBufferAttribute(n,i),w*.22);
    seeds.oval(centre.toArray(),[w,w*1.22,w],0xb3a88a,0,0,5);
    centre.x-=.31*w;centre.z-=.56*w;centre.y+=.36*w;
    seeds.oval(centre.toArray(),[w*.48,w*.51,w*.48],0xfff7de,0,0,4);
  }
  const drops=solid(parent,seeds.geometry(),'Капли на костяшках');
  drops.material.emissive.setRGB(.18,.155,.117);
  return (amount:number)=>{
    wet.value=amount;
    drops.visible=amount>.1;
    drops.position.copy(palm.position);
    drops.quaternion.copy(palm.quaternion);
  };
}
