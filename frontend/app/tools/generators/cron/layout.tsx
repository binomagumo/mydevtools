import { toolMetadata } from "@/lib/seo";

export const metadata = toolMetadata("generators-cron");

export default function Layout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
