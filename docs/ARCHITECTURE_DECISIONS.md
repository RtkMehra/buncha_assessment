# Architectural Decisions & Design Reasoning

This document outlines the key architectural choices made for the Communication Aggregator System, explaining the "why" behind the technology stack and design patterns.

## 1. Microservices Architecture

**Decision:** The system is decomposed into three independent services: **Task Router**, **Delivery Service**, and **Logging Service**.

**Reasoning:**
*   **Scalability:** Each component has different scaling requirements. The *Delivery Service* (consuming external APIs) might need to scale horizontally to handle high throughput or latency from 3rd party providers, while the *Task Router* (API Gateway) might remain lightweight.
*   **Fault Isolation:** A failure in the *Delivery Service* (e.g., a crash or a 3rd party outage) does not impact the *Task Router's* ability to accept and queue new requests. The system degrades gracefully.
*   **Independent Deployment:** Services can be deployed, updated, and maintained independently without redeploying the entire system.

## 2. Asynchronous Communication (Apache Kafka)

**Decision:** Use **Kafka** as the message backbone instead of direct HTTP calls between services.

**Reasoning:**
*   **Decoupling:** The *Task Router* does not need to know the state or existence of the *Delivery Service*. It simply produces an event.
*   **Load Leveling (Backpressure):** If traffic spikes, the *Task Router* can accept requests faster than the *Delivery Service* can process them. Kafka acts as a durable buffer, preventing the delivery system from being overwhelmed.
*   **Reliability & Persistence:** Kafka persists messages to disk. If the *Delivery Service* goes down, messages are safe in the queue and will be processed when the service recovers.
*   **Partitioning:** Kafka topics allow us to partition data (e.g., by recipient ID), ensuring that messages for the same user could be processed in order if needed, while still allowing parallel processing across consumer groups.

## 3. Deduplication Strategy (Redis)

**Decision:** Use **Redis** to store hashes of recent request payloads with a Time-To-Live (TTL).

**Reasoning:**
*   **Performance:** Redis provides sub-millisecond in-memory read/write speeds (O(1)), which is critical for the high-throughput API entry point. Checking a database would add significant latency.
*   **Automatic Expiration:** Redis TTL (Time-To-Live) feature handles the requirement of "preventing duplicates within a time window" natively, removing the need for manual cleanup jobs.
*   **Atomicity:** Redis operations are atomic, preventing race conditions where two identical requests arrive simultaneously.

## 4. Persistence Layer (PostgreSQL)

**Decision:** Use **PostgreSQL** for the *Delivery Service* to store message status.

**Reasoning:**
*   **Data Integrity (ACID):** Message delivery status is critical business data. PostgreSQL ensures transactional integrity.
*   **Structured Data:** The relationship between a message, its recipient, and its status is well-defined and structured, fitting the relational model perfectly.
*   **Query Capabilities:** SQL allows for complex queries if we need to generate reports on delivery rates, failure counts, etc.

## 5. Observability (Elasticsearch & Distributed Tracing)

**Decision:** Centralized logging using **Elasticsearch** with a unique `traceId` propagated across services.

**Reasoning:**
*   **Distributed Context:** In a microservices architecture, a single user request spans multiple services. Without a centralized store and a unique ID (`traceId`), debugging issues across service boundaries is nearly impossible.
*   **Searchability:** Elasticsearch allows for powerful full-text search and aggregation, enabling us to answer questions like "Show me all logs for trace ID X" or "Count all failed SMS messages in the last hour."

## 6. Trade-offs Considered

*   **Complexity vs. Monolith:**
    *   *Trade-off:* Microservices introduce operational complexity (infrastructure, networking, deployment) compared to a monolithic application.
    *   *Justification:* The requirements for high scalability, resilience, and the distinct nature of the workloads (API vs. Background Processing) justify this complexity.

*   **Eventual Consistency:**
    *   *Trade-off:* The API returns `202 Accepted` immediately, meaning the client doesn't know if the message *actually* got delivered, only that it was queued.
    *   *Justification:* This is necessary for high throughput. Synchronous waiting for 3rd party providers (Email/SMS gateways) would make the API slow and brittle. Clients can poll for status or we could implement webhooks (future improvement).
