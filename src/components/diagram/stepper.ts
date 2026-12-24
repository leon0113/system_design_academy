/** State machine for step-by-step request flows: Play, Pause, Next, Previous, Reset. */
export interface StepperState {
  index: number;
  count: number;
  playing: boolean;
}

export type StepperAction =
  | { type: 'next' }
  | { type: 'prev' }
  | { type: 'reset' }
  | { type: 'play' }
  | { type: 'pause' }
  | { type: 'toggle' }
  | { type: 'goto'; index: number }
  /** Sent by the autoplay timer. */
  | { type: 'tick' };

export function initialStepper(count: number): StepperState {
  return { index: 0, count: Math.max(1, count), playing: false };
}

function clamp(index: number, count: number): number {
  return Math.min(Math.max(index, 0), count - 1);
}

export function stepperReducer(state: StepperState, action: StepperAction): StepperState {
  const last = state.count - 1;
  switch (action.type) {
    case 'next':
      return { ...state, index: clamp(state.index + 1, state.count), playing: false };
    case 'prev':
      return { ...state, index: clamp(state.index - 1, state.count), playing: false };
    case 'goto':
      return { ...state, index: clamp(action.index, state.count), playing: false };
    case 'reset':
      return { ...state, index: 0, playing: false };
    case 'play':
      // Playing from the last step starts again from the first.
      return { ...state, index: state.index === last ? 0 : state.index, playing: true };
    case 'pause':
      return { ...state, playing: false };
    case 'toggle':
      return stepperReducer(state, { type: state.playing ? 'pause' : 'play' });
    case 'tick':
      if (!state.playing) return state;
      if (state.index >= last) return { ...state, playing: false };
      return { ...state, index: state.index + 1, playing: state.index + 1 < last };
  }
}
