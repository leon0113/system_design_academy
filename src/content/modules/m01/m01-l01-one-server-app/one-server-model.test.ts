import { describe, expect, it } from 'vitest';
import { maxOnlineUsers, simulateOneServer, statusFor } from './one-server-model';

describe('one server model', () => {
  it('100 online users barely touch the machine', () => {
    const result = simulateOneServer({ onlineUsers: 100, reportRunning: false, serverDown: false });
    expect(result.rps).toBe(10);
    expect(result.appMs).toBe(20);
    expect(result.dbMs).toBe(10);
    expect(result.utilization).toBeCloseTo(0.02);
    expect(result.status).toBe('ok');
  });

  it('without the report, the single Node core is the limit at 5,000 users', () => {
    expect(maxOnlineUsers(false)).toBe(5000);
    const result = simulateOneServer({ onlineUsers: 5000, reportRunning: false, serverDown: false });
    expect(result.limit).toBe('node');
    expect(result.utilization).toBeCloseTo(1);
  });

  it('the report steals database CPU, so the whole machine runs out at 4,000 users', () => {
    expect(maxOnlineUsers(true)).toBe(4000);
    const at3000 = simulateOneServer({ onlineUsers: 3000, reportRunning: true, serverDown: false });
    // 300 rps: app 600 + db 300 + report 800 = 1,700 of 2,000 ms.
    expect(at3000.limit).toBe('machine');
    expect(at3000.utilization).toBeCloseTo(0.85);
    expect(at3000.status).toBe('busy');
    const at4500 = simulateOneServer({ onlineUsers: 4500, reportRunning: true, serverDown: false });
    expect(at4500.status).toBe('overloaded');
  });

  it('the same 3,000 users are fine without the report', () => {
    const result = simulateOneServer({ onlineUsers: 3000, reportRunning: false, serverDown: false });
    // Node core: 600 / 1,000 = 60%. Machine: 900 / 2,000 = 45%.
    expect(result.limit).toBe('node');
    expect(result.utilization).toBeCloseTo(0.6);
    expect(result.status).toBe('ok');
  });

  it('a stopped server is down whatever the load', () => {
    expect(simulateOneServer({ onlineUsers: 10, reportRunning: false, serverDown: true }).status).toBe('down');
  });

  it('maps utilization to a status', () => {
    expect(statusFor(0.7)).toBe('ok');
    expect(statusFor(0.71)).toBe('busy');
    expect(statusFor(1.01)).toBe('overloaded');
  });
});
