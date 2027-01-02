import { DataTexture, LinearFilter, LinearMipmapLinearFilter, RepeatWrapping } from 'three'

// Seamless capillary-wave normals and two independent bands of turbulence.
// Interpolate the slopes at sub-pixel scales by mipmapping them together.
export function ripples() {
  const n = 512
  const values = new Float32Array(n*n)
  let seed = 123
  for (let k = 0; k < values.length; k++) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    values[k] = seed / 4294967296 - .5
  }
  function layer(x: number, y: number, size: number) {
    x *= size/n
    y *= size/n
    const i = Math.floor(x), j = Math.floor(y), m = size-1
    const a = x-i, b = y-j
    const u = a*a*(3-2*a), v = b*b*(3-2*b)
    const row = (r: number) => values[(i&m)+n*(r&m)]*(1-u) + values[((i+1)&m)+n*(r&m)]*u
    return (1-v)*row(j)+v*row(j+1)
  }
  const surface = new Float32Array(n*n)
  const bytes = new Uint8ClampedArray(4*n*n)
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const k = x+n*y
    const a = x+20*layer(x,y,8), b = y+18*layer(y,x,8)
    const broad = layer(a,b,16)+.64*layer(a,b,32)+.36*layer(a,b,64)
    const fine = layer(a,b,128)+.63*layer(a,b,256)+.31*values[k]
    surface[k] = broad+.12*fine
    bytes[4*k+2] = 128+160*broad
    bytes[4*k+3] = 128+172*fine
  }
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const at = (i: number,j: number) => surface[(i&(n-1))+n*(j&(n-1))]
    const k = 4*(x+n*y)
    bytes[k] = 128+490*(at(x+1,y)-at(x-1,y))
    bytes[k+1] = 128+490*(at(x,y+1)-at(x,y-1))
  }
  const map = new DataTexture(new Uint8Array(bytes.buffer),n,n)
  map.wrapS = map.wrapT = RepeatWrapping
  map.magFilter = LinearFilter
  map.minFilter = LinearMipmapLinearFilter
  map.generateMipmaps = map.needsUpdate = true
  return map
}
