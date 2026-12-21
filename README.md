# Spendtrim — LLM Cost Optimizer

**Find where your LLM API spending can be reduced.**

Spendtrim is a free, no-login LLM cost optimization tool that helps developers and engineering teams understand their AI workload costs and identify opportunities to reduce them. Users describe their workloads in plain English, review the extracted usage details, and receive a transparent cost comparison with optimization recommendations.

## Live Demo

- **Live Application:** https://credex-eaaz.onrender.com
- **GitHub Repository:** https://github.com/suryansh-singh-1275/credex
- **Demo Video:** [Watch the Spendtrim demo](https://drive.google.com/file/d/1mbGgmuvFP0ph3keWl6pmw7z96aJglkG2/view?usp=drive_link)

---

## Screenshots

The screenshots below show the main user journey through Spendtrim.

Add your screenshots to the `screenshots/` directory in the repository using these filenames:

### 1. Landing Page

![Spendtrim Landing Page](./screenshots/landing-page.png)

### 2. Workload Input and AI Extraction

![Spendtrim Workload Input](./screenshots/workload-input.png)

### 3. Cost Optimization Results

![Spendtrim Optimization Results](./screenshots/results.png)

> **Adding screenshots:** Open the deployed application, capture the landing page, workload input/extraction screen, and results screen. Create a folder named `screenshots` in the repository root, save the images using the filenames above, and commit the folder. GitHub will display the images automatically.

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

Spendtrim evaluates multiple opportunities to reduce LLM API costs:

- **Model Downgrading:** Recommends less expensive models where the workload's quality requirements allow it.
- **Intelligent Routing:** Routes suitable tasks to more cost-effective models.
- **Prompt Caching:** Estimates savings from repeated prompt prefixes.
- **Batch Processing:** Identifies workloads that can benefit from batch pricing.
- **Committed Capacity:** Estimates savings using the documented committed-capacity assumption.

### 4. Optimization Results

The results page provides:

- Current monthly spending
- Optimized monthly spending
- Estimated annual savings
- Savings breakdown by optimization strategy
- Model alternatives for individual workloads
- Cost comparison and optimization visualizations

### 5. Shareable Reports

Each generated report receives a unique public URL. Public reports display workload and savings information without exposing personal information such as email addresses or company names.

### 6. Lead Capture and Protection

The application includes lead capture, backend persistence, email integration, and abuse-protection mechanisms. LLM requests are handled server-side with input validation, rate limiting, and daily spending controls.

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
| Testing | Project test suite |
| CI/CD | GitHub Actions |

---

## Project Structure

```text
credex/
│
├── .github/
│   └── workflows/
│       └── ci.yml
│
├── screenshots/
│   ├── landing-page.png
│   ├── workload-input.png
│   └── results.png
│
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── health/
│   │   │   ├── intake/
│   │   │   ├── leads/
│   │   │   └── reports/
│   │   ├── r/
│   │   │   └── [id]/
│   │   └── page.tsx
│   │
│   ├── components/
│   ├── lib/
│   └── ...
│
├── supabase/
│   └── migrations/
│
├── ARCHITECTURE.md
├── BUILD_LOG.md
├── CUSTOMER_CONVERSATIONS.md
├── GTM.md
├── LANDING_COPY.md
├── METRICS.md
├── MODEL_TIERS.md
├── PRICING_SOURCES.md
├── PROMPTS.md
├── RETRO.md
├── TESTS.md
├── UNIT_ECONOMICS.md
│
├── .env.example
├── package.json
└── README.md
```

---

## Getting Started

### Prerequisites

Make sure you have the following installed:

- Node.js (use the version specified in the project configuration)
- npm
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/suryansh-singh-1275/credex.git
cd credex
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create a local environment file:

```bash
cp .env.example .env.local
```

On Windows PowerShell, you can use:

```powershell
Copy-Item .env.example .env.local
```

Configure the required variables using your own credentials:

| Variable | Purpose |
|---|---|
| `GEMINI_API_KEY` | Google Gemini API authentication |
| `LLM_ENABLED` | Enables or disables LLM-based workload extraction |
| `LLM_MODEL` | Configures the Gemini model used for intake |
| `SUPABASE_URL` | Supabase project URL |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-side Supabase access |
| `RESEND_API_KEY` | Resend email integration |
| `IP_HASH_SALT` | Salt used for IP hashing |
| `DAILY_LLM_CAP_USD` | Maximum daily LLM spending budget |
| `LLM_CALL_RESERVE_USD` | Budget reserved for an individual LLM call |
| `NODE_VERSION` | Node.js runtime version |

Refer to `.env.example` for the exact configuration and defaults used by the project.

**Important:** Never commit `.env.local`, API keys, database credentials, or other secrets to GitHub. Keep server-side credentials out of the browser bundle.

### 4. Run Locally

```bash
npm run dev
```

Open:

```text
http://localhost:3000
```

### 5. Create a Production Build

```bash
npm run build
```

Run the production server using the production start script configured in `package.json`:

```bash
npm start
```

---

## Deployment

Spendtrim is deployed on **Render**.

**Live URL:** https://credex-eaaz.onrender.com

The application is deployed as a production web application. Environment variables and service credentials should be configured through the Render dashboard rather than committed to the repository.

Deployment configuration is maintained in `render.yaml`.

---

## Engineering Decisions

### 1. LLM for Intake, Deterministic Logic for Calculations

I separated natural-language understanding from cost calculation. Gemini extracts structured workload information, while a deterministic engine performs the actual pricing and savings calculations. This avoids relying on an LLM for financial arithmetic and makes the results easier to reproduce and test.

### 2. Editable AI-Extracted Information

AI extraction can make assumptions or misunderstand workload descriptions. Instead of automatically treating every extracted value as correct, Spendtrim allows users to review and edit the structured information before calculating costs.

### 3. Multiple Optimization Levers

I included model downgrading, routing, caching, batch processing, and committed capacity because LLM costs are not determined by model choice alone. Different workloads have different optimization opportunities, so the engine evaluates multiple strategies.

### 4. Server-Side LLM Integration

LLM requests are handled through server-side API routes instead of exposing API credentials in the frontend. Input validation, rate limiting, and daily budget controls help protect the API key from misuse and unexpected spending.

### 5. Shareable Reports Without Exposing Personal Information

Reports have unique public URLs so users can share their optimization results. Personal information is excluded from the public report, allowing the cost breakdown and estimated savings to be shared without exposing private lead information.

---

## Project Documentation

The repository includes the following supporting documentation:

| File | Description |
|---|---|
| [ARCHITECTURE.md](./ARCHITECTURE.md) | System architecture, data flow, technology choices, and scaling considerations |
| [BUILD_LOG.md](./BUILD_LOG.md) | Daily development progress and engineering decisions |
| [RETRO.md](./RETRO.md) | Development retrospective and lessons learned |
| [TESTS.md](./TESTS.md) | Automated test coverage and instructions |
| [PRICING_SOURCES.md](./PRICING_SOURCES.md) | Model pricing references and source dates |
| [MODEL_TIERS.md](./MODEL_TIERS.md) | Model quality tiers and supporting evidence |
| [PROMPTS.md](./PROMPTS.md) | LLM prompts, output schema, and prompt-development notes |
| [GTM.md](./GTM.md) | Go-to-market strategy |
| [UNIT_ECONOMICS.md](./UNIT_ECONOMICS.md) | Business and unit economics assumptions |
| [CUSTOMER_CONVERSATIONS.md](./CUSTOMER_CONVERSATIONS.md) | Customer conversation notes |
| [LANDING_COPY.md](./LANDING_COPY.md) | Landing page copy and FAQs |
| [METRICS.md](./METRICS.md) | Product metrics and measurement approach |

---

## Demo

Watch the complete demonstration of Spendtrim:

[**Watch Spendtrim Demo Video**](https://drive.google.com/file/d/1mbGgmuvFP0ph3keWl6pmw7z96aJglkG2/view?usp=drive_link)

---

## Author

**Suryansh Singh**

- GitHub: [suryansh-singh-1275](https://github.com/suryansh-singh-1275)
- Project Repository: [credex](https://github.com/suryansh-singh-1275/credex)
- Live Application: [Spendtrim](https://credex-eaaz.onrender.com)

---

*Built as part of the Credex Web Development Intern — Round 1 assignment.*
