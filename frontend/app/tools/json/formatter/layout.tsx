import { toolMetadata } from "@/lib/seo";

export const metadata = toolMetadata("json-formatter");

export default function Layout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
