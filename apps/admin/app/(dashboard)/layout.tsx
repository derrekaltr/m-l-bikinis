import { MockBanner } from "@/components/mock-banner";
import { Sidebar } from "@/components/sidebar";
import { isMockMode } from "@/lib/data";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const mock = isMockMode();
  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        {mock ? <MockBanner /> : null}
        <main className="flex-1 px-6 py-6 lg:px-8">{children}</main>
      </div>
    </div>
  );
}
