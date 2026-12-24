/**
 * Fault injection lab: what one fault does to the shop, depending on which protections exist.
 * Durations and percentages are teaching assumptions, not measurements.
 */

export type FaultId = 'hardware' | 'bad-input' | 'slow-dependency' | 'bad-config';

export interface Protections {
  /** Three app servers behind a load balancer instead of one. */
  redundancy: boolean;
  /** A process manager restarts a crashed process within seconds. */
  autoRestart: boolean;
  /** Unexpected input is rejected with an error instead of crashing the process. */
  inputValidation: boolean;
  /** Calls to other services give up after 2 seconds. */
  timeouts: boolean;
  /** New code or config goes to one server first and stops if it looks unhealthy. */
  gradualRollout: boolean;
  /** One command puts the previous version back. */
  quickRollback: boolean;
}

export interface FaultOutcome {
  /** Share of customer requests that still work while the incident lasts (0 to 1). */
  served: number;
  /** How long the incident lasts, in minutes. */
  minutes: number;
  /** App servers hit by the fault directly. */
  serversHit: number;
  serversTotal: number;
  /** A failure means customers notice: less than 99% of requests work. */
  failure: boolean;
  /** Which protection made the difference, or which one was missing. */
  reason: ReasonId;
}

export type ReasonId =
  | 'redundancy-saved'
  | 'single-machine'
  | 'validation-saved'
  | 'crash-loop'
  | 'all-crashed'
  | 'timeout-saved'
  | 'cascade'
  | 'rollout-saved'
  | 'all-at-once';

/** Orders per minute during busy hours (20 orders a day over 12 hours, from m01-l02). */
export const ORDERS_PER_MINUTE = 20 / (12 * 60);

const TIME_TO_REPLACE_MACHINE_MIN = 60;
const TIME_TO_FIX_BY_HAND_MIN = 45;
const TIME_TO_ROLL_BACK_MIN = 2;

export const NO_PROTECTION: Protections = {
  redundancy: false,
  autoRestart: false,
  inputValidation: false,
  timeouts: false,
  gradualRollout: false,
  quickRollback: false,
};

function outcome(served: number, minutes: number, serversHit: number, serversTotal: number, reason: ReasonId): FaultOutcome {
  return { served, minutes, serversHit, serversTotal, failure: served < 0.99, reason };
}

export function injectFault(fault: FaultId, p: Protections): FaultOutcome {
  const total = p.redundancy ? 3 : 1;
  switch (fault) {
    // Random and independent: only one machine is hit.
    case 'hardware':
      return p.redundancy
        ? outcome(1, TIME_TO_REPLACE_MACHINE_MIN, 1, total, 'redundancy-saved')
        : outcome(0, TIME_TO_REPLACE_MACHINE_MIN, 1, total, 'single-machine');

    // Systematic: every copy runs the same code, so the same request crashes every copy.
    case 'bad-input':
      if (p.inputValidation) return outcome(1, TIME_TO_FIX_BY_HAND_MIN, 0, total, 'validation-saved');
      // Restarted processes take traffic again until the next bad request arrives.
      if (p.autoRestart) return outcome(0.6, TIME_TO_FIX_BY_HAND_MIN, total, total, 'crash-loop');
      return outcome(0, TIME_TO_FIX_BY_HAND_MIN, total, total, 'all-crashed');

    // The SMS provider answers in 30 s instead of 0.3 s.
    case 'slow-dependency':
      if (p.timeouts) return outcome(1, TIME_TO_FIX_BY_HAND_MIN, 0, total, 'timeout-saved');
      // Waiting requests hold connections and memory until even product pages stop.
      return outcome(0.1, TIME_TO_FIX_BY_HAND_MIN, total, total, 'cascade');

    // A wrong database password is deployed.
    case 'bad-config': {
      const minutes = p.quickRollback ? TIME_TO_ROLL_BACK_MIN : TIME_TO_FIX_BY_HAND_MIN;
      if (p.gradualRollout && p.redundancy) {
        // Only the first server gets it; the health check stops the rollout.
        return outcome(1, minutes, 1, total, 'rollout-saved');
      }
      return outcome(0, minutes, total, total, 'all-at-once');
    }
  }
}

/** Orders lost during the incident, if customers do not come back later. */
export function lostOrders(result: FaultOutcome): number {
  return ORDERS_PER_MINUTE * result.minutes * (1 - result.served);
}
