import { toolMetadata } from "@/lib/seo";

export const metadata = toolMetadata("data-json-yaml");

export default function Layout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
