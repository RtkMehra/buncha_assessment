# Communication Aggregator System

A simplified backend system that routes messages to different communication channels (Email, SMS, WhatsApp) using a microservices architecture.

## Architecture

The system consists of 3 independent microservices:

1.  **Task Router Service**: REST API entry point. Validates requests, deduplicates (Redis), and routes tasks to Kafka topics.
2.  **Delivery Service**: Consumes tasks from Kafka, simulates delivery, and stores status in Postgres. Scalable with multiple replicas.
3.  **Logging Service**: Consumes logs from Kafka and indexes them into Elasticsearch for observability.

### Tech Stack
-   **Node.js**: Service runtime.
-   **Kafka**: Async message broker (Communication).
-   **Redis**: Deduplication cache.
-   **Postgres**: Persistent storage for delivery status.
-   **Elasticsearch & Kibana**: Centralized logging and visualization.
-   **Docker Compose**: Infrastructure orchestration.

## Prerequisites
-   Docker & Docker Compose
-   Node.js (for running local scripts)

## Setup & Run

1.  **Start Infrastructure**:
    ```bash
    docker-compose up -d
    ```
    Wait for all containers (Kafka, ES, Postgres, Redis) to be healthy.

2.  **Install Dependencies**:
    ```bash
    cd task-router && npm install
    cd ../delivery-service && npm install
    cd ../logging-service && npm install
    ```

3.  **Start Services**:
    You can run them in separate terminals:
    ```bash
    # Terminal 1
    cd task-router && npm start

    # Terminal 2
    cd delivery-service && npm start

    # Terminal 3
    cd logging-service && npm start
    ```

## API Usage

**Endpoint**: `POST http://localhost:3000/api/send`

**Payload**:
```json
{
  "channel": "email",
  "recipient": "user@example.com",
  "body": "Hello World",
  "metadata": { "campaign": "welcome" }
}
```

**Response**:
```json
{
  "traceId": "uuid-...",
  "status": "queued"
}
```

## Verification

1.  **Send a Request**: Use Postman or `curl`.
2.  **Check Logs**:
    -   Kibana: `http://localhost:5601` (Create index pattern `app-logs*`)
3.  **Check Delivery Status**:
    -   Connect to Postgres: `docker exec -it postgres psql -U user -d delivery_db`
    -   Query: `SELECT * FROM delivery_status;`
4.  **Test Scalability**:
    -   Run multiple instances of Delivery Service.
    -   Send multiple requests.
    -   Observe logs to see different instances processing tasks.

## Project Structure
-   `task-router/`: REST API & Producer.
-   `delivery-service/`: Consumer & Simulation.
-   `logging-service/`: Log Ingestion.
-   `docker-compose.yml`: Infrastructure.



Helper Commands for cleaning Elasticsearch:
```bash
# Stop both ES and Kibana
docker stop single_node_es kibana

# Remove the containers (This deletes the temporary data volumes)
docker rm single_node_es kibana

# Recreate the ES container (starts completely fresh)
docker run -d --name single_node_es --network elastic-network -p 9200:9200 -p 9300:9300 -e "xpack.security.enabled=false" -e "discovery.type=single-node" elasticsearch:9.2.1

# Recreate the Kibana container
docker run -d --name kibana --network elastic-network -p 5601:5601 -e "ELASTICSEARCH_HOSTS=http://single_node_es:9200" kibana:9.2.1
``` 