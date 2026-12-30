import * as T from 'three';
import { dice } from '../courier/air';
import type { Wardrobe } from '../courier/skins';
import { Batch } from './work';

export const centre=(z:number)=>-.73+1.49*Math.cos(.067*(z-37));

// Working reconstruction of the narrow end of the street. Only the size
// of the town and the succession of wooden & stone buildings are attested.
export function frontage(assets:Wardrobe, hour:{value:number}){
  const pieces=new Batch(false),rim=new Batch(),flame=new Batch();
  const rand=dice(945),pale=0xcdaf86;
  const brown=()=>[0x83624c,0x785339,0x946b49,0x614534][Math.floor(4*rand())];
  function face(x:number,z:number,w:number,h:number){
    const s=-Math.sign(x),a=x+s*w*.5;
    const timber=rand()<.55,frame=timber?0xc3a577:0x9d8062;
    for(let j=0;j<h/.21;j++){
      const b=.115+j*.21;
      if(timber){
        pieces.stick([a-.021*s,b,z-2.584],[a-.021*s,b,z+2.58],.104,brown(),.106,8);
        pieces.stick([x-s*w*.5,b,z-2.48],[a+.16*s,b,z-2.48],.098,brown(),.111,8);
      }else{
        pieces.box([a+.04*s,b,z],[.067,.202,5.08],j%3?0xb29775:0xa88967);
        if(j<5||j>h/.21-4)pieces.box([x,b,z-2.521],[w,.2,.104],frame);
      }
      if(j%2)pieces.oval([a+.08*s,b,z-2.483],[.102,.101,.102],0xa78e6a);
    }
    for(const q of [-1,1]){
      pieces.box([a+.09*s,h*.5,z+q*2.31],[.104,h,.194],frame);
      pieces.box([a+.266*s,h+.951,z+q*1.536],[.151,.224,3.81],frame,[q*.584,0,0]);
      pieces.box([a+.312*s,h+.84,z+q*1.53],[.101,.064,3.79],brown(),[q*.584,0,0]);
      for(let j=0;j<5;j++){
        const width=2.61-.45*j;
        pieces.box([a+.074*s,h+.121+.233*j,z+q*width*.5],[.048,.222,width],brown());
      }
    }
    pieces.box([a+.109*s,h-.016,z],[.18,.16,5.665],frame);
    // Little attic opening, shutters, a drip board over each window.
    pieces.box([a+.123*s,h+.688,z],[.065,.617,.54],0x352c27);
    pieces.box([a+.171*s,h+.991,z],[.142,.082,.713],frame);
    pieces.box([a+.163*s,h+.679,z],[.072,.678,.056],frame);
    for(let j=0;j<3;j++){
      const b=h-1.367,d=z+1.42*j-1.45;
      for(const sign of [-1,1]){
        pieces.box([a+.137*s,b,d+sign*.505],[.12,1.486,.138],frame);
        pieces.box([a+.155*s,b+.662*sign,d],[.142,.091,1.23],pale);
        pieces.box([a+.196*s,b+.765*sign,d],[.31,.094,1.344],frame);
        pieces.box([a+.203*s,b+.696*sign,d],[.16,.034,1.202],0x644327);
        rim.box([a+.168*s,b+.189*sign,d],[.061,.037,.955],0xa89473);
        if(j!==1&&sign===j-1){
          const open=.35+rand()*.81;
          pieces.box([a+(.25+.24*open)*s,b,d+sign*.53],[.048,1.21,.62],brown(),[0,open*sign*s,0]);
        }
      }
      if(j===1){
        const h0=b-.387;
        // The splint sits in a three-legged stand, in front of the pane.
        rim.stick([a+.151*s,b-.621,d-.214],[a+.154*s,h0+.055,d-.214],.013,0x352618);
        rim.stick([a+.156*s,h0,d-.236],[a+.156*s,h0+.234,d+.149],.012,0x534129);
        flame.oval([a+.173*s,h0+.272,d+.148],[.017,.052,.024],0xffcf84,[.22,0,0]);
        if(z>43&&z<56&&x<0){
          rim.oval([a+.15*s,b-.014,d-.143],[.02,.153,.103],0x342619);
          rim.oval([a+.15*s,b-.418,d-.206],[.017,.367,.211],0x4f3020);
        }
      }
    }
  }
  function raise(root:T.Group){
    for(const [s,z] of [[1,39.3],[-1,42.84],[1,48.7],[-1,53.92],[1,59.9],[-1,65.34],[-1,76.9],[1,83.14]]){
      const x=centre(z)+s*(3.54+.018*(z-48)),w=z===53.92?1.09:1.46;
      for(const k of [-1,1]){
        pieces.box([x-.086*s,1.302,z+k*w],[.228,2.622,.232],brown());
        pieces.box([x-.087*s,2.42,z+k*w],[.324,.132,.361],0xa47e51);
        pieces.box([x-.2*s,2.29,z+k*(w-.247)],[.126,.109,.717],brown(),[-k*.729,0,0]);
        pieces.box([x+k*.39,2.82,z],[.986,.131,w*2+.79],0x594539,[0,0,-k*.427]);
      }
      pieces.box([x-.098*s,2.605,z],[.255,.259,w*2+.57],0x9b754d);
      for(let i=0;i<14;i++){
        const a=z+w*((i+.5)/7-1),h=2.325+.11*rand();
        pieces.box([x+.103*s,h*.5,a],[.134,h,.135*w],brown());
      }
      for(const b of [.39,1.91])pieces.box([x-.027*s,b,z],[.161,.148,2*w],0x6a452e);
      if(z===53.92||z===39.3||z===65.34||z===59.9){
        const a=z-w,l=x-s*.356;
        pieces.stick([x,2.228,a],[l,2.233,a],.037,0x382a20);
        pieces.stick([l,2.233,a],[l,2.044,a],.013,0x37291f);
        rim.box([l,2.061,a],[.29,.071,.282],0x3a2a19);
        rim.box([l,1.714,a],[.253,.058,.258],0x513e2d);
        flame.box([l,1.89,a],[.197,.301,.186],pale);
        for(const u of [-1,1])for(const v of [-1,1])rim.box([l+u*.1,1.889,a+v*.1],[.018,.361,.019],0x463124);
      }
    }
    const timber=new T.MeshStandardMaterial({map:assets.maps.bark,vertexColors:true,roughness:.96,color:new T.Color(2.1,2.12,2.29)});
    timber.onBeforeCompile=s=>{
      s.vertexShader='varying vec3 timber;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntimber=position;');
      s.fragmentShader='varying vec3 timber;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
        float pair=timber.x<0.?min(abs(timber.z-52.83),abs(timber.z-63.88)):min(abs(timber.z-37.84),abs(timber.z-58.44));
        float w=abs(mod(timber.z-40.+2.645,5.29)-2.645);
        float sheen=.46*exp(-1.7*pair*pair-2.*pow(abs(timber.y-1.91),2.))+.186*exp(-2.6*w*w-1.1*pow(abs(timber.y-2.74),2.));
        outgoingLight+=(.22+diffuseColor.rgb*3.4)*(sheen*vec3(.87,.302,.045)+vec3(.017,.018,.023));
        #include <opaque_fragment>`);
    };
    pieces.finish(root,timber,false);
    rim.finish(root,undefined,false);
    const glow=new T.MeshBasicMaterial({color:new T.Color(3.94,1.18,.173)});
    glow.onBeforeCompile=s=>{
      s.uniforms.hour=hour;
      s.vertexShader='uniform float hour;varying float flicker;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nflicker=.97+.104*sin(14.1*hour+position.z)+.066*sin(23.75*hour+position.x);');
      s.fragmentShader='varying float flicker;\n'+s.fragmentShader.replace('#include <opaque_fragment>','outgoingLight*=flicker;\n#include <opaque_fragment>');
    };
    flame.finish(root,glow,false);
  }
  return {face,raise};
}
