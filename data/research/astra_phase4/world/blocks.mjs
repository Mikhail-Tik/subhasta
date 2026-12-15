// Street-scale finishes. Tiles are generated once per player, at fixed metric
// pitches. No downloads, time-dependent random numbers or global THREE.
export function random(seed) {
  return ()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
}
export function surfaces(T){
  const mats=new Map(), textures=[], night={value:0};
  function tile(kind){
    const n=kind==='cobble'?768:384, rnd=random(8213);
    const c=document.createElement('canvas'); c.width=c.height=n;
    const ctx=c.getContext('2d');
    const grey=v=>'rgb('+[v,v,v].join(',')+')';
    ctx.fillStyle=grey(237);ctx.fillRect(0,0,n,n);
    const rows={cobble:[13,21],stone:[4,7],brick:[7,17],roof:[10,14],wood:[9,1]}[kind];
    if(rows){
      const [nx,ny]=rows,dx=n/nx,dy=n/ny, stone=kind==='cobble';
      ctx.fillStyle=grey(stone?92:kind==='brick'?223:158);
      ctx.fillRect(0,0,n,n);
      for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){
        const off=j%2 && kind!=='wood'?-.5:0, x=(i+off)*dx,y=j*dy;
        const r=stone?5+rnd()*5:kind==='brick'?1.8:.6;
        const base=kind==='brick'?163+55*rnd():206+44*rnd(),inset=stone?1.2:.65;
        const slope=stone?23:10;
        for(const x0 of x<0?[x,x+n]:[x]){
          const grad=ctx.createLinearGradient(0,y,0,y+dy);
          for(const [p,v] of [[0,-slope],[.09,slope],[.3,0],[.8,-3],[1,-slope*1.8]])grad.addColorStop(p,grey(base+v));
          ctx.beginPath();ctx.roundRect(x0+inset,y+inset,dx-2*inset,dy-2*inset,r);
          ctx.fillStyle=grad;ctx.fill();
          if(stone){
            ctx.lineWidth=1.3;ctx.strokeStyle=grey(base-46);ctx.stroke();
            for(let k=0;k<9;k++){
              ctx.fillStyle='rgba(35,25,15,.09)';
              ctx.fillRect(x0+dx*rnd(),y+dy*rnd(),1+rnd()*2,.5+rnd()*2);
            }
          }
        }
      }
    }
    const image=ctx.getImageData(0,0,n,n), d=image.data;
    for(let y=0;y<n;y++)for(let x=0;x<n;x++){
      const k=(y*n+x)*4, xo=x/n*Math.PI*2,yo=y/n*Math.PI*2;
      const grain=kind==='wood'?12*Math.sin(160*xo+2*Math.cos(yo*5))+7*Math.sin(xo*40+yo):0;
      const rain=10*Math.sin(xo*3+yo*2)+6*Math.cos(7*yo-5*xo)+6*Math.cos(17*yo+Math.cos(13*xo)*3);
      d[k]=d[k+1]=d[k+2]=d[k]+(rnd()-.5)*(kind==='plaster'?28:34)+grain+rain*.48;
    }
    ctx.putImageData(image,0,0);
    const map=new T.CanvasTexture(c);
    map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=4;
    textures.push(map);return map;
  }
  const pitch={cobble:3.7,stone:2.9,brick:1.95,roof:3.2,wood:1.85,plaster:3.6};
  function material(kind){
    if(mats.has(kind))return mats.get(kind);
    const map=pitch[kind]?tile(kind):null;
    const metal=kind==='metal', glass=kind==='glass', wet=kind==='cobble';
    const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:glass?.18:metal?.38:wet?.53:.87,metalness:metal?.37:.02,
      map,bumpMap:wet||kind==='stone'?map:null,bumpScale:wet?.033:.019});
    // World-space shading keeps all window panes in one batch. Vary the
    // interiors by building bay instead of flashing every window together.
    mat.customProgramCacheKey=()=>kind;
    mat.onBeforeCompile=shader=>{
      shader.uniforms.dusk=night;
      shader.vertexShader='varying vec3 streetPos;\n'+shader.vertexShader.replace(
        '#include <project_vertex>', 'streetPos = (modelMatrix*vec4(transformed,1.)).xyz;\n#include <project_vertex>');
      shader.fragmentShader='uniform float dusk; varying vec3 streetPos;\n'+shader.fragmentShader.replace(
        '#include <opaque_fragment>',`
          vec3 p = streetPos;
          float bay = fract(sin(dot(floor(p.xz*.49)+floor(p.y*.26), vec2(38.9,73.92)))*4923.);
          ${glass?`
            vec3 ray = normalize(p-cameraPosition);
            float sky=clamp(.26+ray.y*1.47,0.,1.);
            outgoingLight = outgoingLight*.64 + mix(vec3(.024,.035,.045),vec3(.16,.27,.36),sky)*(1.-.94*dusk);
            outgoingLight += vec3(1.,.46,.145)*dusk*step(.53,bay)*(.4+bay);
          `:kind==='light'?`
            outgoingLight += vec3(1.,.52,.14)*(.5+3.8*dusk);
          `:wet?`
            vec3 ray=normalize(p-cameraPosition);
            float reflection=pow(1.-abs(ray.y),4.);
            float rough=texture2D(map,vMapUv).r;
            outgoingLight+=mix(vec3(.18,.245,.29),vec3(.022,.041,.072),dusk)*rough*reflection;
            float track=min(abs(abs(p.x)-1.),abs(abs(p.x)-2.45));
            outgoingLight*=.89+.11*smoothstep(.0,.15,track);
          `:`
            outgoingLight *= .73+.27*smoothstep(.0,1.22,p.y);
          `}
          #include <opaque_fragment>`);
    };
    mats.set(kind,mat);return mat;
  }
  return {material,pitch,night,dispose(){mats.forEach(m=>m.dispose());textures.forEach(t=>t.dispose());}};
}

// Flatten transforms per finish. Keep small decorative parts in the colour
// pass but out of the 68 m shadow map. It resolves only 3–7 cm per texel.
export function blocks(T, finishes){
  const bins=new Map(), shapes=new Map();
  const cube=new T.BoxGeometry(1,1,1),oval=new T.SphereGeometry(1,10,7);
  let base=new T.Matrix4(),count=0;
  const matrix=(x,y,z,ry=0,rx=0,rz=0)=>new T.Matrix4().makeRotationFromEuler(
    new T.Euler(rx,ry,rz,'YXZ')).setPosition(x,y,z);
  function push(shape,matrix,col,mat){
    matrix.premultiply(base);
    // Small rods, trim and mouldings need not cast a second distant shadow.
    const extent=matrix.elements;
    const thick=shape===cube?
      Math.hypot(...extent.slice(0,3))*.95+Math.hypot(...extent.slice(4,7))*.95+Math.hypot(...extent.slice(8,11))>1.32:
      shape===oval?matrix.getMaxScaleOnAxis()>.34:
      Math.max(shape.parameters.radiusTop,shape.parameters.radiusBottom)*matrix.getMaxScaleOnAxis()>.115;
    const shadow=thick&&!['glass','light','cobble'].includes(mat);
    const key=mat+'/'+Number(shadow);
    if(!bins.has(key))bins.set(key,{mat,shadow,v:0,i:0,items:[]});
    const b=bins.get(key);
    b.v+=shape.attributes.position.count;b.i+=shape.index.count;
    b.items.push([shape,matrix,col]);count++;
  }
  function frustum(rt,rb,n){
    const key=[rt,rb,n].join('/');
    if(!shapes.has(key))shapes.set(key,new T.CylinderGeometry(rt,rb,1,n));
    return shapes.get(key);
  }
  const up=new T.Vector3(0,1,0);
  return {
    box(x,y,z,w,h,d,col,mat='plain',ry,rx,rz){
      push(cube,matrix(x,y,z,ry,rx,rz).scale(new T.Vector3(w,h,d)),col,mat);
    },
    ell(x,y,z,a,b,c,col,mat='plain'){
      push(oval,matrix(x,y,z).scale(new T.Vector3(a,b,c)),col,mat);
    },
    cyl(x,y,z,rt,rb,h,col,n=12,mat='plain',ry,rx,rz){
      push(frustum(rt,rb,n),matrix(x,y,z,ry,rx,rz).scale(new T.Vector3(1,h,1)),col,mat);
    },
    beam(x,y,z,X,Y,Z,r,col,mat='plain',segments=8){
      const dir=new T.Vector3(X-x,Y-y,Z-z),len=dir.length();
      if(len<.00001)return;
      const m=new T.Matrix4().compose(new T.Vector3((x+X)/2,(y+Y)/2,(z+Z)/2),
        new T.Quaternion().setFromUnitVectors(up,dir.normalize()),new T.Vector3(r,len,r));
      push(frustum(1,1,segments),m,col,mat);
    },
    local(x,y,z,ry,fn){
      const previous=base;
      base=previous.clone().multiply(matrix(x,y,z,ry));
      try{fn();}finally{base=previous;}
    },
    finish(group){
      let bytes=0;
      const p=new T.Vector3(),n=new T.Vector3(),color=new T.Color(),norm=new T.Matrix3();
      for(const [name,bin] of bins){
        const kind=bin.mat;
        const pos=new Float32Array(3*bin.v),nor=new Int16Array(3*bin.v),colors=new Uint8Array(3*bin.v),
          uv=new Float32Array(2*bin.v),idx=bin.v>65535?new Uint32Array(bin.i):new Uint16Array(bin.i);
        const size=finishes.pitch[kind]||1;
        let v=0,i=0;
        for(const [shape,m,tint] of bin.items){
          norm.getNormalMatrix(m);color.set(tint);
          for(const k of shape.index.array)idx[i++]=k+v;
          const attr=shape.attributes;
          for(let j=0;j<attr.position.count;j++,v++){
            p.fromBufferAttribute(attr.position,j).applyMatrix4(m);
            n.fromBufferAttribute(attr.normal,j).applyMatrix3(norm).normalize();
            const k=v*3;
            pos[k]=p.x;pos[k+1]=p.y;pos[k+2]=p.z;
            nor[k]=n.x*32767;nor[k+1]=n.y*32767;nor[k+2]=n.z*32767;
            const shade=.79+.21*Math.max(0,Math.min(1,(p.y+.16)*1.4));
            colors[k]=Math.round(color.r*255*shade);colors[k+1]=Math.round(color.g*255*shade);colors[k+2]=Math.round(color.b*255*shade);
            const top=Math.abs(n.y)>.78;
            uv[v*2]=(Math.abs(n.x)>.7&&!top?p.z:p.x)/size;
            uv[v*2+1]=(top?p.z:p.y)/size;
          }
        }
        const geom=new T.BufferGeometry();
        geom.setAttribute('position',new T.BufferAttribute(pos,3));
        geom.setAttribute('normal',new T.BufferAttribute(nor,3,true));
        geom.setAttribute('uv',new T.BufferAttribute(uv,2));
        geom.setAttribute('color',new T.BufferAttribute(colors,3,true));
        geom.setIndex(new T.BufferAttribute(idx,1));
        bytes+=pos.byteLength+nor.byteLength+colors.byteLength+uv.byteLength+idx.byteLength;
        const mesh=new T.Mesh(geom,finishes.material(kind));
        mesh.name='street/'+name;mesh.receiveShadow=true;
        mesh.castShadow=bin.shadow;
        group.add(mesh);
      }
      cube.dispose();oval.dispose();shapes.forEach(s=>s.dispose());
      bins.clear();shapes.clear();
      return {bytes,count};
    }
  };
}
