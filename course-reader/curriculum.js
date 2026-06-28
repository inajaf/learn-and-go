window.courseCurriculum = {
  title: "Middle to Staff Production Go",
  subtitle: "Service ownership, senior execution, and architecture judgment.",
  promise: "Learn Go 1.26+ as a professional backend engineer: start from middle-level service ownership, grow into senior production execution, then practice staff/architect decisions around boundaries, platforms, reliability, and trade-offs.",
  courseSignals: [
    "Go 1.26+ standard library defaults",
    "net/http ServeMux before router frameworks",
    "gRPC and Protocol Buffers for internal APIs",
    "REST/OpenAPI at the service edge",
    "PostgreSQL with pgx and sqlc",
    "context, errgroup, channels, mutexes",
    "testcontainers-go, race detector, benchmarks",
    "golangci-lint, gosec, staticcheck",
    "OpenTelemetry traces, metrics, logs",
    "pprof, allocation reduction, latency work",
    "Docker, Kubernetes, CI, dashboards",
    "ADRs, RFCs, runbooks, demos, architecture ownership"
  ],
  tracks: [
    "Professional Core",
    "Service APIs",
    "Data",
    "Concurrency",
    "Quality",
    "Observability",
    "Delivery",
    "Leadership",
    "Architecture",
    "Capstone"
  ],
  phases: [
    {
      name: "Middle to Senior Bridge",
      intent: "Stop writing isolated features and start owning service behavior, tests, contracts, data access, and operational basics."
    },
    {
      name: "Senior Production Engineer",
      intent: "Design and ship reliable systems under concurrency, data, observability, performance, and delivery constraints."
    },
    {
      name: "Architect and Staff Track",
      intent: "Make decisions that survive scale, team growth, migrations, incidents, product risk, and long-term maintenance."
    }
  ],
  modules: [
    {
      id: "m01-toolchain",
      title: "Service Ownership Baseline",
      phase: "Middle to Senior Bridge",
      track: "Professional Core",
      level: "Middle+",
      duration: "1 day",
      outcome: "Set up a Go 1.26+ service workspace with predictable commands, module boundaries, and a repeatable feedback loop.",
      topics: ["Go 1.26+", "standard library as default", "modules and workspaces", "local verification"],
      read: [
        "Use `go test ./...`, `go test -race ./...`, `go test -bench`, `go work`, and `go env` deliberately.",
        "Keep dependencies small and specific. Add a library when it removes real risk or complexity.",
        "Use `go work` for multi-module learning or monorepo-style repos, but avoid hiding dependency problems with permanent local replace directives.",
        "Use local commands as the source of truth: tests, race detector, benchmarks, lint, and focused reproductions."
      ],
      simple: {
        title: "Simple command loop",
        code: "go test ./...\ngo test -race ./...\ngo test -run TestCreateOrder ./12_http_api/... -v"
      },
      production: {
        title: "Production service Makefile shape",
        code: ".PHONY: test race lint bench\n\ntest:\n\tgo test ./...\n\nrace:\n\tgo test -race ./...\n\nbench:\n\tgo test -bench=. -benchmem ./...\n\nlint:\n\tgolangci-lint run ./..."
      },
      lab: "Create a `make verify` target and a two-module `go.work` practice setup. Document internal package boundaries, replace directive risks, and dependency update policy.",
      checks: ["I can explain when a dependency is worth adding.", "I can run focused tests and whole-repo tests.", "I can use `go work` without masking production module problems."],
      existing: ["go.mod"]
    },
    {
      id: "m02-idiomatic-boundaries",
      title: "Production Go Boundaries",
      phase: "Middle to Senior Bridge",
      track: "Professional Core",
      level: "Middle+",
      duration: "2 days",
      outcome: "Design small interfaces, clean DTO boundaries, and useful errors without hiding business rules in adapters.",
      topics: ["deep idiomatic Go", "clear APIs", "error design", "standard library"],
      read: [
        "Interfaces belong near the consumer. They describe behavior the service needs.",
        "DTOs are boundary objects. Domain models should not carry JSON or database tags by default.",
        "Errors are values. Preserve context with wrapping and make machine-classifiable categories."
      ],
      simple: {
        title: "Small consumer-side interface",
        code: "type OrderStore interface {\n    Save(ctx context.Context, order Order) error\n}\n\ntype Service struct { store OrderStore }"
      },
      production: {
        title: "Error category with context",
        code: "var ErrNotFound = errors.New(\"not found\")\n\ntype NotFoundError struct {\n    Resource string\n    ID       string\n}\n\nfunc (e NotFoundError) Error() string {\n    return e.Resource + \" \" + e.ID + \": not found\"\n}\n\nfunc (e NotFoundError) Is(target error) bool {\n    return target == ErrNotFound\n}"
      },
      lab: "Refactor one existing module so the service accepts a smaller interface and maps one domain error at the edge.",
      checks: ["I can explain accept interfaces, return concrete types.", "I can map domain errors to transport errors.", "I can keep DTO, domain, and persistence shapes separate."],
      existing: ["01_interfaces", "02_dto", "14_error_handling"]
    },
    {
      id: "m03-runtime-memory",
      title: "Runtime, Memory, and GC",
      phase: "Middle to Senior Bridge",
      track: "Professional Core",
      level: "Senior",
      duration: "2 days",
      outcome: "Explain goroutine scheduling, escape analysis, garbage collection trade-offs, and why a goroutine leaked.",
      topics: ["goroutine scheduling", "escape analysis", "garbage collection", "performance instinct"],
      read: [
        "Goroutines are cheap, not free. Every goroutine needs a lifetime and an exit path.",
        "Escape analysis decides whether values can stay on the stack or must move to the heap.",
        "GC cost is shaped by allocation rate, live heap size, pointer density, and latency goals."
      ],
      simple: {
        title: "Check escape decisions",
        code: "go test -gcflags='-m=2' ./11_pointers/..."
      },
      production: {
        title: "Leak-resistant worker",
        code: "func startWorker(ctx context.Context, jobs <-chan Job, log *slog.Logger) {\n    go func() {\n        for {\n            select {\n            case <-ctx.Done():\n                log.Info(\"worker stopped\", \"reason\", ctx.Err())\n                return\n            case job, ok := <-jobs:\n                if !ok { return }\n                handle(job)\n            }\n        }\n    }()\n}"
      },
      lab: "Write a leaking goroutine test, then fix it with context cancellation and prove it exits.",
      checks: ["I can identify heap allocations from compiler output.", "I can describe a scheduler M/P/G at a high level.", "I can explain why fewer allocations can reduce GC pressure."],
      existing: ["11_pointers", "15_concurrency_patterns"]
    },
    {
      id: "m04-http-serve-mux",
      title: "HTTP Edge with ServeMux",
      phase: "Middle to Senior Bridge",
      track: "Service APIs",
      level: "Middle+",
      duration: "2 days",
      outcome: "Build REST handlers with modern `net/http` routing, middleware, validation, error mapping, and tests.",
      topics: ["net/http ServeMux improvements", "REST/OpenAPI on the edge", "standard library default"],
      read: [
        "Start with `http.ServeMux`. Reach for a router only when route groups, generators, or complex matching justify it.",
        "Handlers adapt: decode, validate, call service, map errors, encode.",
        "Middleware should be boring and composable: request ID, recovery, logging, auth, CORS when needed."
      ],
      simple: {
        title: "ServeMux path parameters",
        code: "mux := http.NewServeMux()\nmux.HandleFunc(\"GET /orders/{id}\", h.getOrder)\n\nfunc (h Handler) getOrder(w http.ResponseWriter, r *http.Request) {\n    id := r.PathValue(\"id\")\n    _ = id\n}"
      },
      production: {
        title: "Handler shape",
        code: "func (h Handler) createOrder(w http.ResponseWriter, r *http.Request) {\n    ctx := r.Context()\n\n    var req CreateOrderRequest\n    if err := decodeJSON(r, &req); err != nil {\n        writeError(w, http.StatusBadRequest, \"invalid_json\", \"Request body must be valid JSON\")\n        return\n    }\n    if err := req.Validate(); err != nil {\n        writeValidation(w, err)\n        return\n    }\n\n    resp, err := h.orders.Create(ctx, req)\n    if err != nil {\n        h.log.ErrorContext(ctx, \"create order failed\", \"err\", err)\n        writePublicError(w, mapDomainError(err))\n        return\n    }\n    writeJSON(w, http.StatusCreated, resp)\n}"
      },
      lab: "Add a `GET /healthz` route and one business route using only `net/http` and `httptest`.",
      checks: ["I can explain why handlers stay thin.", "I can use `PathValue` correctly.", "I can test handlers without starting a real server."],
      existing: ["12_http_api"]
    },
    {
      id: "m05-openapi-contracts",
      title: "REST and OpenAPI Contracts",
      phase: "Middle to Senior Bridge",
      track: "Service APIs",
      level: "Middle+",
      duration: "1 day",
      outcome: "Treat public HTTP APIs as contracts with versioned schemas, error bodies, examples, and compatibility rules.",
      topics: ["REST/OpenAPI edge", "international product teams", "clear written English"],
      read: [
        "Public APIs need stable error formats and examples, not only working handlers.",
        "Version when behavior or shape breaks clients. Add fields compatibly when possible.",
        "OpenAPI is documentation, review surface, contract test input, and a CI gate.",
        "Design pagination, filtering, idempotency headers, auth failures, deprecation policy, and generated client compatibility before traffic depends on the API."
      ],
      simple: {
        title: "Error body contract",
        code: "type APIError struct {\n    Code      string `json:\"code\"`\n    Message   string `json:\"message\"`\n    RequestID string `json:\"request_id,omitempty\"`\n}"
      },
      production: {
        title: "Compatibility rule",
        code: "// Compatible: add optional response field.\ntype OrderResponse struct {\n    ID        string  `json:\"id\"`\n    Status    string  `json:\"status\"`\n    Cancelled *bool   `json:\"cancelled,omitempty\"`\n}\n\n// Breaking: rename status or change its meaning."
      },
      lab: "Write `openapi.yaml` for create/list/get order. Add examples for success, validation, auth failure, conflict, and not-found. Add a CI-style contract validation command and a generated client compatibility check.",
      checks: ["I can identify breaking vs non-breaking API changes.", "I can design pagination, filtering, and error contracts.", "I can review an API from a client point of view."],
      existing: ["12_http_api"]
    },
    {
      id: "m06-grpc-protobuf",
      title: "gRPC and Protobuf",
      phase: "Middle to Senior Bridge",
      track: "Service APIs",
      level: "Senior",
      duration: "3 days",
      outcome: "Design internal APIs with Protobuf, version safely, use status codes, metadata, interceptors, and streaming when needed.",
      topics: ["gRPC", "Protocol Buffers", "versioning", "streaming", "backward compatibility"],
      read: [
        "Protobuf field numbers are the contract. Never reuse removed field numbers.",
        "Use gRPC internally when typed contracts, streaming, and low overhead matter.",
        "Use `buf` for formatting, linting, generation, and breaking-change checks.",
        "Use interceptors for cross-cutting behavior: request ID, auth, logging, tracing, recovery.",
        "Propagate deadlines and metadata deliberately. Define enum zero values, optional fields, `oneof`, health checks, and reflection policy intentionally."
      ],
      simple: {
        title: "Reserved field numbers",
        code: "message OrderResponse {\n  string id = 1;\n  string status = 2;\n  reserved 3;\n  reserved \"old_field\";\n}"
      },
      production: {
        title: "Status mapping",
        code: "if errors.Is(err, domain.ErrNotFound) {\n    return nil, status.Error(codes.NotFound, \"order not found\")\n}\nif errors.Is(err, domain.ErrInvalid) {\n    return nil, status.Error(codes.InvalidArgument, err.Error())\n}\nreturn nil, status.Error(codes.Internal, \"internal error\")"
      },
      lab: "Define a proto, generate Go with `buf`, test with `bufconn`, add a backward-compatible field, run a breaking-change check, and prove deadline/metadata propagation.",
      checks: ["I can explain unary vs streaming RPC.", "I can reserve removed proto fields and names.", "I can use buf generation and compatibility checks."],
      existing: ["03_grpc"]
    },
    {
      id: "m07-postgres-pgx-sqlc",
      title: "PostgreSQL with pgx and sqlc",
      phase: "Senior Production Engineer",
      track: "Data",
      level: "Senior",
      duration: "4 days",
      outcome: "Upgrade from ad hoc repository SQL to type-safe SQL with pgx and sqlc, read query plans, design indexes, and avoid ORM/string-concat traps.",
      topics: ["PostgreSQL", "pgx", "sqlc", "query plans", "indexes", "no ORM gymnastics"],
      read: [
        "The existing database folder is a useful legacy anchor, but the professional path for this course is to migrate the data layer toward pgx and sqlc.",
        "Write SQL intentionally. Let sqlc generate typed Go code from reviewed queries.",
        "Use pgx for PostgreSQL-specific behavior, pooling, and efficient scanning.",
        "Read `EXPLAIN (ANALYZE, BUFFERS)` before guessing about performance.",
        "Use migrations for schema changes, `pg_stat_statements` for real workload evidence, and pool settings based on service concurrency and database capacity."
      ],
      simple: {
        title: "sqlc query",
        code: "-- name: GetOrder :one\nSELECT id, customer_id, status, total_amount\nFROM orders\nWHERE id = $1 AND deleted_at IS NULL;"
      },
      production: {
        title: "pgx pool with context",
        code: "cfg, err := pgxpool.ParseConfig(databaseURL)\nif err != nil { return nil, err }\ncfg.MaxConns = 20\npool, err := pgxpool.NewWithConfig(ctx, cfg)\nif err != nil { return nil, err }\nif err := pool.Ping(ctx); err != nil { return nil, err }"
      },
      lab: "Run a Postgres Query Clinic: capture a slow query plan, identify seq scan or bad join behavior, add a composite or partial index through a migration, compare before/after `EXPLAIN (ANALYZE, BUFFERS)`, and document the trade-off.",
      checks: ["I can explain why string-concat SQL is unsafe.", "I can read query plans and inspect `pg_stat_statements`.", "I can tune `pgxpool` without overloading Postgres."],
      existing: ["10_database", "10_database/repository/postgres.go", "10_database/migrations/000001_init.up.sql"]
    },
    {
      id: "m08-transactions-locks",
      title: "Transactions, Locks, and Idempotency",
      phase: "Senior Production Engineer",
      track: "Data",
      level: "Senior",
      duration: "3 days",
      outcome: "Handle multi-row writes, optimistic locking, duplicate requests, and lock contention under real concurrent traffic.",
      topics: ["lock contention", "idempotency", "partial failure", "regulated environments"],
      read: [
        "A transaction is a correctness boundary, not a performance decoration.",
        "Idempotency keys turn client retries from dangerous duplicates into safe replays.",
        "Lock contention is a product and data-model problem as much as a database problem.",
        "Know isolation levels, `SELECT ... FOR UPDATE`, `SKIP LOCKED`, deadlocks, lock wait timeouts, advisory locks, and when a transaction should be retried."
      ],
      simple: {
        title: "Idempotency key table",
        code: "CREATE TABLE idempotency_keys (\n    key TEXT PRIMARY KEY,\n    request_hash TEXT NOT NULL,\n    response JSONB,\n    created_at TIMESTAMPTZ NOT NULL DEFAULT now()\n);"
      },
      production: {
        title: "Optimistic update",
        code: "UPDATE orders\nSET status = $2, version = version + 1\nWHERE id = $1 AND version = $3\nRETURNING id, status, version;"
      },
      lab: "Run a Lock Contention Drill: reproduce a deadlock or lock wait with concurrent order/payment updates, fix it with transaction ordering or optimistic retry, then verify with integration tests and `go test -race`.",
      checks: ["I can choose optimistic vs pessimistic locking.", "I can design an idempotency key record.", "I can explain isolation levels, deadlock retries, and `SKIP LOCKED`."],
      existing: ["04_messaging", "10_database"]
    },
    {
      id: "m09-context-lifetimes",
      title: "Context and Lifetimes",
      phase: "Senior Production Engineer",
      track: "Concurrency",
      level: "Senior",
      duration: "2 days",
      outcome: "Propagate cancellation and deadlines through every service boundary. Goroutines must have owners.",
      topics: ["context everywhere", "deadlines", "goroutines have lifetimes", "context propagation is not optional"],
      read: [
        "`context.Context` is the first parameter for request-scoped work.",
        "Do not store context in structs. Pass it through call paths.",
        "Cancellation is a resource cleanup signal, not an error to ignore.",
        "Respect upstream deadlines. Set service budgets from the remaining request deadline instead of blindly adding fixed timeouts at every layer."
      ],
      simple: {
        title: "Timeout at boundary",
        code: "ctx, cancel := context.WithTimeout(r.Context(), 2*time.Second)\ndefer cancel()\n\norder, err := h.service.Create(ctx, req)"
      },
      production: {
        title: "Repository respects context",
        code: "func (r Repo) Find(ctx context.Context, id string) (Order, error) {\n    row := r.db.QueryRowContext(ctx, `SELECT id, status FROM orders WHERE id=$1`, id)\n    var order Order\n    if err := row.Scan(&order.ID, &order.Status); err != nil {\n        return Order{}, fmt.Errorf(\"find order %s: %w\", id, err)\n    }\n    return order, nil\n}"
      },
      lab: "Add cancellation tests for a slow dependency. Verify deadline budgeting, upstream cancellation, cleanup, and no leaked goroutines.",
      checks: ["I can explain context values vs business parameters.", "I can budget deadlines across layers.", "I can stop goroutines on cancellation."],
      existing: ["13_production_patterns", "15_concurrency_patterns"]
    },
    {
      id: "m10-structured-concurrency",
      title: "Structured Concurrency",
      phase: "Senior Production Engineer",
      track: "Concurrency",
      level: "Senior",
      duration: "3 days",
      outcome: "Use errgroup, channels, mutexes, semaphores, and rate limits for the right problems.",
      topics: ["errgroup", "channels", "sync primitives", "when channels are wrong", "backpressure"],
      read: [
        "Use `errgroup` when several related goroutines share cancellation and one result controls the group.",
        "Use channels for ownership transfer or coordination. Use mutexes for protecting shared state.",
        "Limit concurrency explicitly before downstream systems become the limiter."
      ],
      simple: {
        title: "errgroup with limit",
        code: "g, ctx := errgroup.WithContext(ctx)\ng.SetLimit(8)\nfor _, item := range items {\n    item := item\n    g.Go(func() error { return checker.Check(ctx, item) })\n}\nif err := g.Wait(); err != nil { return err }"
      },
      production: {
        title: "Mutex for shared cache",
        code: "type Cache struct {\n    mu sync.RWMutex\n    m  map[string]Order\n}\n\nfunc (c *Cache) Get(id string) (Order, bool) {\n    c.mu.RLock()\n    defer c.mu.RUnlock()\n    order, ok := c.m[id]\n    return order, ok\n}"
      },
      lab: "Build a stock checker that fans out to dependencies with a limit, cancels on first hard failure, and preserves partial soft failures.",
      checks: ["I can defend channel vs mutex choice.", "I can prevent unlimited goroutines.", "I can model backpressure explicitly."],
      existing: ["15_concurrency_patterns"]
    },
    {
      id: "m11-distributed-failure",
      title: "Distributed Failure Patterns",
      phase: "Senior Production Engineer",
      track: "Concurrency",
      level: "Senior",
      duration: "3 days",
      outcome: "Design retries, timeouts, circuit breakers, outbox, and backpressure without causing retry storms.",
      topics: ["retries", "backpressure", "partial failure", "idempotency", "OpenTelemetry over hope"],
      read: [
        "Retries need budgets, jitter, idempotency, and observability.",
        "Circuit breakers protect callers and dependencies from cascading failure.",
        "Outbox prevents the classic database saved, event lost failure."
      ],
      simple: {
        title: "Retry budget",
        code: "for attempt := 0; attempt < 3; attempt++ {\n    err := call(ctx)\n    if err == nil { return nil }\n    if !temporary(err) { return err }\n\n    timer := time.NewTimer(jitter(attempt))\n    select {\n    case <-ctx.Done():\n        timer.Stop()\n        return ctx.Err()\n    case <-timer.C:\n    }\n}\nreturn ErrRetryBudgetExhausted"
      },
      production: {
        title: "Transactional outbox shape",
        code: "BEGIN;\nINSERT INTO orders(id, status) VALUES ($1, 'pending');\nINSERT INTO outbox(id, topic, payload) VALUES ($2, 'order.created', $3);\nCOMMIT;\n-- A worker publishes and marks the outbox row delivered later."
      },
      lab: "Implement an outbox worker with retry, max attempts, and a dead-letter state.",
      checks: ["I can explain retry amplification.", "I can choose sync vs async communication.", "I can protect a dependency with backpressure."],
      existing: ["04_messaging", "08_communication_patterns", "13_production_patterns"]
    },
    {
      id: "m12-testing-culture",
      title: "Testing Culture",
      phase: "Senior Production Engineer",
      track: "Quality",
      level: "Senior",
      duration: "3 days",
      outcome: "Use standard testing, table tests, fakes, testcontainers-go, race detector, and CI gates as a normal workflow.",
      topics: ["standard testing", "table-driven tests", "testcontainers-go", "race detector in CI"],
      read: [
        "Test behavior at the smallest useful boundary.",
        "Use fakes for deterministic unit tests. Use testcontainers for real integration confidence.",
        "Run `-race` in CI and before trusting concurrency changes.",
        "If a repo only has a placeholder container test, treat this module as the upgrade path: add the testcontainers-go dependency, run migrations, and isolate state per test."
      ],
      simple: {
        title: "Table-driven test",
        code: "for _, tt := range tests {\n    t.Run(tt.name, func(t *testing.T) {\n        got, err := svc.Create(ctx, tt.req)\n        require.ErrorIs(t, err, tt.wantErr)\n        assert.Equal(t, tt.want, got)\n    })\n}"
      },
      production: {
        title: "Integration test shape",
        code: "ctx := context.Background()\npg, err := postgres.Run(ctx, \"postgres:16-alpine\")\nrequire.NoError(t, err)\nt.Cleanup(func() { _ = pg.Terminate(ctx) })\n\n// migrate, connect through pgx, run repository tests"
      },
      lab: "Add one unit test, one httptest transport test, one race-sensitive test, and one implemented testcontainer-backed repository test with migrations and per-test isolation.",
      checks: ["I can choose unit vs integration vs system test.", "I can run race detector cleanly.", "I can isolate database state per test."],
      existing: ["05_unit_testing", "06_integration_testing", "10_database"]
    },
    {
      id: "m13-lint-static-analysis",
      title: "Linting and Static Analysis",
      phase: "Senior Production Engineer",
      track: "Quality",
      level: "Senior",
      duration: "1 day",
      outcome: "Create a tuned `golangci-lint` config that catches real defects without burying the team in noise.",
      topics: ["golangci-lint", "gofmt", "goimports", "gosec", "staticcheck", "strict linting"],
      read: [
        "Formatting is not optional. Automate `gofmt` and `goimports`.",
        "Start strict, then tune intentionally when a rule conflicts with the project.",
        "Security checks are a baseline, not a replacement for design review."
      ],
      simple: {
        title: "Core local checks",
        code: "gofmt -w .\ngoimports -w .\ngolangci-lint run ./..."
      },
      production: {
        title: "CI lint stage",
        code: "lint:\n  stage: verify\n  script:\n    - golangci-lint run --timeout=5m ./...\n    - go test -race ./..."
      },
      lab: "Add `.golangci.yml` with staticcheck, gosec, govet, ineffassign, unused, revive, and a documented timeout.",
      checks: ["I can explain each enabled linter.", "I can tune noisy rules without disabling quality.", "I can keep CI lint deterministic."],
      existing: ["go.mod"]
    },
    {
      id: "m14-observability",
      title: "OpenTelemetry End to End",
      phase: "Senior Production Engineer",
      track: "Observability",
      level: "Senior",
      duration: "3 days",
      outcome: "Instrument traces, metrics, and logs so production behavior is visible without guessing.",
      topics: ["OpenTelemetry", "traces", "metrics", "logs", "one pipeline", "dashboards you look at"],
      read: [
        "A trace tells the story of one request across services.",
        "Metrics reveal trends and SLO health. Logs explain specific events.",
        "Correlation IDs and trace IDs must move through HTTP, gRPC, database, and async work.",
        "A real implementation needs exporter setup, resource attributes, semantic conventions, sampling rules, baggage caution, and async event trace propagation."
      ],
      simple: {
        title: "Span around a service operation",
        code: "ctx, span := tracer.Start(ctx, \"OrderService.Create\")\ndefer span.End()\nspan.SetAttributes(attribute.String(\"order.customer\", req.CustomerID))"
      },
      production: {
        title: "Structured log with trace context",
        code: "log.InfoContext(ctx, \"order created\",\n    \"order_id\", order.ID,\n    \"customer_id\", order.CustomerID,\n    \"total\", order.Total,\n)"
      },
      lab: "Produce a trace crossing HTTP -> service -> database -> event publish. Add one counter, one latency histogram, one structured log with trace correlation, one dashboard panel, and one actionable alert.",
      checks: ["I can explain trace vs metric vs log.", "I can propagate context through HTTP, gRPC metadata, and async events.", "I can design a dashboard tied to an operational question."],
      existing: ["13_production_patterns", "09_complete_demo"]
    },
    {
      id: "m15-performance",
      title: "Performance Engineering",
      phase: "Senior Production Engineer",
      track: "Observability",
      level: "Senior",
      duration: "4 days",
      outcome: "Use benchmarks and pprof to make evidence-based latency, allocation, CPU, and memory improvements.",
      topics: ["pprof", "testing.B", "allocation reduction", "latency under load", "GC trade-offs"],
      read: [
        "Do not optimize by taste. Start with a profile or benchmark.",
        "Use `testing.B` with `-benchmem` to see allocations.",
        "p99 latency is shaped by allocations, blocking, downstream dependencies, and queues.",
        "Use CPU, heap, goroutine, mutex, and block profiles. Add regression thresholds when a performance target matters."
      ],
      simple: {
        title: "Benchmark command",
        code: "go test -bench=. -benchmem ./...\ngo test -run '^$' -bench BenchmarkCreateOrder -cpuprofile cpu.out ./05_unit_testing"
      },
      production: {
        title: "pprof server on admin mux",
        code: "import \"net/http/pprof\"\n\nadmin := http.NewServeMux()\nadmin.HandleFunc(\"GET /healthz\", health)\nadmin.HandleFunc(\"GET /debug/pprof/\", pprof.Index)\nadmin.HandleFunc(\"GET /debug/pprof/profile\", pprof.Profile)\nadmin.HandleFunc(\"GET /debug/pprof/trace\", pprof.Trace)\nsrv := &http.Server{Addr: \":6060\", Handler: admin}"
      },
      lab: "Write a benchmark, capture CPU/heap/goroutine profiles, reduce one allocation or blocking point, and add a short performance note with p95/p99 risk and regression threshold.",
      checks: ["I can read `-benchmem` output.", "I can capture CPU, heap, goroutine, mutex, and block profiles.", "I can avoid premature optimization."],
      existing: ["05_unit_testing", "15_concurrency_patterns"]
    },
    {
      id: "m16-docker-binaries",
      title: "Small Static Binaries",
      phase: "Senior Production Engineer",
      track: "Delivery",
      level: "Senior",
      duration: "2 days",
      outcome: "Build and ship small Go binaries with distroless or scratch images and multi-arch support when needed.",
      topics: ["distroless", "scratch static binaries", "multi-arch", "Docker"],
      read: [
        "Go services can ship as small static binaries when cgo is disabled and dependencies permit it.",
        "Scratch is minimal. Distroless is often friendlier for CA certificates and runtime essentials.",
        "Multi-arch images matter when you deploy on mixed ARM and AMD64 environments."
      ],
      simple: {
        title: "Static build",
        code: "CGO_ENABLED=0 GOOS=linux GOARCH=amd64 go build -trimpath -ldflags='-s -w' -o app ./09_complete_demo/cmd"
      },
      production: {
        title: "Distroless Dockerfile",
        code: "FROM golang:1.26.4 AS build\nWORKDIR /src\nCOPY . .\nRUN CGO_ENABLED=0 go build -trimpath -o /out/app ./09_complete_demo/cmd\n\n# Production teams should pin base images by digest.\nFROM gcr.io/distroless/static-debian12\nCOPY --from=build /out/app /app\nUSER nonroot:nonroot\nENTRYPOINT [\"/app\"]"
      },
      lab: "Create a Dockerfile for the demo service and document scratch vs distroless trade-offs.",
      checks: ["I can build a static binary.", "I can explain image attack surface.", "I can produce multi-arch image commands."],
      existing: ["09_complete_demo"]
    },
    {
      id: "m17-kubernetes-ci",
      title: "Kubernetes, CI, and Dashboards",
      phase: "Senior Production Engineer",
      track: "Delivery",
      level: "Senior",
      duration: "3 days",
      outcome: "Deploy a service with sane probes, resource limits, CI gates, rollout safety, and dashboards that matter.",
      topics: ["Kubernetes", "sane CI", "dashboards", "shipping safely"],
      read: [
        "Readiness means ready to receive traffic. Liveness means the process is wedged and should restart.",
        "Resource requests and limits are part of performance design.",
        "Dashboards should answer operational questions, not decorate a wall.",
        "Release safety includes graceful shutdown, `preStop`, rollout/rollback strategy, migration ordering, secrets/config handling, HPA caveats, SLO alerts, and error-budget panels."
      ],
      simple: {
        title: "Probe endpoints",
        code: "GET /healthz  -> process alive\nGET /readyz   -> database, broker, migrations, warm dependencies ready"
      },
      production: {
        title: "Deployment fragment",
        code: "readinessProbe:\n  httpGet: { path: /readyz, port: http }\n  periodSeconds: 5\nlivenessProbe:\n  httpGet: { path: /healthz, port: http }\n  periodSeconds: 10\nresources:\n  requests: { cpu: 100m, memory: 128Mi }\n  limits: { memory: 256Mi }"
      },
      lab: "Write Kubernetes manifests with separate liveness/readiness, graceful shutdown, `preStop`, resource requests, config/secrets, rollout/rollback notes, migration ordering, CI verify gates, and an SLO dashboard sketch.",
      checks: ["I can explain readiness vs liveness.", "I can choose resource requests from evidence.", "I can define release and CI gates that protect production."],
      existing: ["09_complete_demo", "10_database"]
    },
    {
      id: "m18-events-scale",
      title: "Event-Driven Systems at Scale",
      phase: "Senior Production Engineer",
      track: "Delivery",
      level: "Senior+",
      duration: "3 days",
      outcome: "Design Kafka, NATS, or JetStream flows with ordering, replay, idempotent consumers, DLQs, and backpressure.",
      topics: ["Kafka", "NATS", "JetStream", "event-driven scale", "delivery guarantees"],
      read: [
        "Choose Kafka when replay, partitions, and event logs are the product need.",
        "Choose NATS when low-latency messaging and operational simplicity matter.",
        "Consumers must be idempotent because at-least-once delivery means duplicates are normal.",
        "Hands-on competence means producing and consuming events, understanding consumer groups, offset or ack semantics, partition keys, JetStream durable consumers, replay drills, and poison message observability."
      ],
      simple: {
        title: "Consumer idempotency",
        code: "if seen(event.ID) {\n    return nil\n}\nif err := apply(event); err != nil {\n    return err\n}\nmarkSeen(event.ID)"
      },
      production: {
        title: "Poison message policy",
        code: "attempts++\nif attempts >= maxAttempts {\n    publish(\"orders.dlq\", event)\n    ack(event)\n    return\n}\nnackWithBackoff(event)"
      },
      lab: "Implement or deeply specify an `order.created` producer/consumer path with partition key, consumer group behavior, offset/ack semantics, retry policy, DLQ, replay drill, and dashboard alerts.",
      checks: ["I can choose Kafka vs NATS vs RabbitMQ.", "I can design idempotent consumers and durable subscriptions.", "I can explain ordering, replay, and poison message trade-offs."],
      existing: ["04_messaging", "08_communication_patterns"]
    },
    {
      id: "m19-security-regulated",
      title: "Security and Regulated Domains",
      phase: "Senior Production Engineer",
      track: "Delivery",
      level: "Senior",
      duration: "2 days",
      outcome: "Apply safe defaults for secrets, audit logs, input validation, SQL safety, and high-cost failure domains like payments.",
      topics: ["payments", "fintech", "regulated environments", "mistakes cost money", "gosec"],
      read: [
        "Secrets are configuration, not code or logs.",
        "Audit logs must be useful, tamper-aware, and privacy-conscious.",
        "Validation, authorization, and idempotency are separate responsibilities.",
        "Payments and regulated systems need PCI/PII boundaries, audit event schemas, ledger-style invariants, reconciliation, webhook verification, replay safety, fraud/risk handoff, and least-privilege data access."
      ],
      simple: {
        title: "No secrets in logs",
        code: "log.InfoContext(ctx, \"payment requested\",\n    \"payment_id\", payment.ID,\n    \"amount\", payment.Amount,\n    \"card\", \"redacted\",\n)"
      },
      production: {
        title: "Authorization before mutation",
        code: "if !policy.CanCancel(user, order) {\n    return domain.ErrForbidden\n}\nif err := orders.Cancel(ctx, order.ID); err != nil {\n    return err\n}"
      },
      lab: "Write an ADR for idempotent payment capture. Include duplicate webhook handling, audit schema, reconciliation query, redacted logs, least-privilege DB access, and a partial-failure runbook.",
      checks: ["I can separate authn, authz, validation, and audit.", "I can identify PCI/PII boundaries and sensitive log data.", "I can design duplicate-safe money movement and reconciliation."],
      existing: ["12_http_api", "14_error_handling"]
    },
    {
      id: "m20-dev-tools-cli",
      title: "Developer Tools and CLIs",
      phase: "Senior Production Engineer",
      track: "Delivery",
      level: "Nice-to-have",
      duration: "2 days",
      outcome: "Build CLIs and internal tools other engineers want to use, with good UX, errors, config, and tests.",
      topics: ["developer tools", "CLIs", "Cobra", "Bubble Tea", "daily engineering workflow"],
      read: [
        "A CLI is a user interface. It needs clear help, stable output, exit codes, and useful errors.",
        "Prefer standard `flag` for small tools. Add Cobra when command trees justify it.",
        "Interactive TUIs are powerful, but automation-friendly commands matter first."
      ],
      simple: {
        title: "Standard flag CLI",
        code: "func main() {\n    config := flag.String(\"config\", \"config.yaml\", \"path to config\")\n    flag.Parse()\n    if err := run(*config); err != nil {\n        fmt.Fprintln(os.Stderr, err)\n        os.Exit(1)\n    }\n}"
      },
      production: {
        title: "Automation-friendly output",
        code: "type Result struct {\n    OK      bool   `json:\"ok\"`\n    Message string `json:\"message\"`\n}\njson.NewEncoder(os.Stdout).Encode(Result{OK: true, Message: \"verified\"})"
      },
      lab: "Create a `coursectl` sketch that runs checks for a module and prints JSON for CI.",
      checks: ["I can design exit codes.", "I can avoid interactive-only tooling.", "I can test CLI output deterministically."],
      existing: ["go.mod"]
    },
    {
      id: "m21-architecture-writing",
      title: "ADRs, RFCs, and Demos",
      phase: "Architect and Staff Track",
      track: "Leadership",
      level: "Senior",
      duration: "2 days",
      outcome: "Write decisions people can trust and communicate through working demos instead of vague status reports.",
      topics: ["write ADRs", "clear written English", "weekly demos", "status reports are not communication"],
      read: [
        "An ADR records context, decision, consequences, and alternatives. Keep it readable.",
        "A good RFC makes trade-offs explicit before implementation cost is sunk.",
        "Demos should show real behavior, failure handling, and next risks."
      ],
      simple: {
        title: "ADR outline",
        code: "# ADR: Use sqlc for order queries\n\n## Context\n## Decision\n## Consequences\n## Alternatives considered\n## Follow-up"
      },
      production: {
        title: "Demo script",
        code: "1. Create order through HTTP.\n2. Show trace across handler, service, database, event publisher.\n3. Kill dependency and show timeout/error behavior.\n4. Show dashboard and logs.\n5. Explain remaining risk."
      },
      lab: "Write one ADR choosing REST, gRPC, or async messaging for a feature. Record alternatives and consequences.",
      checks: ["I can write a decision clearly.", "I can demo failure behavior.", "I can separate facts from preferences."],
      existing: ["03_grpc/proto/order.proto", "04_messaging/bus.go", "08_communication_patterns/patterns.go"]
    },
    {
      id: "m22-oncall-runbooks",
      title: "On-Call and Runbooks",
      phase: "Architect and Staff Track",
      track: "Leadership",
      level: "Senior",
      duration: "2 days",
      outcome: "Prepare the next engineer to diagnose and recover the service during incidents.",
      topics: ["participate in on-call", "write the runbook", "dashboards you look at"],
      read: [
        "A runbook should start with symptoms, dashboards, immediate checks, safe actions, and escalation paths.",
        "Alert only when action is needed. Page fatigue is a reliability bug.",
        "Post-incident notes should improve systems, tests, dashboards, and docs."
      ],
      simple: {
        title: "Runbook skeleton",
        code: "# Orders API high latency\n\nSymptoms:\nDashboards:\nFirst checks:\nSafe mitigations:\nEscalate when:\nAfter incident:"
      },
      production: {
        title: "Actionable alert",
        code: "Alert: p95 create_order latency > 800ms for 10m\nCheck: database pool saturation, dependency errors, queue depth\nMitigate: reduce rollout, increase workers only if queue is bounded"
      },
      lab: "Write a runbook for one failure in the complete demo: database down, event subscriber stuck, or inventory timeout.",
      checks: ["I can design actionable alerts.", "I can write safe mitigation steps.", "I can improve the runbook after a drill."],
      existing: ["09_complete_demo", "13_production_patterns"]
    },
    {
      id: "m24-system-boundaries",
      title: "Service and System Boundaries",
      phase: "Architect and Staff Track",
      track: "Architecture",
      level: "Architect",
      duration: "3 days",
      outcome: "Decide where services, packages, APIs, databases, events, and teams should be separated or kept together.",
      topics: ["architecture decisions", "service boundaries", "platform build", "distributed systems"],
      read: [
        "A boundary is a cost. Split only when ownership, scaling, data, deployment, or reliability needs justify it.",
        "Start from product capabilities and data ownership, not from fashionable service counts.",
        "A good architecture makes local changes cheap and cross-boundary changes explicit.",
        "Architects design reversibility: what must be stable now, and what can stay intentionally flexible."
      ],
      simple: {
        title: "Boundary question set",
        code: "For each proposed service boundary, answer:\n- Who owns the data?\n- Who deploys it?\n- What failure is isolated?\n- What latency is added?\n- What transaction is lost?\n- What team communication improves?"
      },
      production: {
        title: "Architecture decision matrix",
        code: "Option A: keep order + payment in one service\nPros: transaction safety, simpler operations\nCons: larger deployable, coupled scaling\n\nOption B: split payment service\nPros: isolated ownership, compliance boundary\nCons: distributed transaction, idempotency, observability cost\n\nDecision: split only after payment workflow and compliance ownership are stable."
      },
      lab: "Redesign the demo as either a modular monolith or three services. Write an ADR that defends boundaries, data ownership, failure isolation, and rollback plan.",
      checks: ["I can explain why not every package should become a service.", "I can compare modular monolith vs microservices honestly.", "I can design boundaries around data and ownership."],
      existing: ["09_complete_demo", "07_capstone", "08_communication_patterns"]
    },
    {
      id: "m25-evolutionary-architecture",
      title: "Evolutionary Architecture and Migrations",
      phase: "Architect and Staff Track",
      track: "Architecture",
      level: "Architect",
      duration: "3 days",
      outcome: "Plan changes that can ship safely while old clients, data, messages, and services still exist.",
      topics: ["multi-quarter platform build", "migration strategy", "backward compatibility", "international product teams"],
      read: [
        "Large migrations fail when they require a single perfect cutover.",
        "Use expand-and-contract: add new shape, dual-write or backfill, verify, move readers, then remove old shape.",
        "Compatibility must cover HTTP, protobuf, SQL schema, event payloads, dashboards, and runbooks.",
        "A migration plan needs kill switches, metrics, ownership, rollout order, and a rollback story."
      ],
      simple: {
        title: "Expand-contract schema change",
        code: "1. Add nullable new column.\n2. Write both old and new fields.\n3. Backfill old rows.\n4. Move reads to new field.\n5. Enforce NOT NULL / constraints.\n6. Remove old field after clients migrate."
      },
      production: {
        title: "Compatibility checklist",
        code: "HTTP: old clients still parse responses\nProtobuf: field numbers reserved, new fields optional\nSQL: migration is online or bounded\nEvents: consumers ignore unknown fields\nTelemetry: old and new paths visible\nRollback: data written during rollout remains valid"
      },
      lab: "Design a migration from sqlx-style repository code to pgx/sqlc without stopping feature work. Include phases, metrics, compatibility risks, and rollback.",
      checks: ["I can plan expand-and-contract changes.", "I can migrate contracts without breaking clients.", "I can sequence work across teams and releases."],
      existing: ["10_database", "03_grpc", "12_http_api"]
    },
    {
      id: "m26-reliability-architecture",
      title: "Reliability Architecture and SLOs",
      phase: "Architect and Staff Track",
      track: "Architecture",
      level: "Architect",
      duration: "3 days",
      outcome: "Turn product expectations into SLOs, error budgets, dependency strategies, and operational decisions.",
      topics: ["dashboards you look at", "on-call", "partial failure", "platform reliability"],
      read: [
        "Availability is a product promise. Do not choose SLOs only because a chart looks nice.",
        "Error budgets connect reliability work to product trade-offs.",
        "Architectural reliability includes timeouts, queues, data repair, graceful degradation, incident response, and capacity planning.",
        "A dependency can be required, optional, cached, queued, or isolated. Pick intentionally."
      ],
      simple: {
        title: "SLO definition",
        code: "SLO: 99.9% of CreateOrder requests complete under 800ms over 28 days.\nError budget: 0.1% bad events.\nBad event: 5xx, timeout, or latency > 800ms."
      },
      production: {
        title: "Degradation strategy",
        code: "Inventory required: fail closed if unavailable.\nAnalytics optional: enqueue event and return success.\nNotifications optional: retry async, DLQ after max attempts.\nRecommendations optional: skip and record degraded response."
      },
      lab: "Create an SLO and degradation design for order creation. Include bad-event definition, dashboard panels, alert rules, and what feature work pauses when the budget burns.",
      checks: ["I can define user-centered SLOs.", "I can classify dependencies by failure behavior.", "I can connect reliability to product decisions."],
      existing: ["09_complete_demo", "13_production_patterns", "04_messaging"]
    },
    {
      id: "m27-technical-strategy",
      title: "Technical Strategy and Team Leverage",
      phase: "Architect and Staff Track",
      track: "Architecture",
      level: "Staff",
      duration: "2 days",
      outcome: "Create technical direction that helps a team move faster without centralizing every decision on one person.",
      topics: ["staff-level experience", "leading a small team", "platform build", "weekly demos"],
      read: [
        "Staff work is leverage: unblock teams, reduce repeated decisions, and make good defaults easy.",
        "A platform is only useful if product engineers can adopt it with less effort than inventing their own path.",
        "Standards need escape hatches. If the standard cannot explain exceptions, it becomes bureaucracy.",
        "Communication is part of architecture: RFCs, demos, migration guides, review checklists, and decision logs."
      ],
      simple: {
        title: "Platform adoption plan",
        code: "1. Pick one painful repeated workflow.\n2. Build the smallest golden path.\n3. Migrate one service with the team.\n4. Write docs from the migration.\n5. Add CI checks only after the path is proven."
      },
      production: {
        title: "Architecture review rubric",
        code: "Review for:\n- user and business goal\n- data ownership\n- failure modes\n- operational cost\n- migration and rollback\n- security and privacy\n- test strategy\n- observability\n- long-term maintenance"
      },
      lab: "Write a one-page technical strategy for this Go platform course: standards, golden path, migration order, team responsibilities, and how success is measured.",
      checks: ["I can create leverage without becoming a bottleneck.", "I can define a golden path and escape hatch.", "I can review architecture through product, operations, and team cost."],
      existing: ["go.mod", "09_complete_demo/system.go", "13_production_patterns/config.go"]
    },
    {
      id: "m28-capstone-platform",
      title: "Architect-Level Production Capstone",
      phase: "Architect and Staff Track",
      track: "Capstone",
      level: "Architect",
      duration: "2-3 weeks",
      outcome: "Ship and defend a small order platform with implementation, architecture decisions, migration plan, reliability model, telemetry, delivery path, ADR, and runbook.",
      topics: ["end-to-end senior Go", "architecture ownership", "distributed systems", "performance", "shipping", "communication"],
      read: [
        "The capstone is not done when the happy path works. It is done when failure behavior is tested and observable.",
        "Use the simplest architecture that demonstrates production constraints.",
        "Every important decision gets a short ADR. Every operational risk gets a runbook entry."
      ],
      simple: {
        title: "Feature target",
        code: "CancelOrder(ctx, orderID)\n- HTTP endpoint\n- gRPC-compatible internal model\n- Postgres transaction\n- idempotent order.cancelled event\n- tests and trace"
      },
      production: {
        title: "Definition of done",
        code: "go test ./...\ngo test -race ./...\ngolangci-lint run ./...\ngo test -bench=. -benchmem ./...\ndocker build .\nOpenAPI spec checked\nProtobuf generated\nsqlc query path added\nKubernetes manifests reviewed\nDashboard and alert defined\nADR written\nRunbook written\nIncident drill completed"
      },
      lab: "Implement the cancellation feature and demo it under normal flow, duplicate request, missing order, dependency timeout, database contention, event publish retry, and incident drill.",
      checks: ["I can trace the feature across every layer.", "I can prove important behavior with tests and telemetry.", "I can explain production trade-offs in writing."],
      existing: ["07_capstone", "09_complete_demo", "10_database"]
    }
  ]
};

const moduleGuides = {
  "m01-toolchain": {
    context: "This module turns the repo into a professional feedback loop. A middle engineer can run tests; a senior engineer knows which command proves which risk and keeps the project reproducible for the next person.",
    path: [
      "Confirm the Go version, module path, and dependency graph.",
      "Run one package test, all tests, race tests, and one benchmark command.",
      "Create repeatable commands so the browser course, terminal, and CI all teach the same workflow.",
      "Practice `go work` only as a development workspace tool, not as a production dependency hiding place."
    ],
    tricky: [
      "`go test ./...` is not enough for concurrency work; use `-race` when goroutines or shared state change.",
      "`go work` can hide broken module versions if you rely on local replace behavior too long.",
      "Benchmarks without `-benchmem` hide allocation regressions."
    ]
  },
  "m02-idiomatic-boundaries": {
    context: "This is where the course stops being syntax and starts being design. The goal is to make business code easy to test, replace, and reason about without spreading HTTP, SQL, or broker details everywhere.",
    path: [
      "Identify the domain operation before naming packages or interfaces.",
      "Put small interfaces at the consumer side and return concrete types from constructors.",
      "Keep request DTOs, domain models, persistence rows, and response DTOs separate.",
      "Map errors once at the edge instead of leaking infrastructure errors to clients."
    ],
    tricky: [
      "Do not create interfaces just because a concrete type exists; create them when a consumer needs behavior.",
      "A DTO with `json` and `db` tags is usually a warning sign that one struct is doing too much.",
      "Wrapping with `%v` loses error identity; use `%w` when callers need `errors.Is` or `errors.As`."
    ]
  },
  "m03-runtime-memory": {
    context: "Senior Go requires understanding why code behaves the way it does under load. This module connects pointers, allocations, goroutine lifetime, scheduler behavior, and garbage collection pressure.",
    path: [
      "Use pointers only when mutation, optionality, identity, or copy cost justify them.",
      "Run escape analysis and connect compiler output to actual allocations.",
      "Create and fix a goroutine leak using context cancellation.",
      "Benchmark one allocation-heavy path and explain how it affects GC and latency."
    ],
    tricky: [
      "A pointer can increase heap pressure if it forces a value to escape.",
      "A goroutine blocked on channel send, receive, sleep, or I/O is still a leaked resource if no owner can stop it.",
      "Lower allocation count is not automatically better if it makes code unsafe or much harder to maintain."
    ]
  },
  "m04-http-serve-mux": {
    context: "HTTP handlers are the public edge of a service. This module teaches the standard-library-first shape: route, decode, validate, call service, map errors, encode response.",
    path: [
      "Build routes with modern `http.ServeMux` path parameters.",
      "Write a strict JSON decoder with size limits, unknown-field rejection, and trailing-token checks.",
      "Keep handlers thin and push business behavior into services.",
      "Test handlers with `httptest` and prove status code, response body, and error mapping."
    ],
    tricky: [
      "Passing `nil` to `http.MaxBytesReader` is not production-ready; pass the `ResponseWriter`.",
      "Returning `err.Error()` to clients can leak internals. Log details server-side and return stable public codes.",
      "Middleware order matters: recovery and request IDs should wrap the handlers consistently."
    ]
  },
  "m05-openapi-contracts": {
    context: "A public REST API is not just handler code. It is a contract clients build against, so compatibility, examples, pagination, errors, and deprecation rules matter.",
    path: [
      "Define consistent response and error bodies before adding many routes.",
      "Add pagination, filtering, idempotency headers, and auth error examples.",
      "Write OpenAPI examples for success and failure paths.",
      "Treat schema validation as a CI gate, not a documentation chore."
    ],
    tricky: [
      "Adding optional response fields is usually compatible; renaming or changing meaning is not.",
      "Pagination without stable ordering creates missing or duplicated records.",
      "Error strings are not contracts; error codes are."
    ]
  },
  "m06-grpc-protobuf": {
    context: "gRPC is for typed internal communication. This module teaches protobuf compatibility, generation, interceptors, deadlines, metadata, status codes, and streaming decisions.",
    path: [
      "Design messages with stable field numbers and useful zero values.",
      "Generate Go code with a reproducible command and test with `bufconn`.",
      "Map domain errors to gRPC status codes without leaking storage details.",
      "Use interceptors for tracing, logging, auth, recovery, and deadline propagation."
    ],
    tricky: [
      "Never reuse a removed protobuf field number or name; reserve it.",
      "Enum zero values should mean unspecified, not a real business state.",
      "Streaming adds lifecycle, backpressure, and cancellation problems; do not use it only because it looks advanced."
    ]
  },
  "m07-postgres-pgx-sqlc": {
    context: "Database code is where many Go services become fragile. This module moves from generic repository examples toward explicit SQL, pgx pools, sqlc-generated types, migrations, and query evidence.",
    path: [
      "Start from a real query and write it in SQL first.",
      "Generate typed access with sqlc rather than hand-mapping rows everywhere.",
      "Inspect `EXPLAIN (ANALYZE, BUFFERS)` before adding indexes.",
      "Tune pgx pool settings based on service concurrency and database capacity."
    ],
    tricky: [
      "An ORM can hide query shape but cannot hide bad indexes or lock contention.",
      "Indexes speed reads but slow writes and take storage; every index needs a reason.",
      "Connection pool size is not a throughput knob if the database is already saturated."
    ]
  },
  "m08-transactions-locks": {
    context: "This module teaches correctness under concurrent writes. The target is not only to save data, but to save it atomically, retry safely, and prevent duplicate business effects.",
    path: [
      "Wrap multi-table writes in an explicit transaction.",
      "Add idempotency keys for retryable client operations.",
      "Use optimistic locking when conflicts are expected but rare.",
      "Run a contention drill and inspect deadlock or lock-wait behavior."
    ],
    tricky: [
      "Inserting an order and items without a transaction can leave partial data.",
      "`SELECT FOR UPDATE` can protect correctness and also create lock queues.",
      "Idempotency must compare request intent, not only remember that a key existed."
    ]
  },
  "m09-context-lifetimes": {
    context: "Every goroutine and external call needs an owner. This module makes cancellation and deadline budgeting a default habit across handlers, services, repositories, and workers.",
    path: [
      "Accept `context.Context` as the first argument for request-scoped work.",
      "Respect an upstream deadline before creating a new timeout.",
      "Propagate context into database, gRPC, HTTP client, and worker calls.",
      "Test that slow dependencies stop quickly after cancellation."
    ],
    tricky: [
      "Do not store context in structs; pass it through call paths.",
      "Do not use context values for normal business parameters.",
      "A timeout at every layer can accidentally make the real budget shorter than intended."
    ]
  },
  "m10-structured-concurrency": {
    context: "This module teaches when to use errgroup, channels, mutexes, semaphores, and rate limits. The goal is controlled parallelism, not just launching goroutines.",
    path: [
      "Use `errgroup` for related goroutines with shared cancellation.",
      "Use channels for coordination or ownership transfer.",
      "Use mutexes for shared memory when that is clearer and safer.",
      "Add explicit limits before downstream services become the limiter."
    ],
    tricky: [
      "A channel is not automatically more idiomatic than a mutex.",
      "Unbounded goroutines are a production incident waiting for traffic.",
      "Capturing loop variables incorrectly is still a common concurrency bug."
    ]
  },
  "m11-distributed-failure": {
    context: "Real services fail partially. This module connects retries, jitter, timeouts, circuit breakers, outbox, DLQ, and backpressure into one failure model.",
    path: [
      "Classify errors as retryable, permanent, or unknown.",
      "Add jitter and cancellation-aware retry loops.",
      "Use an outbox when database state and event publication must not diverge.",
      "Design DLQ handling and alerts before messages fail in production."
    ],
    tricky: [
      "Retrying non-idempotent operations can duplicate money, emails, or state changes.",
      "A retry storm can take down a recovering dependency.",
      "An outbox is only atomic when the business row and event row are saved in the same transaction."
    ]
  },
  "m12-testing-culture": {
    context: "A senior Go engineer proves behavior at the right level. This module builds a testing stack from table tests to race tests and real-component integration tests.",
    path: [
      "Start with table-driven unit tests around business decisions.",
      "Use fakes and spies before reaching for heavyweight mocks.",
      "Test HTTP/gRPC adapters separately from services.",
      "Use testcontainers for database behavior that in-memory fakes cannot prove."
    ],
    tricky: [
      "A test that knows too much implementation detail becomes a refactor tax.",
      "In-memory tests cannot prove SQL constraints, transactions, indexes, or locks.",
      "Race detector clean is required for confidence in shared-memory concurrency."
    ]
  },
  "m13-lint-static-analysis": {
    context: "Static analysis is a team agreement. This module teaches how to make strict quality checks useful without creating noisy CI that everyone ignores.",
    path: [
      "Run gofmt and goimports automatically.",
      "Enable staticcheck, govet, gosec, unused, ineffassign, and selected style rules.",
      "Document every disabled or tuned rule.",
      "Make lint part of local verify and CI."
    ],
    tricky: [
      "A noisy linter becomes invisible. Tune intentionally instead of turning everything off.",
      "Security linters catch patterns, not architecture mistakes.",
      "Lint config should be versioned with the repo so every developer sees the same rules."
    ]
  },
  "m14-observability": {
    context: "Observability is how you understand production without guessing. This module teaches traces, metrics, and logs as one connected debugging surface.",
    path: [
      "Add a trace around a request path.",
      "Attach useful attributes without leaking sensitive data.",
      "Emit counters and latency histograms for business and dependency behavior.",
      "Correlate logs with request IDs and trace IDs."
    ],
    tricky: [
      "Logging everything is not observability; it is cost and noise.",
      "High-cardinality labels can break metrics systems.",
      "Trace context must survive async boundaries intentionally."
    ]
  },
  "m15-performance": {
    context: "Performance work starts with evidence. This module teaches benchmark design, pprof, allocation analysis, and latency reasoning without premature optimization.",
    path: [
      "Write a benchmark for one meaningful operation.",
      "Run with `-benchmem` and inspect allocation count.",
      "Capture CPU, heap, goroutine, mutex, and block profiles.",
      "Make one measured improvement and document the trade-off."
    ],
    tricky: [
      "A microbenchmark can lie if it does not represent production data shape.",
      "Fewer allocations can improve latency, but unreadable code is a cost.",
      "p95 and p99 latency often come from queues, locks, and dependencies, not only CPU."
    ]
  },
  "m16-docker-binaries": {
    context: "Shipping Go well means producing small, predictable artifacts. This module covers static builds, image choices, multi-arch output, and runtime safety.",
    path: [
      "Build a Linux binary with explicit GOOS, GOARCH, and CGO settings.",
      "Compare scratch and distroless images.",
      "Run as non-root and keep runtime files minimal.",
      "Document image tags and digest pinning."
    ],
    tricky: [
      "Scratch images may miss CA certificates or timezone data if the binary needs them.",
      "CGO changes whether static linking is straightforward.",
      "A tiny image is not useful if it is impossible to operate safely."
    ]
  },
  "m17-kubernetes-ci": {
    context: "This module teaches the delivery path around a Go service: CI gates, containers, Kubernetes probes, rollout safety, and dashboards tied to operations.",
    path: [
      "Separate liveness and readiness endpoints.",
      "Add graceful shutdown before relying on rolling deploys.",
      "Define resource requests from measurement, not guesses.",
      "Build CI gates that prove test, race, lint, image, and contract health."
    ],
    tricky: [
      "Liveness should be cheap; readiness can check dependencies.",
      "A bad liveness probe can restart a slow-but-recovering service into an outage.",
      "Migrations and deployments need ordering; not every schema change is safe online."
    ]
  },
  "m18-events-scale": {
    context: "Event systems are easy in demos and hard in production. This module teaches ordering, replay, idempotent consumers, poison messages, and broker choice.",
    path: [
      "Choose broker style based on replay, routing, ordering, and operational needs.",
      "Design event payloads as contracts.",
      "Make consumers idempotent before adding retries.",
      "Plan DLQ, replay, and dashboard behavior."
    ],
    tricky: [
      "At-least-once delivery means duplicates are normal.",
      "Ordering is usually per key or partition, not global.",
      "Replay can re-trigger side effects if consumers are not designed carefully."
    ]
  },
  "m19-security-regulated": {
    context: "Security is part of service design, especially around money, identity, audit, and sensitive data. This module keeps correctness and privacy visible.",
    path: [
      "Separate authentication, authorization, validation, audit, and idempotency.",
      "Redact sensitive fields from logs and traces.",
      "Design audit events with stable identifiers and actor context.",
      "Add reconciliation for workflows where mistakes cost money."
    ],
    tricky: [
      "Validation does not replace authorization.",
      "Audit logs that leak secrets create a second security problem.",
      "Payment workflows need duplicate-safe and replay-safe design from the start."
    ]
  },
  "m20-dev-tools-cli": {
    context: "Go is excellent for internal tools. This module teaches CLIs that are stable, scriptable, testable, and useful to other engineers.",
    path: [
      "Start with standard `flag` for small tools.",
      "Return useful exit codes and write errors to stderr.",
      "Support machine-readable output for automation.",
      "Only add interactive UI when non-interactive workflows are already solid."
    ],
    tricky: [
      "A CLI that only works interactively is hard to use in CI.",
      "Changing output format can break scripts, so version machine-readable output.",
      "Helpful errors should include the failed action and next step."
    ]
  },
  "m21-architecture-writing": {
    context: "Architecture work becomes useful when it is written clearly. This module teaches ADRs, RFCs, and demos that turn decisions into shared understanding.",
    path: [
      "Write the problem and constraints before the solution.",
      "Compare alternatives honestly.",
      "Record consequences and what would make the decision change.",
      "Demo working behavior, including failure behavior."
    ],
    tricky: [
      "An ADR is not a sales pitch; it is a record of trade-offs.",
      "Status updates are not the same as evidence.",
      "A decision nobody can find or understand is not really shared."
    ]
  },
  "m22-oncall-runbooks": {
    context: "Owning a service includes helping the next person recover it. This module teaches runbooks, actionable alerts, and incident learning.",
    path: [
      "Define symptoms and dashboards for one failure mode.",
      "Write safe first checks and mitigations.",
      "Decide when to escalate.",
      "Update tests, dashboards, and docs after an incident drill."
    ],
    tricky: [
      "An alert that needs no action should not page anyone.",
      "A runbook full of vague advice is worse than a short precise one.",
      "Mitigation steps must be safe under stress."
    ]
  },
  "m24-system-boundaries": {
    context: "Architectural skill starts with boundaries. This module teaches how to decide whether code should be a package, module, service, stream, database, or team-owned platform.",
    path: [
      "Start with product capability and data ownership.",
      "Compare modular monolith and service split honestly.",
      "Identify failure isolation, latency cost, operational cost, and transaction loss.",
      "Write the boundary decision and rollback plan."
    ],
    tricky: [
      "A microservice boundary can make a simple transaction into a distributed system problem.",
      "Package boundaries are cheaper than network boundaries.",
      "Team ownership can be a stronger reason to split than CPU scaling."
    ]
  },
  "m25-evolutionary-architecture": {
    context: "Staff-level Go work often means changing systems while they are running. This module teaches compatibility, migrations, dual writes, backfills, and rollback thinking.",
    path: [
      "Use expand-and-contract for schema and API changes.",
      "Keep old and new clients working during migration.",
      "Add metrics that show migration correctness.",
      "Remove old paths only after verification and rollback windows."
    ],
    tricky: [
      "A big-bang migration creates maximum risk at the worst moment.",
      "Dual writes need verification or they silently drift.",
      "Rollback must handle data written while the new path was active."
    ]
  },
  "m26-reliability-architecture": {
    context: "Reliability architecture turns product expectations into measurable promises. This module teaches SLOs, error budgets, dependency classification, and graceful degradation.",
    path: [
      "Define user-visible success and failure.",
      "Choose SLO windows and bad-event rules.",
      "Classify dependencies as required, optional, cached, queued, or isolated.",
      "Connect alerts and feature decisions to error budget burn."
    ],
    tricky: [
      "Availability numbers mean little unless tied to user-visible behavior.",
      "Too many alerts hide the one that matters.",
      "Graceful degradation must be designed before the dependency fails."
    ]
  },
  "m27-technical-strategy": {
    context: "Staff engineers create leverage. This module teaches golden paths, standards with escape hatches, migration plans, and architecture review that helps teams move faster.",
    path: [
      "Find a repeated pain that slows product work.",
      "Build the smallest useful golden path.",
      "Migrate one real service and improve the path from feedback.",
      "Document adoption, ownership, escape hatches, and success metrics."
    ],
    tricky: [
      "A standard nobody can adopt is not a platform.",
      "Central review can become a bottleneck if defaults are unclear.",
      "Architecture strategy needs measurable outcomes, not only principles."
    ]
  },
  "m28-capstone-platform": {
    context: "The capstone is where the course becomes real. You ship one feature across HTTP, gRPC, Postgres, events, tests, telemetry, delivery, architecture writing, and operations.",
    path: [
      "Pick `CancelOrder` or another real feature with state, failure, and event behavior.",
      "Design the API, data transaction, idempotency, event, and tests before coding.",
      "Instrument the request path and define the dashboard.",
      "Demo success, duplicate request, missing data, dependency timeout, retry, and incident response."
    ],
    tricky: [
      "The happy path is not the capstone; failure behavior is.",
      "If an event can fail after the database commit, you need outbox or repair.",
      "A senior solution includes proof, migration notes, and runbook, not only code."
    ]
  }
};

window.courseCurriculum.modules = window.courseCurriculum.modules.map((module) => ({
  ...moduleGuides[module.id],
  ...module
}));
