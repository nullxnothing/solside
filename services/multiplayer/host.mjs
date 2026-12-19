import { parentPort, workerData, MessagePort } from 'node:worker_threads';
import { World } from './world.mjs';

// A dedicated worker with independent private message channels. No listening socket.
// The test harness alone binds identities. Client messages cannot name another actor.
const world = new World(workerData);
const sessions = new Set();
function publish() {
  const frame = world.snapshot();
  parentPort.postMessage({ frame });
  for (const port of sessions) port.postMessage({ frame });
}

parentPort.on('message', (message) => {
  const { id, port, checkpoint } = message ?? {};
  if (checkpoint === true && !port && !id) {
    parentPort.postMessage({ checkpoint: world.checkpoint() });
    return;
  }
  if (!(port instanceof MessagePort)) {
    parentPort.postMessage({ error: 'invalid channel' });
    return;
  }
  let session;
  try {
    session = world.connect(id);
  } catch {
    port.postMessage({ error: 'join refused' });
    port.close();
    return;
  }
  sessions.add(port);
  port.on('close', () => {
    sessions.delete(port);
    session.disconnect();
    publish();
  });
  port.on('message', (message) => {
    const { seq, action, value } = message ?? {};
    const result = session.act(seq, action, value);
    if (result === 'ok') publish();
    port.postMessage({ seq, result });
  });
  publish();
});
