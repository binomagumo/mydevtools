import { AppHeader } from "@/components/app-header";
import { AppSidebar } from "@/components/app-sidebar";
import { Footer } from "@/components/footer";

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen min-w-0 flex-col overflow-x-hidden bg-background lg:h-dvh lg:overflow-hidden">
      <AppHeader />
      <div className="flex min-h-0 flex-1">
        <AppSidebar />
        <main className="min-h-0 min-w-0 flex-1 lg:overflow-y-auto">{children}</main>
      </div>
      <Footer />
    </div>
  );
}
