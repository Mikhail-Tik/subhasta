/* field3d/room/shapes/ipatiev.ts — the things of the Ipatiev house (data/eras/timemachine/ipatiev-1918.ts) one can look at closely, R-16:
   the pictures on its walls, painted by us in a general way after what the inventory says of them (Sokolov, 1925, pp. 155—158), no
   particular picture copied (field3d/room/furniture.ts):
   - ipatiev-field: the big landscape of the hall, a forest's edge and a field of grain in the wind («Лѣсъ и волнующаяся нива», a copy
     after Shishkin, p. 156), in a wide gilt frame;
   - ipatiev-varnish: a picture of the drawing room whose subject the inventory does not name: dark old varnish, a gilt frame;
   - ipatiev-wood-black: a forest landscape by Voronkov in a black carved frame (the dining room, p. 157);
   - ipatiev-pierrot: the watercolour of a Pierrot playing a mandolin over the small cupboard of the dining room (p. 158). */

import type { Feel, Shape } from '../props';
import { paintingFieldGeometry, paintingPierrotGeometry, paintingVarnishGeometry, paintingWoodBlackGeometry } from '../furniture';

export const SHAPES_IPATIEV: Record<string, Shape> = {
  'ipatiev-field': () => paintingFieldGeometry(),
  'ipatiev-varnish': () => paintingVarnishGeometry(),
  'ipatiev-wood-black': () => paintingWoodBlackGeometry(),
  'ipatiev-pierrot': () => paintingPierrotGeometry(),
};
export const FEEL_IPATIEV: Record<string, Feel> = { 'ipatiev-field': 'wood', 'ipatiev-varnish': 'wood', 'ipatiev-wood-black': 'wood', 'ipatiev-pierrot': 'paper' };
