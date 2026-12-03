"use client";

import Link from "next/link";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center bg-[#FAF8F5] px-4 py-16 text-center">
      <h1 className="font-[family-name:var(--font-manrope)] text-2xl font-bold text-[#161513]">
        Something went wrong
      </h1>
      <p className="mt-2 max-w-md text-sm text-[#66625C]">
        An unexpected error occurred while loading this page. Please try again.
      </p>
      <div className="mt-6 flex gap-3">
        <button
          type="button"
          onClick={reset}
          className="rounded-sm bg-[#161513] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#997447]"
        >
          Try Again
        </button>
        <Link
          href="/"
          className="rounded-sm border border-[#D8D2C8] bg-white px-5 py-2.5 text-sm font-medium text-[#161513]"
        >
          Go Home
        </Link>
      </div>
    </div>
  );
}
