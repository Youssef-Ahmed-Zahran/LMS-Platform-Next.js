import Navbar from "@/app/(public)/_components/Navbar";
import { AmbientBackdrop } from "@/components/ui/ambient-backdrop";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="relative min-h-screen flex flex-col">
      <AmbientBackdrop variant="subtle" />
      <Navbar />
      <main className="flex-1">{children}</main>
    </div>
  );
}
