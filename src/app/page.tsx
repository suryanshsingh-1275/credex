import { IntakeForm } from "@/components/IntakeForm";
import { WorkloadForm } from "@/components/WorkloadForm";

export default function Home() {
  return (
    <main className="mx-auto max-w-5xl px-4 py-12">
      <section className="mb-10">
        <p className="text-sm font-semibold uppercase tracking-wide text-blue-700">
          Free · No login · No credit card
        </p>
        <h1 className="mt-3 text-4xl font-bold tracking-tight md:text-5xl">
          Find out what your LLM spend really costs
        </h1>
        <p className="mt-4 max-w-2xl text-lg text-gray-700">
          Describe your workload, get a plain-English cost breakdown and realistic
          savings. Free, no login.
        </p>
        <p className="mt-3 rounded-md bg-yellow-50 p-3 text-sm text-yellow-900">
          MOCKED social proof placeholder: customer quotes will appear here after real
          interviews. No testimonials are invented.
        </p>
      </section>

      <section id="workload" className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <h2 className="mb-4 text-2xl font-semibold">Describe your LLM workload</h2>
        <IntakeForm />
        <div className="my-6 border-t border-gray-200" />
        <p className="mb-4 text-sm text-gray-700">
          Or fill in the form manually. Every value is editable before you calculate.
        </p>
        <WorkloadForm />
      </section>

      <section className="mt-12 grid gap-6 md:grid-cols-3">
        <div>
          <h2 className="text-lg font-semibold">Add the lines you run</h2>
          <p className="mt-2 text-gray-700">
            Each line is one model and task: volume, token sizes, repeated prefixes, and
            how much can wait for batch.
          </p>
        </div>
        <div>
          <h2 className="text-lg font-semibold">Get a sequential waterfall</h2>
          <p className="mt-2 text-gray-700">
            Downgrade, routing, caching, batch, and the Meterline committed-capacity
            discount are applied in order so contributions add up exactly.
          </p>
        </div>
        <div>
          <h2 className="text-lg font-semibold">Share the result</h2>
          <p className="mt-2 text-gray-700">
            Save a public report with a dynamic Open Graph image and no email or company
            details.
          </p>
        </div>
      </section>

      <footer className="mt-12 border-t border-gray-200 pt-6 text-sm text-gray-600">
        Spendtrim is a Meterline take-home project. Prices are list prices checked on
        2026-12-20; committed discounts and volume pricing are assumptions stated in the
        UI.
      </footer>
    </main>
  );
}