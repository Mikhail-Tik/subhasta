import {
  DoubleSide, MeshPhongMaterial, RepeatWrapping, SRGBColorSpace, TextureLoader, Vector2,
} from 'three'

const files = import.meta.glob<string>('./mats/*.webp',{eager:true,query:'?url&no-inline',import:'default'})
export async function materials() {
  const loader = new TextureLoader()
  const read = async (id: string, colour = true) => {
    const image = await loader.loadAsync(files['./mats/'+id+'.webp'])
    image.wrapS = image.wrapT = RepeatWrapping
    image.anisotropy = 4
    if (colour) image.colorSpace = SRGBColorSpace
    return image
  }
  const surface = async (id: string, detail: number, specular: number) => {
    const [map,normalMap] = await Promise.all([read(id),read(id+'-n',false)])
    return new MeshPhongMaterial({
      map,normalMap,normalScale:new Vector2(detail,detail),specular,
      vertexColors:true,side:DoubleSide,shininess:23,
    })
  }
  const [wood,rock,soil,linen,pines] = await Promise.all([
    surface('rough_wood',.87,0x302b26),surface('rock_boulder_cracked',1.17,0x34383a),
    surface('forest_ground_04',.73,0x090909),surface('rough_linen',.81,0x050404),read('pines'),
  ])
  // Dull fibres and twisted warp strands, on the same UV as the coarse folds.
  linen.onBeforeCompile = shader => {
    shader.fragmentShader = shader.fragmentShader.replace('#include <map_fragment>', `
      #include <map_fragment>
      vec2 st = vMapUv;
      float t = st.x + .0018*sin(st.y*57.);
      vec2 thread = sin(438.*vec2(t,st.y));
      float burlap = thread.x*.14+thread.y*.16+.09*thread.x*thread.y;
      float fibre = fract(sin(dot(floor(st*vec2(177.,640.)),vec2(42.52,91.42)))*1236.27);
      float speck = fract(sin(dot(floor(st*vec2(370.,320.)),vec2(67.41,98.76)))*4493.1);
      float grit = .78+.21*fibre+.22*speck + burlap;
      diffuseColor.rgb *= mix(grit,1.,smoothstep(.006,.03,fwidth(t)));
      float seam = abs(fract(st.x)-.5);
      float stripe = abs(seam-.305);
      diffuseColor.rgb *= 1.-.44*(1.-smoothstep(.001,.003,seam));
      if (st.y>1.) {
        float ink = (1.-smoothstep(.01,.016,stripe))+.84*(1.-smoothstep(.003,.006,abs(stripe-.025)));
        diffuseColor.rgb *= 1.-ink*vec3(.18,.53,.49)*grit;
      }
    `)
  }
  rock.onBeforeCompile = shader => {
    shader.fragmentShader = shader.fragmentShader.replace('#include <map_fragment>', `
      #include <map_fragment>
      vec3 stone = texture2D(map, vMapUv*3.12).rgb;
      float crack = dot(stone,vec3(.4,.35,.25));
      diffuseColor.rgb *= vec3(.87,.99,1.09)*(.52+1.35*crack);
    `)
  }
  const plain = new MeshPhongMaterial({vertexColors:true,side:DoubleSide,specular:0x0e0c0b})
  const metal = new MeshPhongMaterial({vertexColors:true,specular:0x807970,shininess:41})
  return {wood,rock,soil,linen,pines,plain,metal}
}
export type Materials = Awaited<ReturnType<typeof materials>>
