# Spendtrim — LLM Cost Optimizer

**Find where your LLM API spending can be reduced.**

Spendtrim is a free, no-login LLM cost optimization tool that helps developers and engineering teams understand their AI workload costs and identify opportunities to reduce them. Users describe their workloads in plain English, review the extracted usage details, and receive a transparent cost comparison with optimization recommendations.

## Live Demo

- **Live Application:** https://credex-eaaz.onrender.com
- **GitHub Repository:** https://github.com/suryanshsingh-1275/credex
- **Demo Video:** [Watch the Spendtrim demo](https://drive.google.com/file/d/1mbGgmuvFP0ph3keWl6pmw7z96aJglkG2/view?usp=drive_link)

---

## Screenshots

### 1. Landing Page

![Spendtrim Landing Page](./screenshots/landing-page.png)

### 2. Workload Input and AI Extraction

![Spendtrim Workload Input](./screenshots/workload-input.png)

### 3. Cost Optimization Results

![Spendtrim Optimization Results](./screenshots/results.png)

---

## Features

### 1. Plain-English Workload Intake

Describe your LLM usage in natural language instead of manually entering every field.

Spendtrim uses Gemini to extract structured workload information, including:

- Monthly request volume
- Average input and output tokens
- Task type
- Quality requirements
- Repeated-prefix usage
- Batch-processing eligibility

Extracted information can be reviewed and edited before calculations are performed.

### 2. Deterministic Cost Calculation

The LLM is used to understand the workload, not to calculate the final costs.

Spendtrim uses a deterministic cost engine and a structured model-pricing catalogue to calculate current and optimized spending. This makes the calculations more transparent, repeatable, and easier to test.

### 3. Cost Optimization Strategies

- **Model Downgrading:** Recommends less expensive models where the workload's quality requirements allow it.
- **Intelligent Routing:** Routes suitable tasks to more cost-effective models.
- **Prompt Caching:** Estimates savings from repeated prompt prefixes.
- **Batch Processing:** Identifies workloads that can benefit from batch pricing.

### 4. Optimization Results

The results page provides:

- Current monthly spending
- Optimized monthly spending
- Estimated annual savings
- Savings breakdown by optimization strategy
- Model alternatives for individual workloads
- Cost comparison and optimization visualizations

### 5. Shareable Reports

Each saved report receives a unique public URL. Public reports display workload and savings information without exposing personal information such as email addresses or company names.

### 6. Lead Capture and Protection

The application includes lead capture, backend persistence, email integration, and abuse protection. LLM requests are handled server-side with input validation, atomic rate limiting, and a daily spending cap.

---

## Tech Stack

| Category | Technology |
|---|---|
| Frontend | Next.js, React, TypeScript |
| Styling | Tailwind CSS |
| Validation | Zod |
| AI Workload Extraction | Google Gemini |
| Cost Calculation | Custom deterministic TypeScript engine |
| Database | Supabase |
| Email | Resend |
| Deployment | Render |
| Testing | Vitest |
| CI/CD | GitHub Actions |

---

## Getting Started

### Prerequisites

- Node.js 20.9 or newer
- npm
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/suryanshsingh-1275/credex.git
cd credex
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

```bash
cp .env.example .env.local
```

On Windows PowerShell:

```powershell
Copy-Item .env.example .env.local
```

| Variable | Purpose |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | Base URL for share and email links |
| `LLM_PROVIDER` | LLM provider (default `gemini`) |
| `LLM_API_KEY` | API key for the LLM provider |
| `LLM_ENABLED` | Enables or disables AI workload extraction |
| `LLM_MODEL` | Intake model (default `gemini-3.5-flash-lite`) |
| `SUPABASE_URL` | Supabase project URL |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-side Supabase access |
| `RESEND_API_KEY` | Resend email integration |
| `EMAIL_FROM` | Sender address for emails |
| `IP_HASH_SALT` | Salt used for IP hashing |
| `DAILY_LLM_CAP_USD` | Maximum daily LLM spending budget |
| `LLM_CALL_RESERVE_USD` | Reserve per call for models without a listed price |

**Important:** Never commit `.env.local`, API keys, database credentials, or other secrets to GitHub.

### 4. Set Up the Database

In the Supabase SQL editor, run these in order:

1. `supabase/migrations/0001_init.sql`
2. `supabase/migrations/0002_atomic_limits.sql`

### 5. Run Locally

```bash
npm run dev
```

Open http://localhost:3000.

### 6. Test and Build

```bash
npm test
npm run build
npm start
```

---

## Deployment

Spendtrim is deployed on **Render** using the configuration in `render.yaml`. Set environment variables and credentials in the Render dashboard.

**Live URL:** https://credex-eaaz.onrender.com

---

## Engineering Decisions

### 1. LLM for Intake, Deterministic Logic for Calculations

I separated natural-language understanding from cost calculation. Gemini extracts structured workload information, while a deterministic engine performs the pricing and savings calculations. This avoids relying on an LLM for financial arithmetic and makes the results easier to reproduce and test.

### 2. Editable AI-Extracted Information

AI extraction can misunderstand workload descriptions, so users can review and edit the structured information before calculating costs.

### 3. Multiple Optimization Levers

I included model downgrading, routing, caching, and batch processing because LLM costs are not determined by model choice alone.

### 4. Server-Side LLM Integration

LLM requests go through server-side API routes, so credentials never reach the frontend. Input validation, rate limiting, and daily budget controls protect against misuse and unexpected spending.

### 5. Shareable Reports Without Personal Information

Reports have unique public URLs, and private lead information is kept out of them.

---

## Project Documentation

| File | Description |
|---|---|
| [ARCHITECTURE.md](./ARCHITECTURE.md) | System architecture, data flow, and scaling considerations |
| [BUILD_LOG.md](./BUILD_LOG.md) | Development progress and engineering decisions |
| [RETRO.md](./RETRO.md) | Development retrospective |
| [TESTS.md](./TESTS.md) | Automated test coverage and instructions |
| [PRICING_SOURCES.md](./PRICING_SOURCES.md) | Model pricing references and source dates |
| [MODEL_TIERS.md](./MODEL_TIERS.md) | Model quality tiers and supporting evidence |
| [PROMPTS.md](./PROMPTS.md) | LLM prompts and output schema |
| [GTM.md](./GTM.md) | Go-to-market strategy |
| [UNIT_ECONOMICS.md](./UNIT_ECONOMICS.md) | Unit economics assumptions |
| [CUSTOMER_CONVERSATIONS.md](./CUSTOMER_CONVERSATIONS.md) | Customer conversation notes |
| [LANDING_COPY.md](./LANDING_COPY.md) | Landing page copy and FAQs |
| [METRICS.md](./METRICS.md) | Product metrics and measurement approach |

---

## Author

**Suryansh Singh**

- GitHub: [suryanshsingh-1275](https://github.com/suryanshsingh-1275)
- Live Application: [Spendtrim](https://credex-eaaz.onrender.com)