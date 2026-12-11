import { toolMetadata } from "@/lib/seo";

export const metadata = toolMetadata("text-markdown");

export default function Layout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
