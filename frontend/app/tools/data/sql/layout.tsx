import { toolMetadata } from "@/lib/seo";

export const metadata = toolMetadata("data-sql");

export default function Layout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
