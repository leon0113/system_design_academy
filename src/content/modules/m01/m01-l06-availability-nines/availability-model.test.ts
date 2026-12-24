import { describe, expect, it } from 'vitest';
import { downtimeMinutes, fromRepair, nines, parallel, series, shopAvailability } from './availability-model';

describe('downtime and nines', () => {
  it('99.9% allows 43.2 minutes a month and 8.76 hours a year', () => {
    expect(downtimeMinutes(0.999, 'month')).toBeCloseTo(43.2);
    expect(downtimeMinutes(0.999, 'year') / 60).toBeCloseTo(8.76);
  });
  it('99.99% allows about 52.6 minutes a year; 99.999% about 5.3', () => {
    expect(downtimeMinutes(0.9999, 'year')).toBeCloseTo(52.56);
    expect(downtimeMinutes(0.99999, 'year')).toBeCloseTo(5.256);
  });
  it('counts nines', () => {
    expect(nines(0.999)).toBeCloseTo(3);
    expect(nines(0.99)).toBeCloseTo(2);
  });
});

describe('composition', () => {
  it('three 99.9% parts in series give about 99.7%', () => {
    expect(series([0.999, 0.999, 0.999])).toBeCloseTo(0.997003, 6);
  });
  it('two independent 99% copies give 99.99%', () => {
    expect(parallel(0.99, 2)).toBeCloseTo(0.9999, 6);
  });
  it('repairing faster adds nines', () => {
    expect(fromRepair(720, 1)).toBeCloseTo(0.998613, 6);
    expect(fromRepair(720, 0.1)).toBeCloseTo(0.999861, 6);
  });
});

describe('shopAvailability', () => {
  it('one of everything: about 98.7%', () => {
    const r = shopAvailability({ appServers: 1, databaseReplica: false, smsInQueue: false, secondPayment: false });
    expect(r.parts.map((p) => p.key)).toEqual(['app', 'db', 'payment', 'sms']);
    expect(r.total).toBeCloseTo(0.98803, 4);
  });
  it('queueing SMS, two app servers and a replica reach about 99.8%', () => {
    const r = shopAvailability({ appServers: 2, databaseReplica: true, smsInQueue: true, secondPayment: false });
    expect(r.parts.map((p) => p.key)).toEqual(['lb', 'app', 'db', 'payment']);
    expect(r.total).toBeCloseTo(0.99878, 4);
  });
  it('a second payment gateway lifts it past 99.9%', () => {
    const r = shopAvailability({ appServers: 2, databaseReplica: true, smsInQueue: true, secondPayment: true });
    expect(r.total).toBeCloseTo(0.99977, 4);
  });
});
