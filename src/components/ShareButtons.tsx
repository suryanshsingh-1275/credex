"use client";

import { useState } from "react";

export function ShareButtons({
  url,
  annualSavingsMicros,
}: {
  url: string;
  annualSavingsMicros: number;
}) {
  const [copied, setCopied] = useState(false);
  const annual = Math.round(annualSavingsMicros / 1_000_000);
  const tweet = `https://twitter.com/intent/tweet?text=${encodeURIComponent(
    `I could save $${annual.toLocaleString("en-US")}/yr on LLM costs with Spendtrim`,
  )}&url=${encodeURIComponent(url)}`;

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="mt-8 flex flex-wrap gap-3">
      <a
        href={tweet}
        target="_blank"
        rel="noreferrer"
        className="rounded-md bg-gray-900 px-4 py-2 font-semibold text-white"
      >
        Share to X
      </a>
      <button type="button" onClick={copy} className="rounded-md border border-gray-400 px-4 py-2">
        {copied ? "Copied" : "Copy link"}
      </button>
    </div>
  );
}
