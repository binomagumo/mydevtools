import { toolMetadata } from "@/lib/seo";

export const metadata = toolMetadata("data-curl-code");

export default function Layout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
