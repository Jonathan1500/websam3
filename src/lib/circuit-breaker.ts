type CircuitState = "closed" | "open" | "half-open";

interface CircuitBreakerConfig {
  failureThreshold: number;
  resetTimeout: number;
  halfOpenMaxAttempts: number;
}

interface CircuitBreakerEntry {
  state: CircuitState;
  failureCount: number;
  successCount: number;
  lastFailureTime: number;
  nextAttempt: number;
}

const circuits = new Map<string, CircuitBreakerEntry>();

const DEFAULT_CONFIG: CircuitBreakerConfig = {
  failureThreshold: 5,
  resetTimeout: 60 * 1000,
  halfOpenMaxAttempts: 3,
};

function getCircuit(key: string): CircuitBreakerEntry {
  if (!circuits.has(key)) {
    circuits.set(key, {
      state: "closed",
      failureCount: 0,
      successCount: 0,
      lastFailureTime: 0,
      nextAttempt: 0,
    });
  }
  return circuits.get(key)!;
}

export function circuitBreaker<T>(
  key: string,
  fn: () => Promise<T>,
  config: CircuitBreakerConfig = DEFAULT_CONFIG
): Promise<T> {
  const circuit = getCircuit(key);
  const now = Date.now();

  if (circuit.state === "open") {
    if (now >= circuit.nextAttempt) {
      circuit.state = "half-open";
      circuit.successCount = 0;
    } else {
      throw new CircuitOpenError(
        `Circuit breaker is open for ${key}. Retry after ${Math.ceil((circuit.nextAttempt - now) / 1000)}s`
      );
    }
  }

  return fn()
    .then((result) => {
      if (circuit.state === "half-open") {
        circuit.successCount++;
        if (circuit.successCount >= config.halfOpenMaxAttempts) {
          circuit.state = "closed";
          circuit.failureCount = 0;
          console.log(`[CIRCUIT] Circuit closed for ${key}`);
        }
      } else {
        circuit.failureCount = 0;
      }
      return result;
    })
    .catch((error) => {
      circuit.failureCount++;
      circuit.lastFailureTime = now;

      if (circuit.state === "half-open") {
        circuit.state = "open";
        circuit.nextAttempt = now + config.resetTimeout;
        console.warn(`[CIRCUIT] Circuit reopened for ${key} (half-open failure)`);
      } else if (circuit.failureCount >= config.failureThreshold) {
        circuit.state = "open";
        circuit.nextAttempt = now + config.resetTimeout;
        console.warn(
          `[CIRCUIT] Circuit opened for ${key} (${circuit.failureCount} failures)`
        );
      }

      throw error;
    });
}

export class CircuitOpenError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "CircuitOpenError";
  }
}

export function getCircuitState(key: string): CircuitState {
  return getCircuit(key).state;
}

export function resetCircuit(key: string) {
  circuits.delete(key);
}

export function getAllCircuits(): Record<string, CircuitBreakerEntry> {
  return Object.fromEntries(circuits);
}