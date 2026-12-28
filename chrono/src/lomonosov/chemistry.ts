/* The sum on the scales. School atomic masses (as the exam's table rounds them); copper burnt through: 2Cu + O₂ = 2CuO. */
export const AR = { Cu: 64, O: 16 } as const;

/** grams of oxygen that `copper` grams take up when they burn through to copper(II) oxide */
export const oxygenFor = (copper: number): number => copper / AR.Cu * AR.O;
/** what lies in the dish when the share `burnt` (0 to 1) of the copper has turned to oxide */
export const massOf = (copper: number, burnt: number): number => copper + oxygenFor(copper) * burnt;

/** the filings of this scene, grams: ours, not a figure of 1756 (none has come down) */
export const COPPER = 6.4;

export const grams = (m: number): string => m.toFixed(2).replace('.', ',') + '\u00a0г';
