import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Panel Redaksi",
  description: "Panel redaksi Manggazine: terbitkan dan sunting berita.",
  robots: { index: false, follow: false },
};

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}