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
