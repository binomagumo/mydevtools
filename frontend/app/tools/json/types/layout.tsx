import { toolMetadata } from "@/lib/seo";

export const metadata = toolMetadata("json-types");

export default function Layout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
