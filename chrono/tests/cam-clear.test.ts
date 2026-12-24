/* A figure at the eye thins out only when the eye is all but inside it (board A-22): a step off, everyone is drawn whole. */
import { describe, expect, it } from 'vitest';
import { CAM_CLEAR } from '../src/field3d/room/people';
import { PERSON_CLEAR } from '../src/field3d/room/arrival';

describe('a figure at the eye', () => {
  it('thins out nearer than the walk in ever passes a still person, and not a step farther', () => {
    expect(CAM_CLEAR).toBeGreaterThan(0.3);
    expect(CAM_CLEAR).toBeLessThan(PERSON_CLEAR);
  });
});
