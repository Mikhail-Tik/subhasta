// Calm owns quality and the GPU fence. Quantise its input on displays
// which can send 75–144 callbacks a second. One slot, at most one frame.
// Don't catch up a hidden tab's missed frames.
export const maxPixels = 2_500_000;
export class Cadence {
  private next = -Infinity;
  accepts(now:number) {
    if (now < this.next - .4) return false;
    this.next = (now - this.next >= 1000 / 60 ? now : this.next) + 1000 / 60;
    return true;
  }
}

export function openBytes(bytes:ArrayBuffer) {
  if (bytes.byteLength < 4 || new DataView(bytes).getUint32(0) === 0x53424832)
    throw new Error('Файл дороги не открылся');
  return bytes;
}

// Vite may label the model with Content-Encoding: gzip. Fetch has
// already inflated such a response, whereas a static host sends gzip bytes.
export async function modelBytes(bytes:ArrayBuffer) {
  const header=new DataView(openBytes(bytes));
  if(header.getUint32(0,true)===0x46546c67)return bytes;
  if(header.getUint16(0)!==0x1f8b)throw new Error('Неизвестный формат моделей гонца');
  return new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
}
