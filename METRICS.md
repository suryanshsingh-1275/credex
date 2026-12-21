# METRICS.md

## North Star metric

Qualified reports with savings over $1,000/month that book a Meterline call. This is not DAU—this is a lead-gen tool used a few times a year per company. One high-savings report that becomes a call is worth more than hundreds of low-savings lookups.

## Three input metrics

1. **Reports created per week** — total public reports saved via `POST /api/reports`. Top-of-funnel for the North Star.
2. **High-savings share** — percentage of reports with savings over $1,000/month (triggers the Meterline call CTA). Measures whether the engine finds real savings.
3. **Email signups after results** — percentage of visitors who leave an email after seeing results. Measures trust in the numbers.

## What to instrument first

- `POST /api/reports` success and failure counts (Supabase inserts).
- CTA clicks: "Create public report," "Tell me when prices drop," "Book a call with Meterline," "Share to X," "Copy link."
- `POST /api/leads` accepts and rejections (honeypot, rate limit, validation).
- OG image renders per report page (server-side count).

## Number that would change direction

If fewer than 5% of reports have savings over $50/month after 4 weeks, the engine is not finding enough real savings to justify the product. Revisit tier placements and pricing sources before adding channels.