import { toolMetadata } from "@/lib/seo";

export const metadata = toolMetadata("encoding-base64");

export default function Layout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
