# Product Metrics and Measurement Plan

## Overview

Spendtrim is an early-stage project. The purpose of measurement is to understand whether users can successfully analyse a workload, understand the result, and find an optimization that is useful to them.

The metrics below describe what I would measure as the product develops. They should not be interpreted as proof that every event is currently implemented or being collected.

## Acquisition metrics

- **Landing page visits:** Number of visits to the Spendtrim landing page.
- **Workload-start rate:** Percentage of visitors who begin entering a workload.
- **Source of traffic:** Where visitors discover the product, such as GitHub, developer communities, or direct links.

These metrics help identify which channels bring relevant users rather than just page views.

## Activation metrics

- **Workload submission rate:** Percentage of users who submit a workload.
- **Extraction success rate:** Percentage of natural-language submissions that produce valid structured workload data.
- **Manual fallback usage:** How often users need to enter or correct workload details manually.
- **Result completion rate:** Percentage of submitted workloads that reach the results page.

Activation is important because the product only provides value after a user receives a usable estimate.

## Engagement metrics

- **Optimization interaction rate:** Percentage of users who inspect or apply an optimization assumption.
- **Report generation rate:** Percentage of completed analyses that generate a shareable report.
- **Report revisit rate:** How often users return to a previously generated report.
- **Repeat analysis rate:** How often a user analyses another workload.

These measurements can help show whether Spendtrim is useful beyond a single visit.

## Reliability metrics

- API error rate.
- Gemini extraction failure rate.
- Schema validation failure rate.
- Average extraction latency.
- Cost calculation failures.
- Report creation failures.

Reliability matters because an incorrect or incomplete estimate can reduce user trust.

## Business metrics

If paid features are introduced later, I would measure:

- Free-to-paid conversion.
- Monthly recurring revenue.
- Customer acquisition cost.
- Churn.
- Average revenue per paying customer.

These metrics are future-facing and should only be reported once the relevant billing and customer systems exist.

## Privacy and measurement principles

Spendtrim should collect only the information required to operate and improve the product. Workload descriptions may contain sensitive business information, so analytics should avoid unnecessarily storing raw prompts or confidential workload details.

## Current measurement status

The metrics in this document are a measurement plan. I would first implement basic, privacy-conscious event tracking for workload submission, successful extraction, result generation, optimization interaction, and report creation. I would then use the collected data to identify where users drop off and which features provide the most value.
