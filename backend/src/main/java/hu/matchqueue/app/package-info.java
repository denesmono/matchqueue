/**
 * Application layer: application services and transaction boundaries, organized into one subpackage per feature.
 * May use CDI and {@code jakarta.transaction}, but no other framework API, and must not depend on {@code infra}.
 */
package hu.matchqueue.app;
