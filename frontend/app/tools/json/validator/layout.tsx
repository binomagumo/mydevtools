import { toolMetadata } from "@/lib/seo";

export const metadata = toolMetadata("json-validator");

export default function Layout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
