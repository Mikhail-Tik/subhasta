// U · An illustrative summer planting in metres, Y up.
// A fixed seed keeps each tree recognisable across visits.
function random(seed) {
  return () => ((seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296);
}

function paint(T, width, height, draw) {
  const surface = document.createElement('canvas');
  surface.width = width;
  surface.height = height;
  draw(surface.getContext('2d'));
  const map = new T.CanvasTexture(surface);
  map.colorSpace = T.SRGBColorSpace;
  return map;
}

// Broken vertical fibres, bark flakes and seams. Painted once, never per frame.
function barkMap(T) {
  const map = paint(T, 256, 512, ctx => {
    const rand = random(409);
    ctx.fillStyle = '#d2cabe';
    ctx.fillRect(0, 0, 256, 512);
    for (let i = 0; i < 1800; i++) {
      const x = rand() * 256, y = rand() * 590 - 78;
      const length = 7 + rand() ** 2 * 82;
      const shift = (rand() - .5) * 10;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + shift * .32, y + length * .46);
      ctx.lineTo(x + shift * .84, y + length * .66);
      ctx.lineTo(x + shift, y + length);
      ctx.lineWidth = i < 200 ? 3 + 9 * rand() : .35 + 2 * rand();
      ctx.strokeStyle = rand() < .5 ? '#413a324e' : '#fff8db44';
      ctx.stroke();
    }
  });
  map.wrapS = map.wrapT = T.RepeatWrapping;
  return map;
}

// Four different sprays of leaves. Each patch grows from its own woody twig.
// The padding keeps the other three atlas quadrants out of distant mip levels.
function leafMap(T) {
  return paint(T, 512, 512, ctx => {
    const rand = random(812);
    const twig = (x,y,x2,y2,width) => {
      ctx.strokeStyle = '#72643e';
      ctx.lineWidth = width;
      ctx.beginPath(); ctx.moveTo(x,y); ctx.lineTo(x2,y2); ctx.stroke();
    };
    for (let k = 0; k < 4; k++) {
      ctx.save();
      ctx.translate((k % 2) * 256, (k >> 1) * 256);
      const lean = 30 * rand() - 15;
      twig(128,255,128+lean,25,5);
      for (let j = 0; j < 14; j++) {
        const y = 211 - j * 13, x = 128 + lean * (253 - y) / 228;
        const dx = (j % 2 ? -1 : 1) * (46 + rand()*53) * Math.sin(Math.PI*(j+3)/18);
        const dy = -Math.min(y-23, 22+rand()*60);
        twig(x,y,x+dx,y+dy,1.9);
        for (let i = 0; i < 25; i++) {
          const u = rand(), px = x+dx*u, py = y+dy*u;
          const angle = Math.atan2(dy,dx) + (rand()-.5)*3.6;
          const size = 6 + rand()*9;
          const ox = px + (rand()-.5)*26, oy = py + (rand()-.5)*37;
          if (ox<19 || ox>237 || oy<19 || oy>215) continue;
          const value = Math.floor(128 + 102*rand() + (1-oy/216)*23);
          twig(px,py,ox,oy,.8);
          ctx.fillStyle = 'rgb('+value+','+value+','+Math.floor(value*(.72+rand()*.26))+')';
          ctx.save(); ctx.translate(ox,oy); ctx.rotate(angle);
          ctx.beginPath();
          ctx.moveTo(-3,0);
          ctx.quadraticCurveTo(size*.25,-size*.76, size,0);
          ctx.quadraticCurveTo(size*.42,size*.52, -3,0);
          ctx.fill(); ctx.restore();
        }
      }
      ctx.restore();
    }
  });
}

// Four indexed buffers per street regardless of the number of trees.
function batch() {
  const pos=[],norm=[],uv=[],color=[],idx=[];
  function add(p,n,u,v,c,gain=1) {
    const index=pos.length/3;
    pos.push(p.x,p.y,p.z); norm.push(n.x,n.y,n.z);
    uv.push(u,v); color.push(c.r*gain,c.g*gain,c.b*gain);
    return index;
  }
  function geometry(T) {
    const geo = new T.BufferGeometry();
    for (const [name,values,size] of [['position',pos,3],['normal',norm,3],['uv',uv,2],['color',color,3]]) {
      geo.setAttribute(name,new T.Float32BufferAttribute(values,size));
    }
    geo.setIndex(idx);
    geo.computeBoundingSphere();
    return geo;
  }
  return {add,idx,geometry};
}

export function createGarden(T,group,city,year) {
  const moscow = city === 'moscow';
  const wood=batch(), leaves=batch(), grass=batch(), shade=batch();
  const breezeClock = {value:0};
  const vec=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
  const radial=(a,r,y=0)=>vec(Math.cos(a)*r,y,Math.sin(a)*r);
  const up=vec(0,1,0), north=vec(0,0,1), east=vec(1,0,0);
  const obstacles=[],meshes=[];
  const tau=Math.PI*2;
  const white = new T.Color(0xffffff);

  function tree(x,z,seed,far=false) {
    const rand=random(seed);
    const growth = far ? 1 : 1+(year-1876)*.004;
    const h=(7.2+rand()*3.8)*growth, radius=(.155+rand()*.113)*growth;
    const tint=new T.Color(rand()<.48?0x92745b:0x796656);
    const green=new T.Color([0x97ad55,0x7f9945,0x879b4a,0x738f42][seed%4]);
    const lean=Math.sign(-x)*(far ? .3 : .65+rand()*.72);
    const crown=vec(x+lean,h*.68,z);
    const drift=(rand()-.5)*.94;
    const axisAt=t=>vec(x+lean*t*.9+.1*Math.sin(t*7),h*t,z+drift*t*t);
    const trunkStart=vec(x,-.08,z);
    if(!far)obstacles.push({x,z,r:radius+.12});

    // Trees of the canal grow clear of projecting balconies. Moscow has
    // deeper setbacks and the garden behind the fence has room to spread.
    const edge=moscow ? 9.64 : far ? 36.48 : 6.56;
    const sign=Math.sign(x);
    function prune(p) {
      const excess=sign*p.x-edge+1.3;
      if((far && moscow) || excess<=0 || p.y<1.9)return p;
      const shift=excess*excess/(1.3+excess)*Math.min(1,(p.y-1.9)/1.15);
      return vec(p.x-sign*shift,p.y,p.z);
    }

    // Tapered, connected rings use the tangent of the curved centre line.
    function limb(path,rs,sides) {
      let u,distance=0;
      const phase=rand()*tau, baseU=rand();
      for(let i=0;i<path.length;i++) {
        const p=path[i];
        if(i)distance+=p.distanceTo(path[i-1]);
        const tangent=path[Math.min(i+1,path.length-1)].clone()
          .sub(path[Math.max(0,i-1)]).normalize();
        if(!u)u=vec().crossVectors(tangent,Math.abs(tangent.z)>.83?east:north).normalize();
        const v=vec().crossVectors(tangent,u).normalize();
        u=vec().crossVectors(v,tangent).normalize();
        for(let j=0;j<=sides;j++){
          const angle=phase+j*tau/sides;
          const normal=u.clone().multiplyScalar(Math.cos(angle)).addScaledVector(v,Math.sin(angle));
          const rr=rs[i]*(1+.07*Math.cos(3*angle+.5*i));
          const id=wood.add(prune(p.clone().addScaledVector(normal,rr)),normal,baseU+j/sides,
            distance/(rs[0]*tau*1.8),tint,(i===0 ? .66 : .91)+.09*Math.sin(5*angle));
          if(i && j){
            const a=id-sides-2;
            wood.idx.push(a,a+1,id,id,a+sides+1,a);
          }
        }
      }
    }
    limb([trunkStart,axisAt(.035),axisAt(.155),axisAt(.32),axisAt(.48),axisAt(.67),axisAt(.88)],
      [1.6,1.12,1,.84,.58,.31,.05].map(f=>f*radius),far?6:11);

    function spray(origin,axis,span,angle) {
      // The central vein anchors a pair of tilted wings. Vary both the
      // pitch and the fold so the underside reads as foliage from the street.
      const side=radial(angle,span*.53,(rand()-.5)*span*.85);
      const drop=span*(.10+rand()*.23);
      const tip=origin.clone().add(axis);
      const patch=Math.floor(rand()*4);
      const u=(patch%2)*.5, v=(patch>>1)*.5;
      const gain=.87+.29*rand();
      const n0=origin.clone().sub(crown).normalize();
      // Normals follow the crown, not the random flat plane of the twig.
      const put=(p,du,dv,g)=>{
        const normal = p.clone().sub(crown).normalize().addScaledVector(n0,.5);
        normal.y+=.92;normal.normalize();
        return leaves.add(prune(p),normal,u+du*.5,v+dv*.499,green,gain*g);
      };
      const a=put(origin,.5,0,.57);
      put(tip,.5,1,1.28);
      for(const sign of [-1,1]) {
        const wing=side.clone().multiplyScalar(sign).addScaledVector(up,-drop);
        const b=put(origin.clone().add(wing),.5+sign*.5,0,.61);
        put(tip.clone().addScaledVector(wing,.9),.5+sign*.5,1,1.17);
        leaves.idx.push(a,b,b+1,b+1,a+1,a);
      }
    }

    const count=far?8:12;
    for(let k=0;k<count;k++) {
      const t=(k+rand()*.6)/count, a=k*2.4+seed;
      const rad=h*(.21+.105*Math.sin(t*4+.64))*(.8+.46*rand());
      const p=axisAt(.30+t*.5);
      const q=p.clone().add(radial(a+.25,rad*.4,.48+.39*rand()));
      const end=axisAt(.48+.4*t).add(radial(a,rad,rand()*.55));
      limb([p,q,end],[radius*.47,radius*.28,.024],far?4:7);
      const forks=far?3:5;
      for(let j=0;j<forks;j++){
        const start=q.clone().lerp(end,j/(forks-1));
        const b=a+(rand()-.5)*2.2;
        const rise=rand()*.99-.08;
        const small=start.clone().add(radial(b,rand()*.85+.23,rise));
        const bud=small.clone().add(radial(b+.33,.30+rand()*.42,.36*rise+rand()*.62));
        if(!far)limb([start,small,bud],[.033,.019,.005],4);
        else limb([start,bud],[.03,.009],3);
        const span=(far?2.5:1.62)*(.77+.42*rand());
        for(let l=0;l<(far?3:4);l++){
          const sideAngle=b+tau*l/3;
          const origin=far?bud:small.clone().lerp(bud,l===3 ? 0 : .5+l*.25);
          const pitch=l===3 ? -.36 : l===0 ? .09 : .56;
          const dir=radial(sideAngle,span*(.43+.34*rand()),span*(pitch+.48*rand()));
          spray(origin,dir,span,sideAngle+Math.PI*.5+(rand()-.5)*1.4);
        }
      }
    }
    if(far)return;

    // Roots, low weeds and contact shadows stay within the pavement verge.
    const moss=new T.Color(0x91a155), greenHerb=new T.Color(0x739340);
    for(let i=0;i<6;i++){
      const a=i*tau/6+.4*rand();
      limb([axisAt(.035),trunkStart.clone().add(radial(a,radius*1.15,.15)),
        trunkStart.clone().add(radial(a,radius*2.25,.04))],[radius*.5,radius*.33,.022],5);
    }
    for(let i=0;i<53;i++) {
      const a=tau*rand(),r=radius*1.22+.45*rand()**2;
      const root=vec(x+Math.sin(a)*r*.94,.001,z+Math.cos(a)*r*1.37);
      const clover=i<19, height=clover ? .02+rand()*.04 : .06+rand()*.15;
      const col=clover ? greenHerb : moss;
      for(let j=0;j<(clover?4:6);j++) {
        const az=a+j*2.39, h=height*(.64+.55*rand());
        const edge=radial(az+Math.PI*.5,clover ? .026 : .006+.005*rand());
        const n=radial(az,.45,.89);
        const base=root.clone().add(radial(az,rand()*.022));
        const mid=base.clone().add(radial(az,clover ? .046 : .011,h*.69));
        const tip=base.clone().add(radial(az,clover ? .082 : .02+.07*rand(),h));
        const id=grass.add(base,n,0,0,col,.26);
        grass.add(mid.clone().sub(edge),n,0,.5,col,.59);
        grass.add(mid.clone().add(edge),n,1,.5,col,.67);
        grass.add(tip,n,.5,1,col,rand()*.68+.67);
        grass.idx.push(id,id+1,id+2,id+2,id+1,id+3);
      }
    }
    const reach=.80+radius*2;
    const id=shade.add(vec(x-reach,.006,z-reach),up,0,0,white);
    shade.add(vec(x+reach,.006,z-reach),up,1,0,white);
    shade.add(vec(x+reach,.006,z+reach),up,1,1,white);
    shade.add(vec(x-reach,.006,z+reach),up,0,1,white);
    shade.idx.push(id,id+2,id+1,id,id+3,id+2);
  }

  if(moscow){
    for(const [i,z] of [26,9,-16,-31,-55].entries()){
      tree(-6.8,z,10457+i*2713);
      tree(6.8,z+.46,32059+i*6709);
    }
    for(const [x,z,seed] of [[12,-23,6950],[14,-28,4986],[-12,-8,2301],[-17,-10,8180],[-12,-36,23493]])tree(x,z,seed,true);
    if(year===1866)tree(20,-25,8431,true);
  }else{
    [24,-2,-47,-65].forEach((z,i)=>tree(6.85,z,12515+i*2709));
    [12,-8,-55].forEach((z,i)=>tree(-36,z,53490+i*1123,true));
  }

  function mount(name,buffer,material,cast=true){
    const mesh=new T.Mesh(buffer.geometry(T),material);
    mesh.name='garden-'+name;
    mesh.castShadow=cast;
    mesh.receiveShadow=material.isMeshLambertMaterial===true;
    group.add(mesh);meshes.push(mesh);
    return mesh;
  }
  const mat=opts=>new T.MeshLambertMaterial({vertexColors:true,...opts});
  mount('branches',wood,mat({map:barkMap(T)}));
  const foliage=mat({side:T.DoubleSide,alphaTest:.32,map:leafMap(T)});
  foliage.map.anisotropy=2;
  // Only the tips move. The shadow pass uses the same deformation as the colour pass.
  function flutter(shader) {
    shader.uniforms.breeze=breezeClock;
    shader.vertexShader='uniform float breeze;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      float tip = step(.5, fract(uv.y*2.));
      float phase = position.x*.61 + position.z*.49 + position.y*.26;
      float wind = .047*sin(breeze*1.6+phase)+.018*sin(breeze*3.3+phase*2.);
      transformed.xz += vec2(wind, .43*wind)*tip;
    `);
  }
  // Keep the crown's averaged normal on both sides of a cutout.
  function softNormals(shader) {
    shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_begin>',`
      #include <normal_fragment_begin>
      normal *= faceDirection;
    `);
  }
  foliage.onBeforeCompile=shader=>{flutter(shader);softNormals(shader);};
  const canopy=mount('canopy',leaves,foliage);
  const shadow=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map:foliage.map,alphaTest:.32,side:T.DoubleSide});
  shadow.onBeforeCompile=flutter;
  canopy.customDepthMaterial=shadow;
  const verge=mat({side:T.DoubleSide});
  verge.onBeforeCompile=softNormals;
  mount('grass',grass,verge,false);
  const ao=paint(T,64,64,ctx=>{
    const g=ctx.createRadialGradient(32,32,0,32,32,32);
    g.addColorStop(0,'rgba(0,0,0,.88)');
    g.addColorStop(.3,'rgba(0,0,0,.50)');
    g.addColorStop(1,'rgba(0,0,0,0)');
    ctx.fillStyle=g;ctx.fillRect(0,0,64,64);
  });
  mount('contact',shade,new T.MeshBasicMaterial({map:ao,transparent:true,depthWrite:false}),false);

  return {
    obstacles,
    update(seconds){breezeClock.value=seconds;},
    dispose(){
      shadow.dispose();
      for(const mesh of meshes){
        group.remove(mesh);
        mesh.geometry.dispose();
        mesh.material.map?.dispose();
        mesh.material.dispose();
      }
      meshes.length=0;
    }
  };
}
