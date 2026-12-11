import { toolMetadata } from "@/lib/seo";

export const metadata = toolMetadata("text-diff");

export default function Layout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
