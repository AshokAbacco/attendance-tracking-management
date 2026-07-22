import axios from 'axios';
import { logger } from '../utils/logger.js';

const FORWARD_TIMEOUT_MS = Number(process.env.FORWARD_TIMEOUT_MS) || 5000;

// --- Circuit breaker config ---
// After FAILURE_THRESHOLD consecutive failures for a given endpoint,
// stop attempting forwards to it for COOLDOWN_MS and fail fast instead.
// This protects a slow/overloaded CRM endpoint from being hammered further,
// and stops one bad endpoint from tying up the gateway with 10s timeouts.
const FAILURE_THRESHOLD = Number(process.env.CIRCUIT_FAILURE_THRESHOLD) || 3;
const COOLDOWN_MS = Number(process.env.CIRCUIT_COOLDOWN_MS) || 30000;

/**
 * In-memory circuit state, keyed by endpointUrl.
 * { failureCount, state: 'CLOSED' | 'OPEN' | 'HALF_OPEN', openedAt }
 *
 * NOTE: this is per-process state. If you ever run multiple instances
 * of this service, each instance tracks its own circuit — that's fine
 * for this use case (protecting against retry storms), but be aware
 * of it if you scale horizontally.
 */
const circuits = new Map();

function getCircuit(endpointUrl) {
  if (!circuits.has(endpointUrl)) {
    circuits.set(endpointUrl, { failureCount: 0, state: 'CLOSED', openedAt: null });
  }
  return circuits.get(endpointUrl);
}

function recordSuccess(endpointUrl) {
  const circuit = getCircuit(endpointUrl);
  if (circuit.state !== 'CLOSED' || circuit.failureCount !== 0) {
    logger.info('Circuit closed after successful forward', { endpointUrl });
  }
  circuit.failureCount = 0;
  circuit.state = 'CLOSED';
  circuit.openedAt = null;
}

function recordFailure(endpointUrl) {
  const circuit = getCircuit(endpointUrl);
  circuit.failureCount += 1;

  if (circuit.state !== 'OPEN' && circuit.failureCount >= FAILURE_THRESHOLD) {
    circuit.state = 'OPEN';
    circuit.openedAt = Date.now();
    logger.warn('Circuit opened due to repeated failures', {
      endpointUrl,
      failureCount: circuit.failureCount,
      cooldownMs: COOLDOWN_MS,
    });
  }
}

/**
 * Returns { allowed: boolean, circuit } — whether a forward attempt
 * should proceed, and transitions OPEN -> HALF_OPEN once the cooldown elapses.
 */
function checkCircuit(endpointUrl) {
  const circuit = getCircuit(endpointUrl);

  if (circuit.state === 'OPEN') {
    const elapsed = Date.now() - circuit.openedAt;
    if (elapsed >= COOLDOWN_MS) {
      // Cooldown elapsed — allow a single trial request through (HALF_OPEN)
      circuit.state = 'HALF_OPEN';
      logger.info('Circuit half-open, allowing trial request', { endpointUrl });
      return { allowed: true, circuit };
    }
    return { allowed: false, circuit };
  }

  return { allowed: true, circuit };
}

class ForwardService {
  /**
   * Forwards the EXACT SAME payload to the destination CRM endpoint.
   * Does not touch/transform the body in any way.
   *
   * Wrapped with a per-endpoint circuit breaker: if an endpoint has
   * failed repeatedly, we short-circuit immediately instead of waiting
   * out another full timeout. This is what stops a slow/unresponsive
   * CRM from turning into a pile-up of hung requests.
   */
  async forward(endpointUrl, payload) {
    const { allowed, circuit } = checkCircuit(endpointUrl);

    if (!allowed) {
      logger.warn('Circuit open — skipping forward attempt', {
        endpointUrl,
        failureCount: circuit.failureCount,
      });
      return {
        success: false,
        status: null,
        data: null,
        message: `Endpoint "${endpointUrl}" is temporarily unavailable (circuit open after ${circuit.failureCount} consecutive failures). Retry after cooldown.`,
        circuitOpen: true,
      };
    }

    logger.info('Forward started', { endpointUrl });

    try {
      const response = await axios.post(endpointUrl, payload, {
        headers: { 'Content-Type': 'application/json' },
        timeout: FORWARD_TIMEOUT_MS,
      });

      logger.info('Forward success', {
        endpointUrl,
        status: response.status,
      });

      recordSuccess(endpointUrl);

      return {
        success: true,
        status: response.status,
        data: response.data,
      };
    } catch (error) {
      const status = error.response?.status ?? null;
      const responseData = error.response?.data ?? null;

      logger.error('Forward failed', {
        endpointUrl,
        status,
        message: error.message,
      });

      recordFailure(endpointUrl);

      return {
        success: false,
        status,
        data: responseData,
        message: error.message,
      };
    }
  }
}

export default new ForwardService();