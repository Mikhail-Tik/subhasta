/* D-58: the opening words of a scene, read on the haze while its picture is still being built: whole sentences of its lede, as
   many as fit in about two lines on a wide screen (one sentence at least). */
export function openingWords(text: string, most = 190): string {
  let said = '';
  for (const part of text.match(/[^.!?…]+[.!?…]+[»"”)]?\s*/g) ?? [text]) {
    if (said && said.length + part.length > most) break;
    said += part;
  }
  return (said || text).trim();
}
