import Link from "next/link";

export default function ReportNotFound() {
  return (
    <main className="mx-auto max-w-xl px-4 py-16">
      <h1 className="text-3xl font-bold">Report not found</h1>
      <p className="mt-3 text-gray-700">
        That link is not in our records. Reports are public but unguessable; a mistyped id
        will not load someone else&rsquo;s numbers.
      </p>
      <Link href="/" className="mt-6 inline-block rounded-md bg-blue-700 px-4 py-2 font-semibold text-white">
        Run your own in 60 seconds
      </Link>
    </main>
  );
}
