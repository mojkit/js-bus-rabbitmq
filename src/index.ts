/**
 * @file index.ts - Main entry point for the RabbitMQ Mojkit transport module.
 *
 * This module provides a high-level abstraction for communicating with RabbitMQ
 * using the Mojkit bus pattern. It supports three message types: commands (request/response),
 * events (fire-and-forget), and queries (synchronous data retrieval).
 *
 * @example
 * ```typescript
 * import createBus from '@mojkit/bus/rabbitmq';
 *
 * const bus = createBus({
 *   prefetchCount: 10
 * });
 *
 * // Send an event
 * await bus.sendEvent({
 *   namespace: 'Billing.Invoice',
 *   name: 'InvoiceCreated',
 *   kind: 'event',
 *   payload: { invoiceId: '123', amount: 100 }
 * });
 *
 * // Register a handler
 * await bus.addEventListener('Billing.Invoice', 'InvoiceCreated', async (message) => {
 *   console.log('Invoice created:', message);
 * });
 * ```
 */

import { RabbitMQMojkitTransport } from './RabbitMQMojkitTransport';
import type { RabbitMQConfig } from './RabbitMQBase';
import type { MojkitLogger } from './Logging';
import { NoopMojkitLogger } from './Logging';
import type { MojkitPropagator } from './Propagation';
import { NoopMojkitPropagator } from './Propagation';
import type { MojkitTracer } from './Tracing';
import { NoopMojkitTracer } from './Tracing';

/**
 * Re-exports the MojkitTransport interface for external use.
 * @see {@link MojkitTransport}
 */
export type { MojkitTransport } from './MojkitTransport';

/**
 * Re-exports context types for external use.
 */
export type { MojkitBaseContext, MojkitEventContext, MojkitCommandContext, MojkitQueryContext } from './MojkitTransport';

/**
 * Re-exports the MojkitLogger interface for external use.
 * @see {@link MojkitLogger}
 */
export type { MojkitLogger } from './Logging';

/**
 * Re-exports the MojkitPropagator interface for external use.
 * @see {@link MojkitPropagator}
 */
export type { MojkitPropagator } from './Propagation';

/**
 * Re-exports the MojkitTracer interface for external use.
 * @see {@link MojkitTracer}
 */
export type { MojkitTracer } from './Tracing';

/**
 * Re-exports message handler types, execution context, and listener options.
 * @see {@link MojkitHandler}
 * @see {@link ExecutionContext}
 * @see {@link Unsubscribe}
 * @see {@link ListenerOptions}
 */
export type {
  MojkitHandler,
  ExecutionContext,
  Unsubscribe,
  ListenerOptions,
} from './MojkitTransport';

/**
 * Re-exports message types for external use.
 * @see {@link MojkitCommandMessage}
 * @see {@link MojkitEventMessage}
 * @see {@link MojkitQueryMessage}
 * @see {@link MojkitSendOptions}
 */
export type {
  MojkitCommandMessage,
  MojkitEventMessage,
  MojkitQueryMessage,
  MojkitSendOptions,
  MojkitMessageKind,
  MojkitBaseMessage,
  MojkitErrorResponse,
} from './MojkitTransport';

/**
 * Re-exports RabbitMQ configuration type.
 * @see {@link RabbitMQConfig}
 */
export type { RabbitMQConfig } from './RabbitMQBase';

/**
 * Argument types for RabbitMQMojkitTransport public methods.
 * These types allow consumers to import and use the exact parameter types
 * expected by each method without needing to reconstruct them.
 */

/**
 * Arguments for the `sendCommand` method.
 * @see {@link RabbitMQMojkitTransport.sendCommand}
 */
export type SendCommandArgs<
  TPayload = unknown,
  TResponse = unknown,
  TContext extends Record<string, any> = Record<string, any>,
> = [
  message: import('./MojkitTransport').MojkitCommandMessage<TPayload, TResponse, TContext>,
  options?: import('./MojkitTransport').MojkitSendOptions,
];

/**
 * Arguments for the `sendEvent` method.
 * @see {@link RabbitMQMojkitTransport.sendEvent}
 */
export type SendEventArgs<
  TPayload = unknown,
  TContext extends Record<string, any> = Record<string, any>,
> = [
  message: import('./MojkitTransport').MojkitEventMessage<TPayload, TContext>,
  options?: import('./MojkitTransport').MojkitSendOptions,
];

/**
 * Arguments for the `sendQuery` method.
 * @see {@link RabbitMQMojkitTransport.sendQuery}
 */
export type SendQueryArgs<
  TPayload = unknown,
  TResponse = unknown,
  TContext extends Record<string, any> = Record<string, any>,
> = [
  message: import('./MojkitTransport').MojkitQueryMessage<TPayload, TResponse, TContext>,
  options?: import('./MojkitTransport').MojkitSendOptions,
];

/**
 * Arguments for the `addCommandListener` method.
 * @see {@link RabbitMQMojkitTransport.addCommandListener}
 */
export type AddCommandListenerArgs = [
  namespace: string,
  name: string,
  handler: import('./MojkitTransport').BaseMessageHandler,
  options?: import('./MojkitTransport').ListenerOptions,
];

/**
 * Arguments for the `addEventListener` method.
 * @see {@link RabbitMQMojkitTransport.addEventListener}
 */
export type AddEventListenerArgs = [
  namespace: string,
  name: string,
  handler: import('./MojkitTransport').BaseMessageHandler,
  options?: import('./MojkitTransport').ListenerOptions,
];

/**
 * Arguments for the `addQueryListener` method.
 * @see {@link RabbitMQMojkitTransport.addQueryListener}
 */
export type AddQueryListenerArgs = [
  namespace: string,
  name: string,
  handler: import('./MojkitTransport').BaseMessageHandler,
  options?: import('./MojkitTransport').ListenerOptions,
];

/**
 * Arguments for the `shutdown` method.
 * @see {@link RabbitMQMojkitTransport.shutdown}
 */
export type ShutdownArgs = [];

/**
 * Configuration options for creating a RabbitMQ Mojkit bus instance.
 *
 * This function provides a convenient way to create a fully configured
 * RabbitMQMojkitTransport instance with sensible defaults. The connection URL
 * defaults to a local RabbitMQ instance if the `RABBITMQ_URL` environment
 * variable is not set.
 *
 * @param config - Partial configuration overriding defaults.
 *   - `url` - RabbitMQ connection URL (defaults to `process.env.RABBITMQ_URL` or `'amqp://guest:guest@localhost:5672'`)
 *   - `prefetchCount` - Number of messages to prefetch per consumer (defaults to `2`)
 *   - `reconnect` - Whether to automatically reconnect on connection loss
 *
 * @param tracer - Distributed tracing implementation for creating spans around operations.
 *   Defaults to a no-op implementation when not provided.
 *
 * @param logger - Logging implementation for runtime messages.
 *   Defaults to a no-op logger when not provided.
 *
 * @param propagator - Trace context propagator for injecting/extracting distributed tracing metadata.
 *   Defaults to a no-op propagator when not provided.
 *
 * @returns A configured {@link RabbitMQMojkitTransport} instance ready for use.
 *
 * @example
 * ```typescript
 * // Basic usage with defaults
 * const bus = createBus();
 *
 * // With custom prefetch count
 * const bus = createBus({ prefetchCount: 10 });
 *
 * // With OpenTelemetry integration
 * const bus = createBus(
 *   { prefetchCount: 5 },
 *   myOpenTelemetryTracer,
 *   myLogger,
 *   myW3CPropagator
 * );
 * ```
 */
export default function createBus(
  config: Partial<RabbitMQConfig> = {},
  tracer: MojkitTracer = new NoopMojkitTracer(),
  logger: MojkitLogger = new NoopMojkitLogger(),
  propagator: MojkitPropagator = new NoopMojkitPropagator()
): RabbitMQMojkitTransport {
  const bus = new RabbitMQMojkitTransport(
    {
      url: process.env.RABBITMQ_URL ?? 'amqp://guest:guest@localhost:5672',
      prefetchCount: 2,
      ...config,
    },
    tracer,
    logger,
    propagator
  );

  return bus;
}
