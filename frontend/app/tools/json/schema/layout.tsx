import { toolMetadata } from "@/lib/seo";

export const metadata = toolMetadata("json-schema");

export default function Layout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
