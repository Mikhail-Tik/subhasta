import { DataTexture, LinearFilter, LinearMipmapLinearFilter, RepeatWrapping } from 'three'
import { seed } from './relief'

// A tile of angular grains. RG encode the direction of the little facets,
// B is the colour variation and A the sparkle of quartz.
export function grains() {
  const n = 512, a = new Uint8ClampedArray(n*n*4), rng = seed(410)
  const peaks = new Float32Array(n*n)
  for(let i=0;i<76000;i++) {
    const x = rng()*n, y = rng()*n, r = .58+1.6*rng()+3.1*rng()**14
    const value = rng()**1.5, glint = rng()**4
    const width = .52+.82*rng()
    for(let j=Math.floor(y-r);j<=y+r;j++)for(let k=Math.floor(x-r*width);k<=x+r*width;k++) {
      const p = (j&(n-1))*n+(k&(n-1))
      const dx = (k-x)/r/width, dy = (j-y)/r
      const h = (1-dx*dx-dy*dy)*r
      if(h<=peaks[p])continue
      peaks[p] = h
      a[4*p] = 128+dx*125
      a[4*p+1] = 128+dy*125
      a[4*p+2] = (62+175*value)*(.57+.43*h/r)
      a[4*p+3] = glint*255
    }
  }
  const map = new DataTexture(new Uint8Array(a.buffer),n,n)
  map.wrapS = map.wrapT = RepeatWrapping
  map.magFilter = LinearFilter
  map.minFilter = LinearMipmapLinearFilter
  map.needsUpdate = map.generateMipmaps = true
  return map
}
