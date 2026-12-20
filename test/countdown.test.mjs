import assert from 'node:assert/strict';
import { countdownRemaining, formatCountdown } from '../src/lib/countdown.js';

const now = 1_000_000;
const inMs = (ms) => formatCountdown(now + ms, now);

assert.deepEqual(inMs(5 * 60_000), { remaining: 300, label: '05:00', finalSeconds: null });
assert.deepEqual(inMs(61_000), { remaining: 61, label: '01:01', finalSeconds: null });
assert.deepEqual(inMs(10_000), { remaining: 10, label: '00:10', finalSeconds: 10 });
assert.deepEqual(inMs(11_000), { remaining: 11, label: '00:11', finalSeconds: null });
assert.deepEqual(inMs(500), { remaining: 1, label: '00:01', finalSeconds: 1 });
assert.deepEqual(inMs(0), { remaining: 0, label: '00:00', finalSeconds: null });
assert.deepEqual(inMs(-5_000), { remaining: 0, label: '00:00', finalSeconds: null });
assert.equal(countdownRemaining(undefined, now), 0);

console.log('countdown: all assertions passed');
