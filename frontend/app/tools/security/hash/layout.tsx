import { toolMetadata } from "@/lib/seo";

export const metadata = toolMetadata("security-hash");

export default function Layout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
