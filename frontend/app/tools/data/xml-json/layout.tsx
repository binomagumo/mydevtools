import { toolMetadata } from "@/lib/seo";

export const metadata = toolMetadata("data-xml-json");

export default function Layout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
