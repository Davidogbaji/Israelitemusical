import Link from "next/link";
import { ArrowLeft, Music } from "lucide-react";

export default function NotFound() {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center bg-[#FAF8F5] px-4 py-16 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-sm border border-[#E5E0D8] bg-white text-[#997447]">
        <Music className="h-5 w-5" />
      </div>
      <p className="mt-4 text-xs font-semibold uppercase tracking-[0.18em] text-[#997447]">
        404
      </p>
      <h1 className="mt-2 font-[family-name:var(--font-manrope)] text-2xl font-bold text-[#161513] sm:text-3xl">
        Page Not Found
      </h1>
      <p className="mt-2 max-w-md text-sm text-[#66625C]">
        The instrument or page you are looking for may have been moved or is no
        longer available.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-sm border border-[#D8D2C8] bg-white px-5 py-2.5 text-sm font-medium text-[#161513] hover:border-[#997447]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Home</span>
        </Link>
        <Link
          href="/shop"
          className="inline-flex items-center rounded-sm bg-[#161513] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#997447]"
        >
          Browse Catalog
        </Link>
      </div>
    </div>
  );
}
