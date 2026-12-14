// Fictional street activity (U). Units are metres. The drawing and gait use
// local +Z as forward. All joint-local meshes share a palette of rigid bones.
// No animation mixers, model downloads or private render loop.
const tau=Math.PI*2, {sin,cos,atan2,acos}=Math;
const wrap=(v,n)=>((v%n)+n)%n;
const leather=0x302321, boot=0x241d1b, brass=0xd3a15e, linen=0xeee1c3;
const hair=[0x4b3223,0x241b17,0x805039,0xb48a55,0x392925,0x55382c,0x937967];
const skin=[0xd59469,0xeab38e,0xc08059,0xe2aa85,0xc88b65];
const wool=[0x323a47,0x434343,0x5c4839,0x3a4a4a,0x514141,0x665447,0x28333c];
const dyed=[0x6b3646,0x3b585c,0x8b5243,0x446079,0x444158,0x826341,0x384f44];
const fabric=[0xcd9c67,0xe8d1ac,0x954441,0x92a8ac,0x9a764e,0x917667];

// A narrow elliptical section along Y or Z, with taper, folds and edge trim.
// Winding and section order are consistent so cloth and skin retain smooth normals.
function workshop(T,root){
  const joints=[], positions=[], colors=[], ids=[], weights=[], faces=[];
  const shadePositions=[], shadeColors=[], shadeIds=[], shadeWeights=[], shadeFaces=[];
  const ink=new T.Color(),v=new T.Vector3(),u=new T.Vector3(),w=new T.Vector3();
  function joint(parent,x=0,y=0,z=0){
    const j=new T.Bone();
    j.position.set(x,y,z); j.userData.i=joints.length;
    joints.push(j);(parent??root).add(j);
    return j;
  }
  function put(j,x,y,z,gain=1){
    positions.push(x,y,z);
    colors.push(ink.r*gain,ink.g*gain,ink.b*gain);
    ids.push(j.userData.i,0,0,0);
    weights.push(1,0,0,0);
  }
  // Ring = [height, right radius, forward radius, centre forward, centre right, tint].
  // Longitudinal rings for a horse's barrel use [z, radius x, radius y, centre y].
  function loft(j,c,rings,n=7,alongZ=false,pleat=0){
    ink.setHex(c);
    const first=positions.length/3;
    for(let k=0;k<rings.length;k++){
      const [a,rx,rz=rx,off=0,x=0,gain=1]=rings[k];
      for(let i=0;i<n;i++){
        const angle=tau*i/n,scale=1-(i%2)*pleat;
        const h=x+rx*cos(angle)*scale,d=off+rz*sin(angle)*scale*(alongZ?-1:1);
        put(j,h,alongZ?d:a,alongZ?a:d,gain*(1-(i%2)*pleat*1.7));
      }
    }
    const last=first+(rings.length-1)*n;
    for(let base=first;base<last;base+=n)for(let i=0;i<n;i++){
      const a=base+i,b=base+(i+1)%n;
      faces.push(a,a+n,b, b,a+n,b+n);
    }
    for(let i=1;i<n-1;i++)faces.push(first,first+i,first+i+1,last,last+i+1,last+i);
  }
  function oval(j,c,x,y,z,a,b,d,n=6){
    loft(j,c,[[-.89,.44],[-.36,.95],[.43,.91],[.9,.42]].map(([h,r])=>[y+h*b,a*r,d*r,z,x]),n);
  }
  function plate(j,c,points){
    ink.setHex(c);const k=positions.length/3;
    for(const [x,y,z] of points)put(j,x,y,z);
    for(let i=1;i<points.length-1;i++)faces.push(k,k+i,k+i+1);
  }
  function box(j,c,x,y,z,dx,dy,dz){
    const p=[];
    for(let i=0;i<8;i++)p.push([x+(i&1 ? .5:-.5)*dx,y+(i&2 ? .5:-.5)*dy,z+(i&4 ? .5:-.5)*dz]);
    for(const f of [[0,4,6,2],[5,1,3,7],[0,1,5,4],[6,7,3,2],[1,0,2,3],[4,5,7,6]])
      plate(j,c,f.map(i=>p[i]));
  }
  function rod(j,c,x,y,z,X,Y,Z,r,n=4,end=r){
    ink.setHex(c);
    v.set(X-x,Y-y,Z-z).normalize();
    u.set(0,1,0);
    if(Math.abs(v.y)>.94)u.set(1,0,0);
    u.cross(v).normalize();w.crossVectors(u,v);
    const first=positions.length/3;
    for(let i=0;i<n;i++){
      const f=cos(tau*i/n),g=sin(tau*i/n),dx=u.x*f+w.x*g,dy=u.y*f+w.y*g,dz=u.z*f+w.z*g;
      put(j,x+dx*r,y+dy*r,z+dz*r);put(j,X+dx*end,Y+dy*end,Z+dz*end);
      const a=first+i*2,b=first+(i+1)%n*2;
      faces.push(a,a+1,b,b,a+1,b+1);
    }
    for(let i=1;i<n-1;i++)faces.push(first,first+i*2,first+i*2+2,first+1,first+i*2+3,first+i*2+1);
  }
  function contact(j,x,z,rx,rz,opacity){
    const first=shadePositions.length/3;
    for(let i=-1;i<12;i++){
      shadePositions.push(x+(i<0?0:rx*cos(tau*i/12)),.011,z+(i<0?0:rz*sin(tau*i/12)));
      shadeColors.push(.016,.009,.005,i<0?opacity:0);
      shadeIds.push(j.userData.i,0,0,0);shadeWeights.push(1,0,0,0);
      if(i>=0)shadeFaces.push(first,first+1+(i+1)%12,first+1+i);
    }
  }
  function seal(){
    // Local coordinates are supplied directly, so no rest-pose inversion is needed.
    const skeleton=new T.Skeleton(joints,joints.map(()=>new T.Matrix4()));
    function batch(p,col,bones,wt,indices,shadow){
      const g=new T.BufferGeometry();
      g.setAttribute('position',new T.Float32BufferAttribute(p,3));
      g.setAttribute('skinIndex',new T.Uint16BufferAttribute(bones,4));
      g.setAttribute('skinWeight',new T.Float32BufferAttribute(wt,4));
      g.setAttribute('color',new T.Float32BufferAttribute(col,shadow?4:3));
      g.setIndex(indices);
      if(!shadow)g.computeVertexNormals();
      const m=shadow?new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false}):
        new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
      const mesh=new T.SkinnedMesh(g,m);
      mesh.name=shadow?'Contact shadows':'Pedestrians & carriages';
      mesh.bind(skeleton,new T.Matrix4());
      mesh.frustumCulled=false;
      mesh.castShadow=mesh.receiveShadow=!shadow;
      mesh.raycast=()=>{};
      root.add(mesh);
      return mesh;
    }
    const solid=batch(positions,colors,ids,weights,faces,false);
    const shadows=batch(shadePositions,shadeColors,shadeIds,shadeWeights,shadeFaces,true);
    return ()=>{
      for(const item of [solid,shadows]){item.geometry.dispose();item.material.dispose();}
      skeleton.dispose();
    };
  }
  return {joint,loft,oval,box,plate,rod,contact,seal};
}

// A planted foot moves backwards relative to the hip. Its world position
// stays fixed through stance. Swing follows a cubic with the same end velocity.
function stride(t,strideLength,height,duty,upper,lower,ankle,a,b,y,reverse=false){
  const f=wrap(t,1),s=Math.max(0,(f-duty)/(1-duty));
  const dz=strideLength*(duty*.5-f+s*s*(3-2*s));
  const rise=height*sin(Math.PI*s)**2;
  const dy=y-rise;
  const flex=(reverse?-1:1)*acos(Math.max(-1,Math.min(1,(dy*dy+dz*dz-a*a-b*b)/(2*a*b))));
  const pitch=-atan2(dz,dy)-atan2(b*sin(flex),a+b*cos(flex));
  upper.rotation.x=pitch;lower.rotation.x=flex;
  ankle.rotation.x=-pitch-flex+(.35*sin(tau*s));
}

function face(b,j,i,woman,worker,complexion,coat,hairTone,year){
  const {loft,oval,plate,rod}=b;
  loft(j,complexion,[[-.053,.039,.05,.029],[-.024,.07,.068,.019],[.035,.084,.09,.006],[.088,.081,.089],[.134,.06,.067]],10);
  loft(j,hairTone,[[.066,.084,.092,-.003],[.117,.086,.087,-.006],[.145,.054,.056,-.012]],9);
  oval(j,hairTone,0,.044,-.064,.082,.091,.054);
  for(const side of [-1,1]){
    oval(j,complexion,.08*side,.025,-.006,.016,.028,.015,4);
    plate(j,0x382922,[[side*.018,.044,.1],[side*.046,.045,.089],[side*.034,.038,.096],[side*.026,.038,.099]]);
    rod(j,hairTone,.016*side,.057,.096,.049*side,.059,.085,.004,3);
  }
  plate(j,complexion,[[-.015,.013,.094],[.014,.011,.094],[0,.048,.096]]);
  plate(j,complexion,[[-.015,.012,.094],[0,.007,.119],[0,.051,.092]]);
  plate(j,complexion,[[.015,.012,.094],[0,.007,.119],[0,.051,.092]]);
  rod(j,0x874e41,-.019,-.016,.091,.019,-.016,.091,.003,4);
  if(woman){
    oval(j,hairTone,0,.044,-.105,.073,.072,.065);
    if(worker){
      const scarf=fabric[(i+1)%fabric.length];
      loft(j,scarf,[[.022,.098,.104,-.08],[.101,.109,.14,-.04],[.17,.074,.096]],9);
      plate(j,scarf,[[-.085,.075,-.152],[.094,.04,-.178],[.006,-.125,-.145]]);
      for(const side of [-1,1])rod(j,scarf,.086*side,.06,0,.018*side,-.083,.047,.018,4);
    }else{
      const visor=year>=1896 ? .155:.125;
      loft(j,coat,[[.106,visor,visor+.021,.017],[.12,visor,visor+.02,.014],[.138,.098,.105],[.176,.082,.089]],12);
      loft(j,linen,[[.128,.107,.111],[.145,.1,.102]],10);
      oval(j,0xb86554,.084,.165,.05,.034,.03,.035);
      if(year>=1896)rod(j,linen,.084,.166,.05,.11,.27,-.079,.019,5,.002);
    }
  }else{
    if(i%3!==0){
      for(const s of [-1,1])rod(j,hairTone,0,-.002,.104,.042*s,-.014,.09,.011,5,.005);
      if(i%3===1)loft(j,hairTone,[[-.098,.024,.026,.063],[-.036,.066,.054,.046],[0,.079,.048,.032]],7);
    }
    if(worker){
      loft(j,coat,[[.094,.094,.101],[.117,.121,.122],[.159,.1,.1]],10);
      oval(j,boot,0,.092,.082,.093,.012,.079);
    }else{
      const tall=year<1896||i%4===1;
      loft(j,boot,[[.102,.137,.146],[.115,.14,.144],[.12,.098,.103],
        [tall ? .226:.181,tall ? .106:.09,tall ? .109:.093],[tall ? .235:.205,tall ? .1:.054,tall ? .103:.063]],12);
      loft(j,0x4a3834,[[.119,.102,.106],[.14,.103,.107]],10);
    }
  }
}

function person(b,parent,i,year,woman,worker,seat=false){
  const {joint,loft,oval,rod,plate,box}=b;
  const waist=joint(parent),chest=joint(waist),head=joint(chest,0,.641,.029);
  const tint=(i*17+3)%37;
  const coat=woman?dyed[tint%dyed.length]:wool[tint%wool.length];
  const complexion=skin[tint%skin.length],hairTone=hair[tint%hair.length];
  const shirt=worker?fabric[tint%fabric.length]:linen;
  const cuff=woman?shirt:coat;
  const arms=[],legs=[];
  face(b,head,i,woman,worker,complexion,coat,hairTone,year);
  loft(chest,coat,[[-.09,.18,.119],[.112,woman ? .124:.151,.107],
    [.265,.172,.119],[.391,.193,.135,.012],[.484,.205,.116],[.52,.101,.085]],10);
  loft(chest,complexion,[[.471,.068,.065],[.628,.052,.053,.019]],7);
  loft(chest,shirt,[[.49,.105,.104,.004],[.573,.083,.082,.006]],8);
  if(woman){
    // The rear fullness migrates as the crinoline gives way to a bustle.
    const flared=year===1866,wide=worker ? .358:flared ? .478:.387;
    const back=year===1876&&!worker?-.126:-.057;
    const skirt=[[-.79,wide,.459,back*.45,0,.67],[-.741,wide+.006,.453,back*.5],
      [-.48,wide*.8,.371,back*.8],[-.224,.249,.279,back],[-.04,.204,.177,back*.6],[.134,.137,.122]];
    loft(waist,coat,skirt,16,false,.061);
    loft(waist,shirt,[[-.754,wide+.014,.465,back*.46],[-.737,wide+.012,.465,back*.5]],16,false,.063);
    if(worker){
      // The apron follows the pleated surface, including the waist and hem.
      function apron(k,i){
        const [y,x,z,d=0]=skirt[k],a=tau*i/16,scale=1-(i%2)*.061;
        return [x*scale*cos(a),y,d+z*scale*sin(a)+.017];
      }
      for(let k=1;k<5;k++)for(let i=2;i<6;i++)
        plate(waist,0xc6b098,[apron(k,i),apron(k+1,i),apron(k+1,i+1),apron(k,i+1)]);
    }
    loft(waist,boot,[[.096,.165,.159],[.143,.147,.146]],12);
    oval(chest,brass,0,.486,.127,.027,.024,.012,5);
  }else{
    if(!seat)loft(waist,coat,[[-.295,.207,.181,-.041],[-.102,.199,.15],[.13,.164,.122]],10);
    plate(chest,shirt,[[-.085,.499,.127],[0,.266,.174],[.085,.5,.127]]);
    if(!worker){
      for(const side of [-1,1])plate(chest,0x27282b,[[.084*side,.504,.131],[.14*side,.412,.135],[0,.167,.173]]);
      rod(chest,boot,-.048,.469,.148,.048,.469,.148,.023,4);
    }else loft(chest,leather,[[.067,.183,.144],[.106,.173,.133]],10);
    for(let k=0;k<4;k++)oval(chest,brass,.017,.319-.058*k,.145-k*.006,.008,.008,.006,4);
  }
  for(const side of [-1,1]){
    const arm=joint(chest,side*.193,.443),elbow=joint(arm,0,-.292,0);
    arm.rotation.z=side*(woman ? .184:.118);
    const puff=woman&&year>=1896&&!worker ? .1:.073;
    loft(arm,coat,[[-.315,.054,.057],[-.139,.069,.076],[-.029,puff,puff+.008],[.051,.054,.059]],7);
    loft(elbow,coat,[[-.264,.047,.048],[-.078,.058,.063],[.015,.055,.062]],7);
    loft(elbow,cuff,[[-.282,.045,.045],[-.253,.05,.052]],7);
    oval(elbow,worker?complexion:woman?linen:leather,0,-.325,.015,.037,.066,.044,5);
    arms.push({arm,elbow,side});
    if(!woman&&worker&&!seat&&side===1&&i%2){
      rod(elbow,leather,0,-.316,.015,0,-.417,.015,.012,5);
      box(elbow,0x76452a,0,-.506,.012,.13,.204,.314);
      box(elbow,leather,0,-.451,.012,.136,.016,.321);
    }
    const thigh=joint(waist,.088*side,0),shin=joint(thigh,0,-.453),foot=joint(shin,0,-.44);
    if(!woman){
      loft(thigh,coat,[[-.457,.075,.079],[-.164,.089,.096],[.039,.087,.093]],7);
      loft(shin,worker?boot:coat,[[-.436,.061,.063],[-.213,.077,.083],[.015,.075,.078]],7);
    }else loft(shin,boot,[[-.436,.055,.059],[-.24,.068,.076]],6);
    loft(foot,boot,[[-.09,.065,.153,.065],[-.056,.069,.156,.065],[-.015,.061,.105,.025],[.034,.055,.066,-.006]],7);
    if(seat){
      thigh.rotation.x=-1.426;
      shin.rotation.x=1.157;
      foot.rotation.x=.269;
    }
    legs.push({thigh,shin,foot,side});
  }
  return {waist,chest,head,arms,legs,woman};
}

function horse(b,car,index){
  const {joint,loft,oval,rod}=b;
  const chest=joint(car),neck=joint(chest,0,1.34,.47),head=joint(neck,0,.539,.468);
  const tail=joint(chest,0,1.45,-.883);
  const coat=index?0x523629:0x914c2a,hide=index?0x694836:0xab633c;
  const dark=index?0x291f1c:0x3c241e,blaze=0xd9c5a4;
  // Barrel, croup, withers and sternum form one continuous surface.
  loft(chest,coat,[[-.972,.092,.142,1.294],[-.876,.258,.292,1.285],
    [-.65,.339,.359,1.251],[-.373,.313,.313,1.236],[-.057,.371,.342,1.176],
    [.208,.371,.346,1.199],[.432,.34,.371,1.248],[.612,.282,.321,1.233],[.789,.18,.233,1.221],[.827,.113,.126,1.213]],12,true);
  loft(neck,coat,[[-.205,.239,.304,-.006],[.06,.258,.294,.098],
    [.26,.197,.267,.212],[.419,.157,.245,.313],[.615,.109,.157,.419],[.667,.067,.083,.44]],10);
  loft(neck,dark,[[.111,.073,.202,-.076],[.296,.093,.158,.041],[.493,.082,.136,.173],[.669,.054,.112,.368]],8);
  loft(head,hide,[[-.179,.076,.096,.006],[-.07,.152,.171,-.036],[.084,.162,.17,-.072],
    [.185,.126,.169,-.151],[.338,.112,.151,-.249],[.478,.114,.125,-.358],[.537,.09,.092,-.386]],10,true);
  loft(head,dark,[[.429,.112,.125,-.343],[.506,.116,.117,-.379],[.566,.079,.077,-.388]],8,true);
  if(!index){
    rod(head,blaze,0,.102,.097,0,-.095,.338,.029,6,.015);
    rod(head,blaze,0,-.096,.337,0,-.251,.502,.016,6,.027);
  }
  for(const side of [-1,1]){
    const sign=side;
    loft(head,coat,[[.041,.049,.061,-.036,.078*sign],[.182,.047,.054,-.016,.096*sign],
      [.308,.014,.019,.043,.115*sign]],6);
    oval(head,dark,.098*sign,.181,.019,.027,.082,.019,5);
    oval(head,0x1b1312,.138*sign,-.028,.153,.028,.021,.028,6);
    oval(head,0xf0dab4,.156*sign,-.021,.165,.007,.009,.007,4);
    oval(head,0x190e0d,.092*sign,-.353,.519,.025,.024,.034,5);
    rod(head,leather,.141*sign,.085,0,.125*sign,-.382,.403,.015,4);
    rod(head,leather,.126*sign,-.382,.403,.074*sign,-.252,.442,.017,4);
    rod(head,leather,.156*sign,-.136,.099,.11*sign,-.399,.386,.013,4);
    oval(head,brass,.136*sign,-.387,.392,.024,.027,.031,6);
    oval(head,brass,.155*sign,.014,.06,.017,.018,.016,5);
    // Traces, shafts and rein. The last section follows the driver's hands.
    rod(car,0x694127,side*.424,1.133,.486,side*.622,.91,-1.817,.034,7,.055);
    rod(car,leather,side*.42,1.135,.486,side*.468,.864,-1.641,.019,4);
    rod(car,boot,side*.355,1.084,.41,side*.362,1.372,.482,.039,5);
    for(let k=0;k<5;k++)oval(car,brass,side*.394,1.135+.049*k,.442+.009*k,.009,.014,.018,4);
    rod(car,leather,side*.153,1.505,1.345,side*.359,1.453,.1,.008);
    rod(car,leather,side*.359,1.453,.1,side*.226,1.465,-1.617,.008);
  }
  rod(head,leather,-.085,-.251,.452,.085,-.251,.452,.017,4);
  rod(head,leather,-.145,.063,.087,.145,.063,.087,.017,4);
  // Curving padded collar, belly band and rump strap.
  for(const [z,y,a,d,r,color] of [[.545,1.27,.363,.398,.044,leather],[-.025,1.189,.378,.347,.023,boot],[-.685,1.272,.346,.341,.019,leather]]){
    for(let k=0;k<12;k++){
      const q=k*tau/12,v=(k+1)*tau/12;
      rod(chest,color,a*cos(q),y+d*sin(q),z+.13*sin(q),a*cos(v),y+d*sin(v),z+.13*sin(v),r,5);
    }
  }
  loft(tail,dark,[[-1.06,.036,.042,-.289],[-.868,.091,.081,-.246],
    [-.582,.114,.092,-.205],[-.196,.078,.071,-.147],[.026,.065,.119,-.032]],7);
  const legs=[];
  for(const front of [true,false])for(const side of [-1,1]){
    const thigh=joint(chest,side*.206,1.164,front ? .537:-.643);
    const shank=joint(thigh,0,-.595),hoof=joint(shank,0,-.56);
    const sock=index?(front&&side<0):!front;
    loft(thigh,coat,front?
      [[-.61,.069,.067],[-.491,.062,.073],[-.29,.088,.091,-.032],[-.103,.116,.141,-.061],[.089,.128,.167],[.241,.075,.108,.037]]:
      [[-.628,.07,.076],[-.512,.074,.096,.008],[-.306,.104,.156,.054],[-.155,.137,.201,.102],[.053,.161,.225,.047],[.236,.114,.176,-.012]],8);
    loft(shank,dark,[[-.561,.047,.055],[-.469,.059,.068],[-.37,.044,.048],[-.071,.048,.061],[.024,.067,.078]],7);
    if(sock)loft(shank,blaze,[[-.56,.051,.061],[-.469,.061,.069],[-.365,.047,.051],[-.286,.05,.057]],7);
    loft(hoof,0x251e1d,[[-.097,.086,.112,.039],[-.077,.084,.108,.039],[-.006,.068,.079,.021],[.047,.05,.056]],8);
    legs.push({thigh,shank,hoof,front,phase:(side<0?0:.5)+(front ? .25:0)});
  }
  return {chest,neck,head,legs,tail};
}

// Each lane has a known direction. Look ahead on the straight segment and
// slow before the visitor. Advance the gait and the actual distance together
// so that neither hooves nor wheels slide when a carriage waits.
export function paceAlongLane(x,z,heading,viewer,coach=false){
  if(!viewer||Math.abs(x-viewer.x)>(coach?1.2:.68))return 1;
  const ahead=(viewer.z-z)*cos(heading);
  if(ahead<0)return 1;
  const f=Math.max(0,Math.min(1,(ahead-(coach?1.38:.73))/(coach?3.1:1.18)));
  return f*f*(3-2*f);
}

function carriage(b,index,year,city,obstacles){
  const {joint,contact,loft,box,oval,rod}=b;
  const car=joint(),mount=horse(b,car,index),coach=joint(car);
  const lacquer=index?0x49292b:city==='spb'?0x203633:0x263348;
  const stripe=index?0xad874a:0xbf864d;
  const wheels=[],seat=0x4c2f27;
  for(const [z,r] of [[-1.871,.413],[-3.324,.558]]){
    rod(car,0x342d27,-.818,r,z,.818,r,z,.045,8);
    for(const side of [-1,1]){
      const hub=joint(car,side*.802,r,z);
      for(let k=0;k<18;k++){
        const a=k*tau/18,d=(k+1)*tau/18;
        rod(hub,boot,0,cos(a)*(r-.024),sin(a)*(r-.024),0,cos(d)*(r-.024),sin(d)*(r-.024),.034,5);
        if(k%3!==2)rod(hub,0x60422f,0,0,0,0,cos(a)*(r-.033),sin(a)*(r-.033),.018,4,.013);
      }
      rod(hub,leather,-.088,0,0,.088,0,0,.093,10);
      rod(hub,stripe,.079*side,0,0,.1*side,0,0,.067,8);
      oval(hub,boot,.106*side,0,0,.024,.029,.029,4);
      wheels.push({hub,r});
      for(const end of [-1,1]){
        rod(car,0x393331,side*.571,r,z,side*.579,.742,z+.346*end,.033,4);
        rod(car,0x30251d,side*.571,r+.117,z,side*.571,.721,z+.398*end,.016,4);
      }
    }
  }
  box(coach,boot,0,.761,-2.643,1.199,.177,2.05);
  box(coach,lacquer,0,.916,-2.69,1.221,.259,1.851);
  box(coach,seat,0,1.054,-2.023,1.295,.134,.54);
  box(coach,0x612d2c,0,1.069,-3.314,1.215,.171,.552);
  box(coach,lacquer,0,1.335,-3.53,1.289,.611,.171);
  box(coach,seat,0,1.346,-3.453,1.237,.581,.096);
  box(coach,boot,0,.561,-1.517,1.055,.11,.369);
  for(const side of [-1,1]){
    box(coach,lacquer,.612*side,1.153,-3.158,.109,.384,.827);
    box(coach,stripe,.672*side,1.309,-3.156,.013,.021,.832);
    box(coach,stripe,.619*side,.985,-2.68,.014,.023,1.906);
    box(coach,stripe,.619*side,.873,-2.671,.016,.017,1.87);
    box(coach,0x362621,.753*side,.577,-2.486,.332,.054,.437);
    rod(coach,0x202019,side*.619,.804,-2.52,side*.846,.573,-2.521,.022);
    rod(coach,brass,side*.596,1.027,-1.792,side*.693,1.301,-1.771,.017);
    box(coach,0xe1bd77,side*.693,1.361,-1.771,.093,.128,.093);
    box(coach,boot,side*.693,1.432,-1.771,.106,.031,.111);
    for(let k=0;k<4;k++){
      const h=1.587-.063*k,z=-3.523-.059*k;
      if(side===1)rod(coach,boot,-.662,h,z,.662,h,z,.084,8);
      rod(coach,brass,side*.657,1.155,-2.839,side*.657,h,z,.013,4);
    }
    for(let k=0;k<6;k++)oval(coach,brass,.672*side,1.275,-2.83-.124*k,.013,.014,.014,4);
  }
  const driver=person(b,coach,index+47,year,false,true,true);
  driver.waist.position.set(0,1.191,-2.056);
  for(const {arm,elbow} of driver.arms){arm.rotation.x=-.391;elbow.rotation.x=-1.562;}
  const guest=person(b,coach,13+index,year,false,false,true);
  guest.waist.position.set(index ? .134:-.136,1.228,-3.318);
  for(const {arm,elbow} of guest.arms){arm.rotation.x=-.113;elbow.rotation.x=-1.474;}
  const hit=[.45,-.352,-1.124,-1.948,-2.789,-3.386].map((z,k)=>{
    const disc={x:0,z:0,r:k<3 ? .53:.867};
    obstacles.push(disc);
    return {z,disc};
  });
  contact(car,0,0,.854,1.455,.63);
  contact(car,0,-2.644,1.381,1.993,.75);
  const speed=1.48,step=index?1.628:1.556;
  let travelTime=0;
  return (time,hour,viewer,dt)=>{
    if(viewer){
      const p=car.position;
      travelTime+=dt*paceAlongLane(p.x,p.z,car.rotation.y,viewer,true);
    }else travelTime=time;
    // Move in closed loops. Turning circles are beyond the walkable area.
    const dist=travelTime*speed;
    path(car,dist+(index?185:82)+(city==='spb'?0:1.61),0,2.069);
    car.position.y=-.085;
    const bearing=car.rotation.y;
    for(const {z,disc} of hit){
      disc.x=car.position.x+z*sin(bearing);
      disc.z=car.position.z+z*cos(bearing);
    }
    const cycles=dist/step,phase=tau*cycles,roll=sin(phase*2);
    for(const {hub,r} of wheels)hub.rotation.x=wrap(dist/r,tau);
    mount.chest.position.y=.018*roll;
    mount.neck.rotation.x=.062*sin(phase*2+.398);
    mount.head.rotation.x=.047*sin(phase*2-1);
    mount.head.rotation.y=.069*sin(.88*time+index);
    mount.tail.rotation.z=.145*sin(phase*.5);
    mount.tail.rotation.x=.08*sin(phase+.35);
    for(const {thigh,shank,hoof,front,phase:offset} of mount.legs){
      stride(cycles+offset,step,.179,.602,thigh,shank,hoof,.595,.56,1.067+.018*roll,!front);
    }
    coach.position.y=.009*sin(phase*1.97);
    coach.rotation.z=.009*sin(phase);
    driver.chest.rotation.x=.099+.023*sin(phase);
    driver.head.rotation.y=.092*sin(.761*time+hour);
    guest.head.rotation.y=.336*sin(.566*time+index);
  };
}

function path(object,travel,x,r){
  const run=117,arc=Math.PI*r;
  let d=wrap(travel,2*(run+arc)),angle=0,z;
  if(d<run)z=-83+d;
  else if((d-=run)<arc){angle=d/r;z=34+r*sin(angle);}
  else if((d-=arc)<run){angle=Math.PI;z=34-d;}
  else{angle=Math.PI+(d-run)/r;z=-83+r*sin(angle);}
  object.position.x=x-r*cos(angle);object.position.z=z;
  object.rotation.y=angle;
}

function passer(b,index,year,city,travel,left,standing,obstacles){
  const root=b.joint(),woman=index%5===2||index%5===3||index%5===0;
  const worker=index%4===2||index%7===0||index%7===6;
  const p=person(b,root,index,year,woman,worker);
  const scale=(woman ? .92:.962)+.006*((index*13)%16);
  root.scale.setScalar(scale);b.contact(root,0,0,woman ? .533:.458,.644,.692);
  const area={x:0,z:0,r:woman ? .31:.243};
  obstacles.push(area);
  const speed=left?1.235:1.092;
  const length=scale*(woman?1.105:1.201);
  const side=index%2?-1:1;
  let travelTime=0;
  return (time,hour,viewer,dt)=>{
    if(viewer&&!standing){
      const pos=root.position;
      travelTime+=dt*paceAlongLane(pos.x,pos.z,root.rotation.y,viewer);
    }else travelTime=time;
    const beat=travelTime*speed/length+index*.113;
    const phase=beat*tau,breath=sin(time*1.447+index);
    if(standing){
      root.position.set(5.978,0,travel);
      root.rotation.y=(side>0?-.24:Math.PI+.423);
    }else{
      path(root,travel+travelTime*speed+(city==='spb'?0:1.302),left?-4.282:5.033,left ? .394:.405);
      root.position.x+=.071*sin(travelTime*.432+index);
    }
    area.x=root.position.x;area.z=root.position.z;
    const bob=standing?0:-.018*cos(phase*2-.654);
    p.waist.position.set(standing ? .019*side:.027*sin(phase),.925+bob,0);
    p.chest.rotation.y=standing ? .063*breath:-.097*cos(phase);
    p.chest.rotation.x=.03+.012*breath;
    p.head.rotation.x=(standing ? .047:.021)*sin(time*1.461+index);
    p.head.rotation.y=.175*sin(time*.759+index+hour*.55);
    for(const {side:s,arm,elbow} of p.arms){
      const gesture=standing&&s===side?(.5+.5*sin(time*.653+index))**3:0;
      arm.rotation.x=standing?-.144*gesture:.077+s*.352*cos(phase-.191);
      elbow.rotation.x=standing?-.263-gesture*1.186:-.25-s*.126*cos(phase);
    }
    for(const {side:s,thigh,shin,foot} of p.legs){
      if(standing){
        thigh.rotation.x=-.202+s*.122;shin.rotation.x=.392;foot.rotation.x=-.19-s*.122;
      }else stride(beat+(s===1?0:.5),length/scale,.101,.588,thigh,shin,foot,.453,.44,.835+bob);
    }
  };
}

export function createLife(T,group,city,year){
  const root=new T.Group();
  root.name='Street life · U';
  group.add(root);
  const b=workshop(T,root),obstacles=[],actions=[];
  actions.push(carriage(b,0,year,city,obstacles),carriage(b,1,year,city,obstacles));
  // Stagger sight lines. The two walking circuits leave room near shop doors.
  const circuits=[[5,21,42,58,67,76,89.2,111,138,165,183,202,222],
    [12,33,54,64,74,91,114,144.6,163,185,214,231]];
  for(const [side,offsets] of circuits.entries())for(const [i,start] of offsets.entries())
    actions.push(passer(b,i+side*13,year,city,start,!side,false,obstacles));
  for(const [i,z] of [7.9,8.98,-16,-14.9].entries())
    actions.push(passer(b,26+i,year,city,z,false,true,obstacles));
  const release=b.seal();
  let last=0;
  function update(elapsedSeconds,hourDecimal=12,viewer){
    const dt=Math.max(0,Math.min(.125,elapsedSeconds-last));
    last=elapsedSeconds;
    for(const advance of actions)advance(elapsedSeconds,hourDecimal,viewer,dt);
  }
  update(0);
  return {update,obstacles,dispose(){
    root.removeFromParent();release();root.clear();actions.length=0;obstacles.length=0;
  }};
}
