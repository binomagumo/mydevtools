import { toolMetadata } from "@/lib/seo";

export const metadata = toolMetadata("security-jwt");

export default function Layout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
