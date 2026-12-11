import { toolMetadata } from "@/lib/seo";

export const metadata = toolMetadata("generators-uuid");

export default function Layout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
