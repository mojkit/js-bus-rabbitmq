/**
 * @file Propagation.ts - Trace context propagation abstraction.
 *
 * This module does not depend on OpenTelemetry propagators directly.
 * The base Mojkit package can provide an implementation that injects W3C
 * trace context (e.g. traceparent/tracestate/baggage) into outgoing messages.
 */

export interface MojkitPropagator {
  /**
   * Return key/value pairs to be added to outgoing message metadata.
   * For CloudEvents this maps naturally to "extensions".
   */
  inject(): Record<string, string>;
}

export class NoopMojkitPropagator implements MojkitPropagator {
  inject(): Record<string, string> {
    return {};
  }
}
