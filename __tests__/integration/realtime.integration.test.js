const { spawn } = require('child_process');
const path = require('path');
let serverStdout = '';

jest.setTimeout(30000);

describe('Realtime mock server integration', () => {
  let serverProc;
  const serverStartedMarker = 'Realtime mock server starting';

  beforeAll(() => {
    // Start the mock realtime server as a child process
    const serverPath = path.resolve(__dirname, '../../scripts/realtime-server.js');
    serverProc = spawn('node', [serverPath], {
      cwd: path.resolve(__dirname, '../..'),
      stdio: ['ignore', 'pipe', 'pipe'],
    });

    serverProc.stdout.on('data', (d) => {
      const s = d.toString();
      serverStdout += s;
      // forward to console for debug in CI logs
      process.stdout.write(`[mock-server] ${s}`);
    });

    serverProc.stderr.on('data', (d) => {
      process.stderr.write(`[mock-server-err] ${d.toString()}`);
    });
  });

  afterAll(() => {
    try {
      if (serverProc && !serverProc.killed) {
        serverProc.kill();
      }
    } catch (e) {
      // ignore
    }
  });

  test('client receives initial and bid messages from mock server', async () => {
    // Wait for server to announce start
    await waitForServerStart(serverStartedMarker, 5000);

    // Use ws library in Node as global WebSocket so our client code (which calls new WebSocket)
    // will work in the test environment.
    global.WebSocket = require('ws');

    // Import the client adapter after setting global.WebSocket
    const Realtime = require('../../utils/realtime');

    const messages = [];
    let open = false;
    let closed = false;

    // Connect to local mock server
    const url = 'ws://localhost:4000';
    Realtime.connectRealtime(
      url,
      (msg) => {
        messages.push(msg);
      },
      () => {
        open = true;
      },
      (evt) => {
        closed = true;
      },
      { maxRetries: 1, initialDelayMs: 500, maxDelayMs: 2000, pingMs: 0 },
    );

    // Wait for "currentPlayer" or "hello" messages quickly, then wait longer for a 'bid'
    await waitForCondition(
      () => messages.some((m) => m.type === 'currentPlayer' || m.type === 'hello'),
      5000,
    );
    expect(messages.length).toBeGreaterThanOrEqual(1);
    expect(open).toBe(true);

    // The mock server emits 'bid' every ~3s; wait up to 12s for one
    await waitForCondition(() => messages.some((m) => m.type === 'bid'), 12000);

    const bidMsg = messages.find((m) => m.type === 'bid');
    expect(bidMsg).toBeDefined();
    expect(bidMsg.payload).toBeDefined();
    expect(
      typeof bidMsg.payload.price === 'number' || typeof bidMsg.payload.price === 'string',
    ).toBe(true);

    // Cleanup client
    try {
      Realtime.disconnectRealtime();
    } catch (e) {}
  });
});

function waitForServerStart(marker, timeoutMs) {
  return new Promise((resolve, reject) => {
    const interval = 100;
    let waited = 0;
    const check = () => {
      if (serverStdout.includes(marker)) {
        return resolve();
      }
      waited += interval;
      if (waited >= timeoutMs) return reject(new Error('server start timeout'));
      setTimeout(check, interval);
    };
    check();
  });
}

function waitForCondition(fn, timeoutMs) {
  return new Promise((resolve, reject) => {
    const interval = 200;
    let waited = 0;
    const check = () => {
      try {
        if (fn()) return resolve();
      } catch (e) {
        // ignore until timeout
      }
      waited += interval;
      if (waited >= timeoutMs) return reject(new Error('condition timeout'));
      setTimeout(check, interval);
    };
    check();
  });
}
