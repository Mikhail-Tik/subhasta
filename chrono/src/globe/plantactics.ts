/* globe/plantactics.ts — «Тактика сверху», one switch for the page: ui/tactics.ts turns it, the plan on the globe (globe/field.ts, a
   part read on the way down to a field) and the ground (field3d/tactics.ts) draw by it. Here, apart from both, so that the first
   screen holds the switch without the plan. */

/** `on`: the layer is shown; `focus`: the phase picked in the panel, -1 for none. */
export const planTactics = { on: false, focus: -1 };
