import { toolMetadata } from "@/lib/seo";

export const metadata = toolMetadata("encoding-url");

export default function Layout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
