// Keeps only the newest frame and never queues. A send that is still in flight
// makes the next tick a no-op, so latency cannot grow over a long service. The
// newest frame is repeated every tick, because a static slide stops producing
// paint events but NDI receivers still expect a steady stream.
export function createFramePump(send, { onError } = {}) {
  let latest = null;
  let busy = false;
  let stopped = false;
  let sent = 0;

  return {
    push(frame) {
      if (!stopped) latest = frame;
    },
    async tick() {
      if (stopped || busy || !latest) return;
      const frame = latest;
      busy = true;
      try {
        await send(frame);
        sent += 1;
      } catch (err) {
        if (onError) onError(err);
      } finally {
        busy = false;
      }
    },
    stop() {
      stopped = true;
      latest = null;
    },
    get busy() {
      return busy;
    },
    get sent() {
      return sent;
    },
  };
}
