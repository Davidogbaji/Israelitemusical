"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ExternalLink,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  PlusCircle,
  Settings,
  ShieldCheck,
  X,
} from "lucide-react";
import { logoutOwnerAction } from "@/actions/auth";
import { BUSINESS_CONFIG } from "@/lib/config/business";
import { cn } from "@/lib/utils/cn";

interface AdminSidebarProps {
  ownerEmail: string;
  mfaEnabled: boolean;
}

const NAV_ITEMS = [
  {
    href: "/studio-manage",
    label: "Dashboard",
    icon: LayoutDashboard,
    exact: true,
  },
  {
    href: "/studio-manage/products",
    label: "Products",
    icon: Package,
    exact: true,
  },
  {
    href: "/studio-manage/products/new",
    label: "Add Product",
    icon: PlusCircle,
    exact: true,
  },
  {
    href: "/studio-manage/settings",
    label: "Settings & 2FA",
    icon: Settings,
    exact: true,
  },
];

export function AdminSidebar({ ownerEmail, mfaEnabled }: AdminSidebarProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isActive = (href: string, exact: boolean) => {
    if (exact) return pathname === href;
    return pathname.startsWith(href);
  };

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-[#161513] text-[#FAF8F5]">
      <div>
        {/* Brand Header */}
        <div className="border-b border-[#2C2925] px-5 py-5">
          <div className="flex items-center gap-3">
            <span className="flex h-8 w-8 items-center justify-center rounded-sm bg-[#997447] text-xs font-bold text-white">
              IMV
            </span>
            <div className="min-w-0">
              <p className="truncate font-[family-name:var(--font-manrope)] text-xs font-bold tracking-[0.08em] text-white">
                {BUSINESS_CONFIG.shortName.toUpperCase()}
              </p>
              <p className="text-[11px] text-[#9A958D]">Owner Portal</p>
            </div>
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="space-y-1 px-3 py-5" aria-label="Admin Navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href, item.exact);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  "flex items-center gap-3 rounded-sm px-3 py-2.5 text-sm font-medium transition-colors",
                  active
                    ? "bg-[#997447] text-white"
                    : "text-[#D4CFC7] hover:bg-[#24221F] hover:text-white"
                )}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}

          <div className="my-3 border-t border-[#2C2925]" />

          <Link
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-between rounded-sm px-3 py-2.5 text-sm font-medium text-[#B7B2AA] transition-colors hover:bg-[#24221F] hover:text-white"
          >
            <span>View Public Store</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </Link>
        </nav>
      </div>

      {/* Footer Session & Logout */}
      <div className="border-t border-[#2C2925] p-4">
        <div className="mb-3 rounded-sm border border-[#2C2925] bg-[#1E1C1A] p-3">
          <p className="truncate text-xs font-medium text-white">
            {ownerEmail}
          </p>
          <div className="mt-1.5 flex items-center gap-1.5 text-[11px]">
            <ShieldCheck
              className={cn(
                "h-3.5 w-3.5",
                mfaEnabled ? "text-emerald-400" : "text-amber-400"
              )}
            />
            <span className={mfaEnabled ? "text-emerald-300" : "text-amber-300"}>
              {mfaEnabled ? "TOTP 2FA Active" : "2FA Not Enrolled"}
            </span>
          </div>
        </div>

        <form action={logoutOwnerAction}>
          <button
            type="submit"
            className="flex w-full items-center justify-center gap-2 rounded-sm border border-[#3B3732] bg-[#24221F] px-3 py-2 text-xs font-semibold uppercase tracking-wider text-[#FAF8F5] transition-colors hover:border-red-500/60 hover:bg-red-950/40"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Log Out</span>
          </button>
        </form>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-[#2C2925] lg:block">
        <div className="sticky top-0 h-screen">{sidebarContent}</div>
      </aside>

      {/* Mobile Top Bar */}
      <div className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-[#2C2925] bg-[#161513] px-4 text-white lg:hidden">
        <span className="font-[family-name:var(--font-manrope)] text-sm font-bold tracking-wider">
          IMV OWNER PORTAL
        </span>
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Toggle admin menu"
          className="rounded-sm border border-[#3B3732] p-1.5 text-white"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div className="w-64">{sidebarContent}</div>
          <button
            type="button"
            aria-label="Close overlay"
            className="flex-1 bg-black/50"
            onClick={() => setMobileOpen(false)}
          />
        </div>
      )}
    </>
  );
}
