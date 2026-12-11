import { toolMetadata } from "@/lib/seo";

export const metadata = toolMetadata("encoding-html");

export default function Layout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
