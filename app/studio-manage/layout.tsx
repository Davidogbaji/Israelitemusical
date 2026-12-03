import type { Metadata } from "next";

export const metadata: Metadata = {
  title: {
    default: "Owner Portal",
    template: "%s | Owner Portal — ISREALITES MUSICAL VENTURES",
  },
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: {
      index: false,
      follow: false,
    },
  },
};

export default function StudioManageRootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return <>{children}</>;
}
