import { toolMetadata } from "@/lib/seo";

export const metadata = toolMetadata("json-compare");

export default function Layout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
