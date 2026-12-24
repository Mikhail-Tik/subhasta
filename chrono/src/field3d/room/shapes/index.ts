/* field3d/room/shapes/index.ts — the scenes' own shapes, gathered: one file a scene, so that scenes made side by side never write
   into the same file. props.ts merges these into SHAPES and FEEL. */

import type { Shape, Feel } from '../props';
import { SHAPES_KYIV, FEEL_KYIV } from './kyiv';
import { SHAPES_PUSHKIN, FEEL_PUSHKIN } from './pushkin';
import { SHAPES_TOLSTOY, FEEL_TOLSTOY } from './tolstoy';
import { SHAPES_DOSTOEVSKY, FEEL_DOSTOEVSKY } from './dostoevsky';
import { SHAPES_NOVGOROD, FEEL_NOVGOROD } from './novgorod';
import { SHAPES_VOYAGES, FEEL_VOYAGES } from './voyages';
import { SHAPES_STREETS, FEEL_STREETS } from './streets';
import { SHAPES_FILI, FEEL_FILI } from './fili';
import { SHAPES_POKLONNAYA, FEEL_POKLONNAYA } from './poklonnaya';
import { SHAPES_TARUTINO, FEEL_TARUTINO } from './tarutino';
import { SHAPES_MALOYAROSLAVETS, FEEL_MALOYAROSLAVETS } from './maloyaroslavets';
import { SHAPES_PETROVSKY, FEEL_PETROVSKY } from './petrovsky';
import { SHAPES_PETROGRAD, FEEL_PETROGRAD } from './petrograd';
import { SHAPES_NARVA, FEEL_NARVA } from './narva';
import { SHAPES_FIELD1812, FEEL_FIELD1812 } from './field1812';
import { SHAPES_NIKOLSKOE, FEEL_NIKOLSKOE } from './nikolskoe';
import { SHAPES_MKHT, FEEL_MKHT } from './mkht';
import { SHAPES_ORCHARD, FEEL_ORCHARD } from './orchard';
import { SHAPES_PRECHISTENKA, FEEL_PRECHISTENKA } from './prechistenka';
import { SHAPES_IPATIEV, FEEL_IPATIEV } from './ipatiev';

<<<<<<< HEAD
export const SCENE_SHAPES: Record<string, Shape> = { ...SHAPES_KYIV, ...SHAPES_PUSHKIN, ...SHAPES_TOLSTOY, ...SHAPES_DOSTOEVSKY, ...SHAPES_NOVGOROD, ...SHAPES_VOYAGES, ...SHAPES_STREETS, ...SHAPES_FILI, ...SHAPES_POKLONNAYA, ...SHAPES_TARUTINO, ...SHAPES_MALOYAROSLAVETS, ...SHAPES_PETROVSKY, ...SHAPES_PETROGRAD, ...SHAPES_NARVA, ...SHAPES_FIELD1812, ...SHAPES_NIKOLSKOE, ...SHAPES_MKHT, ...SHAPES_ORCHARD, ...SHAPES_PRECHISTENKA };
export const SCENE_FEEL: Record<string, Feel> = { ...FEEL_KYIV, ...FEEL_PUSHKIN, ...FEEL_TOLSTOY, ...FEEL_DOSTOEVSKY, ...FEEL_NOVGOROD, ...FEEL_VOYAGES, ...FEEL_STREETS, ...FEEL_FILI, ...FEEL_POKLONNAYA, ...FEEL_TARUTINO, ...FEEL_MALOYAROSLAVETS, ...FEEL_PETROVSKY, ...FEEL_PETROGRAD, ...FEEL_NARVA, ...FEEL_FIELD1812, ...FEEL_NIKOLSKOE, ...FEEL_MKHT, ...FEEL_ORCHARD, ...FEEL_PRECHISTENKA };
=======
export const SCENE_SHAPES: Record<string, Shape> = { ...SHAPES_KYIV, ...SHAPES_PUSHKIN, ...SHAPES_TOLSTOY, ...SHAPES_DOSTOEVSKY, ...SHAPES_NOVGOROD, ...SHAPES_VOYAGES, ...SHAPES_STREETS, ...SHAPES_FILI, ...SHAPES_POKLONNAYA, ...SHAPES_TARUTINO, ...SHAPES_MALOYAROSLAVETS, ...SHAPES_PETROVSKY, ...SHAPES_PETROGRAD, ...SHAPES_NARVA, ...SHAPES_FIELD1812, ...SHAPES_NIKOLSKOE, ...SHAPES_MKHT, ...SHAPES_PRECHISTENKA, ...SHAPES_IPATIEV };
export const SCENE_FEEL: Record<string, Feel> = { ...FEEL_KYIV, ...FEEL_PUSHKIN, ...FEEL_TOLSTOY, ...FEEL_DOSTOEVSKY, ...FEEL_NOVGOROD, ...FEEL_VOYAGES, ...FEEL_STREETS, ...FEEL_FILI, ...FEEL_POKLONNAYA, ...FEEL_TARUTINO, ...FEEL_MALOYAROSLAVETS, ...FEEL_PETROVSKY, ...FEEL_PETROGRAD, ...FEEL_NARVA, ...FEEL_FIELD1812, ...FEEL_NIKOLSKOE, ...FEEL_MKHT, ...FEEL_PRECHISTENKA, ...FEEL_IPATIEV };
>>>>>>> origin/main
