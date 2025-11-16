/**
 * utils/realtime
 * Lightweight WebSocket client wrapper with automatic reconnect/backoff.
 *
 * Public API:
 *  - connectRealtime(url, onMessage, onOpen, onClose, options)
 *  - disconnectRealtime()
 *  - sendRealtimeMessage(obj)
 *  - isConnected()
 *
 * Notes:
 *  - connectRealtime accepts an options object: { maxRetries, initialDelayMs, maxDelayMs, pingMs }
 *  - set process.env.JEST_WORKER_ID to silence console logs during tests.
 *
 * @module utils/realtime
 */
let ws = null;
let reconnectTimer = null;
let retries = 0;
let shouldReconnect = true;
let pingInterval = null;

/**
 * connectRealtime(url, onMessage, onOpen, onClose, options)
 * - url: WebSocket URL
 * - onMessage: (data) => void  -- receives validated JSON { type, payload }
 * - onOpen: () => void
 * - onClose: (evt) => void
 * - options: { maxRetries, initialDelayMs, maxDelayMs, pingMs }
 *
 * Backwards-compatible: previous callers can call connectRealtime(url, onMessage, onOpen, onClose)
 */
export function connectRealtime(url, onMessage, onOpen, onClose, options = {}) {
  const { maxRetries = 10, initialDelayMs = 1000, maxDelayMs = 30000, pingMs = 20000 } = options;

  shouldReconnect = true;

  function createSocket() {
    try {
      // eslint-disable-next-line no-undef
      ws = new WebSocket(url);

      ws.onopen = () => {
        // avoid noisy logs during Jest runs
        if (!process.env.JEST_WORKER_ID) {
          console.log('Realtime: connected');
        }
        retries = 0;
        onOpen && onOpen();

        // start lightweight ping to keep connection healthy (if supported)
        try {
          if (pingInterval) clearInterval(pingInterval);
          if (pingMs > 0) {
            pingInterval = setInterval(() => {
              try {
                ws && ws.send(JSON.stringify({ type: 'ping', ts: Date.now() }));
              } catch (e) {}
            }, pingMs);
          }
        } catch (e) {
          console.warn('Realtime: ping setup failed', e);
        }
      };

      ws.onmessage = (evt) => {
        try {
          const data = typeof evt.data === 'string' ? JSON.parse(evt.data) : evt.data;
          // Basic validation: expect an object with "type"
          if (!data || typeof data !== 'object' || !data.type) {
            console.warn('Realtime: invalid message format, dropping', data);
            return;
          }
          onMessage && onMessage(data);
        } catch (e) {
          console.warn('Realtime: drop message (parse error)', e, evt.data);
        }
      };

      ws.onclose = (evt) => {
        // avoid logging post-test (Jest) which triggers "Cannot log after tests are done"
        if (!process.env.JEST_WORKER_ID) {
          console.log('Realtime: closed', evt && evt.code);
        }
        onClose && onClose(evt);

        // cleanup ping
        try {
          if (pingInterval) {
            clearInterval(pingInterval);
            pingInterval = null;
          }
        } catch (e) {}

        // attempt reconnect unless explicitly disconnected
        if (shouldReconnect) {
          retries += 1;
          if (retries <= maxRetries) {
            const delay = Math.min(initialDelayMs * Math.pow(2, retries - 1), maxDelayMs);
            if (!process.env.JEST_WORKER_ID) {
              console.log(`Realtime: scheduling reconnect attempt ${retries} in ${delay}ms`);
            }
            reconnectTimer = setTimeout(() => {
              createSocket();
            }, delay);
          } else {
            console.warn('Realtime: max reconnect attempts reached');
          }
        }
      };

      ws.onerror = (err) => {
        console.warn('Realtime: error', err);
      };

      return ws;
    } catch (e) {
      console.warn('Realtime connection failed', e);
      return null;
    }
  }

  // If already connected to a different URL, disconnect first
  try {
    if (ws && ws.url && ws.url !== url) {
      disconnectRealtime();
    }
  } catch (e) {}

  return createSocket();
}

export function disconnectRealtime() {
  shouldReconnect = false;
  retries = 0;
  try {
    if (reconnectTimer) {
      clearTimeout(reconnectTimer);
      reconnectTimer = null;
    }
    if (pingInterval) {
      clearInterval(pingInterval);
      pingInterval = null;
    }
    if (ws) {
      try {
        ws.close();
      } catch (e) {}
      ws = null;
    }
  } catch (e) {
    console.warn('Realtime: disconnect error', e);
  }
}

/**
 * Helper: send a JSON message if connected
 */
export function sendRealtimeMessage(obj) {
  try {
    if (ws && ws.readyState === 1) {
      ws.send(JSON.stringify(obj));
      return true;
    }
  } catch (e) {
    console.warn('Realtime: send failed', e);
  }
  return false;
}

export function isConnected() {
  return !!(ws && ws.readyState === 1);
}

export default { connectRealtime, disconnectRealtime, sendRealtimeMessage, isConnected };
