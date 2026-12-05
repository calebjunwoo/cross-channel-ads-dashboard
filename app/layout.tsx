import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Cross-channel ads dashboard",
  description: "Read-only Google Ads and Meta Ads performance, side by side, per signed-in user.",
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
