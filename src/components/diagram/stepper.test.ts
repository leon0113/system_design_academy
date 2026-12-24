import { describe, expect, it } from 'vitest';
import { initialStepper, stepperReducer, type StepperAction, type StepperState } from './stepper.ts';

const run = (state: StepperState, ...actions: StepperAction['type'][]) =>
  actions.reduce((s, type) => stepperReducer(s, { type } as StepperAction), state);

describe('stepper', () => {
  it('moves within bounds', () => {
    const s = initialStepper(3);
    expect(run(s, 'prev').index).toBe(0);
    expect(run(s, 'next', 'next', 'next').index).toBe(2);
    expect(run(s, 'next', 'next', 'reset').index).toBe(0);
  });

  it('plays step by step and stops at the last step', () => {
    let s = run(initialStepper(3), 'play');
    expect(s.playing).toBe(true);
    s = run(s, 'tick');
    expect(s).toMatchObject({ index: 1, playing: true });
    s = run(s, 'tick');
    expect(s).toMatchObject({ index: 2, playing: false });
    expect(run(s, 'tick')).toEqual(s);
  });

  it('restarts from the first step when playing at the end', () => {
    const s = run(initialStepper(3), 'next', 'next', 'play');
    expect(s).toMatchObject({ index: 0, playing: true });
  });

  it('manual navigation pauses playback', () => {
    expect(run(initialStepper(3), 'play', 'next').playing).toBe(false);
    expect(stepperReducer(run(initialStepper(3), 'play'), { type: 'goto', index: 9 })).toMatchObject({ index: 2, playing: false });
  });

  it('toggle switches between play and pause', () => {
    expect(run(initialStepper(2), 'toggle').playing).toBe(true);
    expect(run(initialStepper(2), 'toggle', 'toggle').playing).toBe(false);
  });
});
