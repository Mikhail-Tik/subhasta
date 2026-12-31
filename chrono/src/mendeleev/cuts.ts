// Seconds in touch.mp3. Source take list in briefs/mendeleev/etalon/README.md.
export const cuts = {
  cloth: [0.1, 0.26592],
  breath: [0.42841, 1.3],
  land: [1.79091, 0.72971],
  tap: [2.58311, 0.23032],
  ring: [2.87592, 1.35],
  card: [4.28841, 0.55],
  slip: [4.90091, 0.32],
  line: [5.2834, 0.12821],
  pen: [5.4741, 0.11299],
  drip: [5.64959, 0.14692],
  air: [5.859, 3.0],
  water: [8.9215, 3.45],
  spark: [12.43399, 0.11912],
  flame: [12.6156, 1.9],
  lamp: [14.5781, 6.8],
  dream: [21.44059, 8.5],
} as const;
export type Touch = keyof typeof cuts;
