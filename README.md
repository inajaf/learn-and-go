# 🎓 Learn and Go

This course teaches production Go through small, runnable modules. Each module
has the same shape: explanation, code, tests, practice, and a checkpoint.

**Target audience:** Go developers who want to move from "I can write Go" to
"I can design, test, ship, and operate Go services."

**Course promise:** by the end you should be able to build a service with clear
interfaces, DTO boundaries, HTTP/gRPC APIs, async messaging, database access,
production failure handling, and tests that prove the important behavior.

Start here:

1. Open [`course-reader/index.html`](course-reader/index.html) in a browser.
2. Follow the in-browser module pages from middle-level service ownership to senior and architect-level decisions.
3. Use the linked practice files only when a lesson asks you to change code.
4. Run the tests and complete the proof checklist before moving on.

Do not only read. Top Go developers build a feedback loop: read the idea, run
the code, break one thing, fix it, and explain the tradeoff.

---

## 🧭 How to use this course

The browser reader is the course. For every module, follow this loop:

1. Read the in-browser lesson.
2. Compare the simple and production examples.
3. Run the relevant tests before changing anything.
4. Make the practice change in code.
5. Run tests again, then run `go test ./...` when the change touches shared ideas.
6. Complete the in-browser proof checklist.

Move on only when you can answer:

- What boundary does this module protect?
- What failure mode does it handle?
- How would I test this without the real external dependency?
- What would change in production compared with the in-memory example?

---

## 🧱 Senior Go Developer Path

The folder numbers show when modules were added. The table below is the
recommended learning order.

| Step | Modules | Skill you are building | Done when you can |
|------|---------|------------------------|-------------------|
| 1 | `11_pointers/` | Go memory basics | Explain `&`, `*`, pointer receivers, nil pointers, and optional fields |
| 2 | `01_interfaces/` | Dependency boundaries | Replace storage, logging, or messaging without changing business logic |
| 3 | `14_error_handling/` | Meaningful failure design | Wrap errors, match them with `errors.Is/As`, and map them at the edge |
| 4 | `02_dto/` | Data shape discipline | Keep request, domain, persistence, and response models separate |
| 5 | `12_http_api/` | HTTP service edge | Build handlers that decode, validate, call service, map errors, and encode |
| 6 | `13_production_patterns/` | Operability | Add context, config, structured logs, retry, circuit breaker, and shutdown |
| 7 | `03_grpc/` | Typed internal APIs | Design a proto contract, implement handlers, use interceptors, test with bufconn |
| 8 | `04_messaging/` | Async workflows | Publish events, consume idempotently, and handle poison messages with a DLQ |
| 9 | `05_unit_testing/` | Fast behavior tests | Use table tests, fakes, spies, mocks, benchmarks, and golden files |
| 10 | `06_integration_testing/` | Real-component confidence | Isolate state, manage setup/teardown, and test components together |
| 11 | `15_concurrency_patterns/` | Controlled parallelism | Use worker pools, fan-out/fan-in, errgroup, rate limiting, and semaphores |
| 12 | `08_communication_patterns/` | Architecture decisions | Choose REST, gRPC, Kafka, RabbitMQ, or NATS for a real scenario and defend it |
| 13 | `07_capstone/` | Service assembly | Trace a feature across DTO, service, repository, publisher, and tests |
| 14 | `09_complete_demo/` | System wiring | Explain sync inventory checks, async subscribers, and dependency injection |
| 15 | `10_database/` | Persistence | Use migrations, transactions, optimistic locking, health checks, and sqlx |

---

## 🏁 Definition of Done for the whole course

You are not done when every README has been read. You are done when you can:

- Design interfaces from the consumer side.
- Keep business logic independent from HTTP, gRPC, Kafka, and Postgres.
- Pass `context.Context` through service boundaries and cancel work correctly.
- Return errors that machines can classify and humans can debug.
- Choose sync vs async communication based on product needs and failure modes.
- Write unit, integration, transport, and system tests at the right level.
- Add logging, configuration, retry, circuit breaker, and graceful shutdown.
- Explain how the service behaves when a dependency is slow, down, duplicated, or returns invalid data.

### Graduation challenge

After Module 15, extend the capstone or complete demo with one real feature:

1. Add `CancelOrder(ctx, orderID)` to the service.
2. Map domain errors to HTTP and gRPC responses.
3. Publish an `order.cancelled` event.
4. Make the event consumer idempotent.
5. Add unit tests, transport tests, and one integration/system test.
6. Run `go test ./... -race`.

If you can make that change without breaking boundaries, duplicating business
logic in handlers, or hiding errors as strings, you understand the core of this
course.

---

## ⚙️ Commands you will use constantly

```bash
# Run all modules
go test ./... -v

# Run one module
go test ./12_http_api/... -v

# Run with race detector before trusting concurrency changes
go test ./... -race -v

# Launch the complete demo
go run ./09_complete_demo/cmd/main.go
```

---

## 🗺️ Learning Map

This is a topic map, not the study order. Use **Senior Go Developer Path**
above when progressing through the course.

### Basics (foundation)

| # | Folder            | Topic                     | What will you study                                               |
|---|-------------------|---------------------------|-------------------------------------------------------------------|
| 1 | `01_interfaces/`  | Interfaces and patterns   | Duck Typing, nil interface, Repository, Decorator, SOLID          |
| 2 | `02_dto/`         | DTOs and data layers      | Transport/Domain/Persistence, mapping, partial update             |
| 11 | `11_pointers/`   | Pointers `&` `*` `new()`  | Address, dereference, value/pointer receiver, Go 1.26 `new(expr)` |

### Communication between services

| # | Folder                       | Topic                 | What will you study                                       |
|---|------------------------------|-----------------------|-----------------------------------------------------------|
| 3 | `03_grpc/`                   | gRPC                  | Protobuf, 4 RPC types, error codes, interceptors, bufconn |
| 4 | `04_messaging/`              | Messaging / Events    | Pub/Sub, idempotency, DLQ, delivery guarantees            |
| 8 | `08_communication_patterns/` | When gRPC, when Kafka | Saga, Outbox, CQRS, decision map                          |

### Testing

| # | Folder                    | Topic                 | What will you study                               |
|---|---------------------------|-----------------------|---------------------------------------------------|
| 5 | `05_unit_testing/`        | Unit tests with mocks | Manual mocks, testify mocks, dependency isolation |
| 6 | `06_integration_testing/` | Integration tests     | testify/suite, setup/teardown, state isolation    |

### Production patterns

| # | Folder                       | Topic                   | What will you study                                                      |
|---|------------------------------|-------------------------|--------------------------------------------------------------------------|
| 12 | `12_http_api/`               | **HTTP API**            | modern net/http ServeMux, handlers, middleware, JSON errors, httptest   |
| 13 | `13_production_patterns/`    | **Production Patterns** | context.Context, graceful shutdown, slog, config, retry, circuit breaker|
| 14 | `14_error_handling/`         | **Error Handling**      | Custom types, behavioral errors, wrapping, errors.Join, error mapping   |
| 15 | `15_concurrency_patterns/`   | **Concurrency**         | Worker pool, fan-out, errgroup, rate limiter, semaphore, pipeline       |

### Assembly and integration

| # | Folder              | Topic                | What will you study                                                |
|---|---------------------|----------------------|--------------------------------------------------------------------|
| 7 | `07_capstone/`      | All Together (Basic) | Order Service - collection of all patterns                         |
| 9 | `09_complete_demo/` | Complete system      | Running demo: OrderSvc + InventorySvc + Events                     |
| 10 | `10_database/`     | PostgreSQL + Docker  | sqlx, migrations, transactions, soft delete, optimistic lock, JOIN |

---

## 🔀 Module relationship map

This is a relationship map, not a strict sequence. Use **Senior Go Developer Path** above for the recommended learning path.

```mermaid
flowchart TD
    subgraph Foundation
        P["11 Pointers"]
        I["01 Interfaces"]
        E["14 Error Handling"]
        D["02 DTO"]
    end

    subgraph Transports["Service Transports"]
        H["12 HTTP API"]
        G["03 gRPC"]
        M["04 Messaging"]
    end

    subgraph Reliability["Production Reliability"]
        PP["13 Production Patterns"]
        C["15 Concurrency"]
        CP["08 Communication Patterns"]
    end

    subgraph Testing
        T["05 Unit Testing"]
        IT["06 Integration Testing"]
    end

    subgraph Assembly
        CAP["07 Capstone"]
        DEMO["09 Complete Demo"]
        DB["10 Database"]
    end

    P -. "optional if needed" .-> I
    I --> D
    I --> E
    E --> H
    D --> H
    H --> G
    H --> M
    PP --> H
    PP --> G
    PP --> M
    C --> PP
    G --> CP
    M --> CP
    I --> T
    T --> IT
    D --> CAP
    E --> CAP
    H --> CAP
    G --> DEMO
    M --> DEMO
    CP --> DEMO
    DB --> DEMO
```

---

## 🚀 Run all tests

```bash
# All modules:
go test ./... -v

# With race detector (recommended):
go test ./... -race -v

# Module 10 (requires Docker):
docker compose -f 10_database/docker-compose.yml up -d
go test ./10_database/... -v
```

## 🎬 Launch interactive demo

```bash
go run ./09_complete_demo/cmd/main.go
```

---

## 📚 Faster paths

Use the full path if you are serious about becoming strong across the whole
backend service lifecycle. Use a faster path only when you already understand
the skipped modules well enough to explain their checkpoints.

| Path | Use when | Modules |
|------|----------|---------|
| Full course | You want the complete middle-to-staff progression | Open `course-reader/index.html` and follow the browser path |
| Service builder | You need to build HTTP services now | `01_interfaces/` -> `14_error_handling/` -> `02_dto/` -> `12_http_api/` -> `13_production_patterns/` -> `05_unit_testing/` |
| Distributed systems | You already know HTTP and testing | `03_grpc/` -> `04_messaging/` -> `08_communication_patterns/` -> `09_complete_demo/` |
| Reliability | You want production hardening | `13_production_patterns/` -> `15_concurrency_patterns/` -> `06_integration_testing/` -> `10_database/` |

---

## 💡 Key ideas of the course

> **Interfaces** are contracts. The code depends on the contract, not on the implementation.

> **context.Context** is the first parameter of EACH method. Without it there are no timeouts, cancellations and tracing.

> **Structured Logging** - `slog` instead of `fmt.Println`. JSON is for machines, text is for people.

> **Error Handling** — sentinel → custom types → behavioral. `errors.Is`/`errors.As`, not string comparison.

> **HTTP API** - decode → validate → service → encode. Middleware for cross-cutting concerns.

> **gRPC** is a strongly typed synchronous protocol. Use it when you need an answer now.

> **Messaging** - services do not know about each other. Idempotency is required.

> **Circuit Breaker** - one failed service should not bring down the entire system.

> **Concurrency** - worker pool, not a goroutine for each task. errgroup, not WaitGroup + manual errors.

---

## 🏗️ Architecture of the final system (Module 9)

```
HTTP API (main.go) ← Module 12
       │
       ▼
OrderService ──sync──▶ InventoryService ← Module 03 (gRPC)
       │ + Circuit Breaker (Module 13)
       │──async──▶  EventBus  ──▶  NotificationService
                              ──▶  AnalyticsService
← Module 04 (Kafka) + Idempotency + DLQ
```

All dependencies are via interfaces.  
In tests - in-memory implementations.  
In production - real Postgres/Kafka/gRPC clients.

---

## 📋 Prerequisites

- Go 1.26+ (the repo uses Go 1.26 and includes the new `new(expr)` pointer material)
- Docker (for modules 06, 10)
- Basic understanding of Go (variables, functions, structures, goroutines)
