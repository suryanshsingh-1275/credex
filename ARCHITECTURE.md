# ARCHITECTURE.md

## System diagram

```mermaid
flowchart TD
    A["Visitor lands on homepage"] --> B["Describe workload"]
    B --> C["Manual form or AI intake"]
    C --> D{"AI intake enabled?"}

    D -->|Yes| E["POST /api/intake"]
    E --> F["Rate limit and daily budget check"]
    F --> G["LLM extraction"]
    G --> H["Zod validation"]

    H -->|Valid| I["Display extracted workload lines"]
    H -->|Invalid or failed| J["Manual form fallback"]

    D -->|No| J

    I --> K["User reviews and edits workload"]
    J --> K

    K --> L["Calculate workload"]
    L --> M["Deterministic cost engine"]

    M --> N["Downgrade"]
    N --> O["Routing"]
    O --> P["Prompt caching"]
    P --> Q["Batch processing"]
    Q --> R["Committed capacity"]

    R --> S["Results page"]
    S --> T["Current and optimized spend"]
    S --> U["Per-line breakdown and model options"]

    S --> V["POST /api/reports"]
    V --> W["Save report snapshot"]
    W --> X["Public report page"]
    X --> Y["Dynamic Open Graph image"]

    S --> Z["Lead capture"]
    Z --> AA["POST /api/leads"]
    AA --> AB["Supabase and Resend"]

    style M fill:#e1f5e1,stroke:#333
    style W fill:#fff3e0,stroke:#333
    style X fill:#e3f2fd,stroke:#333
```

## Data flow

1. **Input:** A visitor describes their LLM workload on the homepage. They can also enter workload information manually.
2. **AI intake:** The application sends the description to `POST /api/intake`. The route checks input length, rate limits, and the daily LLM budget before calling the configured Gemini model.
3. **Validation:** The returned JSON is validated using Zod. Invalid output or a failed request falls back to manual entry.
4. **Workload review:** The user reviews and edits extracted values before calculation. The form supports multiple workload lines and persists its state in localStorage.
5. **Cost calculation:** `calculateWorkload` calculates current and optimized spending using deterministic TypeScript logic and the model pricing catalogue.
6. **Optimization:** The engine evaluates downgrade, routing, caching, batch processing, and committed capacity sequentially. Each lever operates on the remaining spend to avoid double counting.
7. **Results:** The application displays current monthly cost, optimized monthly cost, annual savings, individual workload breakdowns, model alternatives, and optimization contributions.
8. **Report generation:** `POST /api/reports` saves the report snapshot and generates a unique public report identifier.
9. **Public report:** The report is accessible through `/r/{id}`. Personal lead information is excluded from the public report response. The page also generates Open Graph and Twitter metadata with a dynamic image.
10. **Lead capture:** Users can optionally submit their email and other details after viewing their results. The lead API validates the submission and uses the configured database and email integrations.

## Why this stack

- **Next.js App Router and TypeScript:** Used for the frontend, server-side API routes, public reports, and strict type checking.
- **Tailwind CSS:** Used to build the interface without introducing a large UI dependency.
- **Zod:** Used to validate workload input, AI output, and lead submissions.
- **Vitest:** Used for testing the cost engine, schemas, and supporting logic.
- **Supabase Postgres:** Used for persistent report and lead storage when the required environment variables are configured.
- **Google Gemini:** Used for natural-language workload extraction. It is not responsible for calculating prices or savings.
- **Resend:** Used for transactional email when configured.
- **Render:** Used to deploy the production application.

## LLM cost and latency bounds

The LLM is only used during workload intake. The cost engine does not make LLM calls.

Intake is controlled through the `LLM_ENABLED` setting, request rate limits, and a daily spending budget. The configured daily budget has a default of $2 and a hard maximum of $5.

Each request has a 12-second timeout and a maximum output token limit of 1,200. The application reserves the estimated maximum request cost before calling the provider.

If the request fails, times out, or returns invalid output, the user can continue using the manual workload form.

Cost calculations are local deterministic operations and do not require external API calls.

## Scaling to 10,000 reports per day

The cost engine is computationally lightweight because it performs local arithmetic rather than making external calls.

At 10,000 reports per day, the average report creation rate is approximately 0.12 reports per second. Actual traffic will be uneven, so database capacity and connection pooling still need to be monitored.

The main scaling considerations are:

- Use persistent database-backed rate limiting rather than relying only on in-memory counters.
- Configure appropriate database indexes for report identifiers and lead lookups.
- Cache public report responses and generated OG images where possible.
- Keep LLM intake behind strict rate and spending limits.
- Move email delivery to a background queue if request volume increases.
- Monitor Render resource usage and Supabase database capacity.

The current application is designed as a lightweight first version. Scaling beyond this level would require load testing and monitoring rather than assuming that the existing free-tier infrastructure can handle every traffic pattern.
