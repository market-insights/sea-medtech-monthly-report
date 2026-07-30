import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Customer Analysis | SEA MedTech Intelligence",
  description: "Source-linked customer and competitor intelligence for medical-device packaging sales and business development.",
};

export default function CustomerAnalysisLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <>{children}</>;
}
