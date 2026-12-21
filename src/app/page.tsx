import { IntakeForm } from "@/components/IntakeForm";
import { WorkloadForm } from "@/components/WorkloadForm";

export default function Home() {
  return (
    <main className="mx-auto max-w-5xl px-4 py-12">
      <section className="mb-10">
        <p className="text-sm font-semibold uppercase tracking-wide text-blue-800">
          Free · No login · No credit card
        </p>
        <h1 className="mt-3 text-4xl font-bold tracking-tight md:text-5xl">
          See what your LLM bill should cost
        </h1>
        <p className="mt-4 max-w-2xl text-lg text-gray-800">
          Describe your stack. Get a defensible breakdown and a shareable savings report.
        </p>
        <a
          href="#workload"
          className="mt-6 inline-block rounded-md bg-blue-800 px-5 py-3 font-semibold text-white"
        >
          Calculate my savings
        </a>
        <aside className="mt-6 rounded-md border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950">
          <p className="font-semibold">MOCKED social proof</p>
          <p className="mt-1">
            “We thought we were already on the cheap model.” — placeholder quote. Real
            quotes will replace this after interviews. No testimonials are invented.
          </p>
        </aside>
      </section>

      <section id="workload" className="rounded-xl border border-gray-300 bg-white p-6 shadow-sm">
        <h2 className="mb-4 text-2xl font-semibold">Describe your LLM workload</h2>
        <IntakeForm />
        <div className="my-6 border-t border-gray-200" />
        <p className="mb-4 text-sm text-gray-800">
          Review and edit every field before you calculate. AI intake never runs the cost
          engine for you.
        </p>
        <WorkloadForm />
      </section>

      <section className="mt-12" aria-labelledby="faq-heading">
        <h2 id="faq-heading" className="text-2xl font-semibold">FAQ</h2>
        <dl className="mt-4 space-y-4">
          <div>
            <dt className="font-semibold">Is my data stored?</dt>
            <dd className="mt-1 text-gray-800">
              The form lives in your browser until you save a report. A public report stores
              models, volumes, and savings only. Email and company go to a separate leads
              table and never appear on the share URL.
            </dd>
          </div>
          <div>
            <dt className="font-semibold">How accurate is this?</dt>
            <dd className="mt-1 text-gray-800">
              Current cost uses published per-token list prices checked 2026-12-20. Savings
              are a sequential waterfall. The 20% Meterline committed-capacity discount is an
              assumption, labeled as such. We do not invent prices or stack undocumented
              cache+batch rates.
            </dd>
          </div>
          <div>
            <dt className="font-semibold">Do I need an account?</dt>
            <dd className="mt-1 text-gray-800">No. Email is asked only after you see results.</dd>
          </div>
          <div>
            <dt className="font-semibold">What if AI intake fails?</dt>
            <dd className="mt-1 text-gray-800">
              Fill in the form manually. The calculator is deterministic and works with
              LLM_ENABLED=false.
            </dd>
          </div>
          <div>
            <dt className="font-semibold">Who is this for?</dt>
            <dd className="mt-1 text-gray-800">
              Engineers and founders who own an LLM API bill and have not revisited model
              choice, caching, or batch since launch.
            </dd>
          </div>
        </dl>
      </section>

      <footer className="mt-12 border-t border-gray-300 pt-6 text-sm text-gray-700">
        Spendtrim is a Meterline take-home. Prices are list prices checked on 2026-12-20.
        Committed discounts are assumptions stated in the UI.
      </footer>
    </main>
  );
}
