import Link from "next/link";
import type { LucideIcon } from "lucide-react";

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  actionLabel?: string;
  actionHref?: string;
  secondaryLabel?: string;
  secondaryHref?: string;
  onAction?: () => void;
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  actionLabel,
  actionHref,
  secondaryLabel,
  secondaryHref,
  onAction,
}: EmptyStateProps) {
  return (
    <div className="border border-[#E5E0D8] bg-white px-6 py-14 text-center rounded-md">
      <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-md border border-[#E5E0D8] bg-[#FAF8F5] text-[#66625C]">
        <Icon className="h-5 w-5" strokeWidth={1.75} />
      </div>
      <h3 className="text-lg font-semibold text-[#161513]">{title}</h3>
      <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[#66625C]">
        {description}
      </p>
      {(actionLabel || secondaryLabel) && (
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          {actionLabel && actionHref && (
            <Link
              href={actionHref}
              className="inline-flex items-center justify-center rounded-sm bg-[#161513] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#2E2B27]"
            >
              {actionLabel}
            </Link>
          )}
          {actionLabel && onAction && !actionHref && (
            <button
              type="button"
              onClick={onAction}
              className="inline-flex items-center justify-center rounded-sm bg-[#161513] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#2E2B27]"
            >
              {actionLabel}
            </button>
          )}
          {secondaryLabel && secondaryHref && (
            <Link
              href={secondaryHref}
              className="inline-flex items-center justify-center rounded-sm border border-[#D8D2C8] bg-white px-5 py-2.5 text-sm font-medium text-[#161513] transition-colors hover:bg-[#F2EFE9]"
            >
              {secondaryLabel}
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
