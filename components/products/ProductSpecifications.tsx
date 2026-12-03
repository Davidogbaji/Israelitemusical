import type { ProductSpecs } from "@/types/database";

interface ProductSpecificationsProps {
  specs: ProductSpecs;
}

export function ProductSpecifications({ specs }: ProductSpecificationsProps) {
  const entries = Object.entries(specs).filter(
    ([key, value]) => key.trim() !== "" && String(value).trim() !== ""
  );

  if (entries.length === 0) {
    return (
      <div className="rounded-sm border border-[#E5E0D8] bg-[#FAF8F5] p-5 text-sm text-[#66625C]">
        Detailed technical specifications are available on request. Contact us
        via WhatsApp for full hardware and specification details.
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-sm border border-[#E5E0D8] bg-white">
      <dl className="divide-y divide-[#EFECE6]">
        {entries.map(([key, value], index) => (
          <div
            key={key}
            className={`grid grid-cols-1 gap-1 px-4 py-3.5 text-sm sm:grid-cols-3 sm:gap-4 sm:px-5 ${
              index % 2 === 1 ? "bg-[#FAF8F5]/60" : "bg-white"
            }`}
          >
            <dt className="font-medium text-[#66625C]">{key}</dt>
            <dd className="font-medium text-[#161513] sm:col-span-2">
              {value}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
