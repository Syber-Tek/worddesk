// The NDI path itself needs a real NDI runtime and receiver, so this covers the
// one piece that is pure logic: the frame pump (coalescing, drop-while-busy,
// static-frame repeat, error recovery).
import assert from 'node:assert/strict';
import { createFramePump } from '../src/lib/ndiFramePump.js';

const flush = () => new Promise((resolve) => setImmediate(resolve));

// ─── one send at a time, newest frame wins ────────────────────────────────────
const sentFrames = [];
let resolveSend;
const pump = createFramePump(
  (frame) =>
    new Promise((resolve) => {
      sentFrames.push(frame);
      resolveSend = resolve;
    }),
);

pump.push('a');
const first = pump.tick(); // starts sending 'a'
await flush();
assert.deepEqual(sentFrames, ['a'], 'the first tick should send the frame');

// Frames arriving during a send are coalesced, not queued: only 'c' survives.
pump.push('b');
pump.push('c');
await pump.tick();
assert.deepEqual(sentFrames, ['a'], 'a tick while busy must not start another send');
assert.equal(pump.busy, true);

resolveSend();
await first;
assert.equal(pump.busy, false);

const second = pump.tick(); // sends the newest frame
await flush();
assert.deepEqual(sentFrames, ['a', 'c'], 'the stale frame is dropped, the newest is sent');

// ─── static frame repeat ─────────────────────────────────────────────────────
resolveSend();
await second;
const third = pump.tick();
await flush();
assert.deepEqual(sentFrames, ['a', 'c', 'c'], 'a static frame must be repeated');

// ─── stop ────────────────────────────────────────────────────────────────────
pump.stop();
resolveSend();
await third;
await pump.tick();
await flush();
assert.deepEqual(sentFrames, ['a', 'c', 'c'], 'a stopped pump sends nothing more');

// ─── errors do not wedge the pump ─────────────────────────────────────────────
const errors = [];
let failOnce = true;
const flaky = createFramePump(
  async () => {
    if (failOnce) {
      failOnce = false;
      throw new Error('sender gone');
    }
  },
  { onError: (err) => errors.push(err.message) },
);
flaky.push('x');
await flaky.tick();
assert.deepEqual(errors, ['sender gone'], 'a failed send is reported');
assert.equal(flaky.busy, false, 'a failed send must release the pump');
await flaky.tick();
assert.equal(flaky.sent, 1, 'the pump recovers on the next tick');

console.log('ndiFramePump: all assertions passed');
