/* field3d/fielddata.ts — a ground's companions in one file: its plan of the time, its watercourses and its streets' life, written by
   tools/pack.mjs as `<ground>-data.json` beside the relief. Where that file is missing (a development server before a pack), the
   separate files are read as before. Each part may be absent: null. */

export interface FieldData { plan: unknown; streams: unknown; life: unknown }

const json = (url: string, signal?: AbortSignal): Promise<unknown> =>
  fetch(url, { signal }).then((r) => (r.ok ? r.json() : null)).catch(() => null);

/** `ground` is the ground's relief file under the textures base, e.g. 'field/moscow-ground.png'. */
export async function readFieldData(base: string, ground: string, files: { streams?: string; life?: string }, signal?: AbortSignal): Promise<FieldData> {
  const stem = ground.replace(/-ground\.(json|png)$/, '');
  if (stem !== ground) {
    const whole = (await json(`${base}${stem}-data.json`, signal)) as Partial<FieldData> | null;
    if (whole && typeof whole === 'object') return { plan: whole.plan ?? null, streams: whole.streams ?? null, life: whole.life ?? null };
  }
  const [plan, streams, life] = await Promise.all([
    stem !== ground ? json(`${base}${stem}-plan1812.json`, signal) : Promise.resolve(null),
    files.streams ? json(base + files.streams, signal) : Promise.resolve(null),
    files.life ? json(base + files.life, signal) : Promise.resolve(null),
  ]);
  return { plan, streams, life };
}
