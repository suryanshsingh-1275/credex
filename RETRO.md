# RETRO.md

## Q1: What went well?

The best part of this project was separating AI-based workload extraction from the actual cost calculation. Gemini understands the user's description and converts it into structured information, but the final calculations are handled by my own TypeScript cost engine.

I think this was an important decision because cost calculations should be predictable. The sequential optimization approach also helped me avoid counting the same savings twice.

I also managed to build the complete user journey instead of stopping at a calculator. Users can describe their workload, review the extracted information, calculate savings, compare models, and generate a public report.

Deploying the application on Render and adding screenshots and a demonstration video made the project easier to present.

## Q2: What did not go well?

One thing I could have handled better was verification. I spent more time implementing features and less time checking every feature against real provider pricing and production conditions.

Some integrations also depend on external credentials. Having the code for Supabase and Resend does not automatically mean that every production integration is active.

I also left documentation until relatively late in the project. This made it harder to keep the architecture, implementation details, and development log synchronized.

Customer discovery was another area that needed more attention. I focused heavily on building the product and did not complete enough real conversations to validate how developers currently manage their LLM spending.

## Q3: What would I do differently next time?

I would start by defining the smallest complete version of the product and validating it earlier.

I would also run type checking, linting, tests, and production builds after every major feature rather than leaving verification until the end.

For a project involving pricing, I would maintain a separate verification checklist for every provider. This would include model availability, input and output prices, caching rates, batch discounts, and the date each source was checked.

I would also start speaking to potential users earlier. Even a few conversations with engineers who manage AI API spending could help identify whether the optimization recommendations are useful in real situations.

## Q4: AI tool disclosure

I used ChatGPT and AI coding tools, including Kilo Code and Antigravity, during development.

These tools helped with code generation, debugging, documentation, architecture planning, and implementation. I used them as development assistants, while making the product decisions and reviewing the overall implementation.

## Q5: Self-rating

**7/10**

I am giving myself 7 out of 10 because I was able to take the idea from an initial concept to a deployed application with a working user journey.

The project includes natural-language workload extraction, a deterministic cost engine, multiple optimization strategies, editable inputs, public reports, and a production deployment.

However, I still have areas to improve. I need stronger production testing, more complete pricing verification, Lighthouse measurements, and real customer feedback.

I think the project demonstrates good full-stack development and product thinking, but it also showed me that implementing features is only one part of building a reliable product.
