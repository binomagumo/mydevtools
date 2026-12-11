import { toolMetadata } from "@/lib/seo";

export const metadata = toolMetadata("json-minifier");

export default function Layout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
