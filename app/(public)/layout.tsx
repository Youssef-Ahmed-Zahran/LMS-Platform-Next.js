import { AmbientBackdrop } from "@/components/ui/ambient-backdrop";
import Navbar from "./_components/Navbar";
import { PublicFooter } from "./_components/PublicFooter";

export default function LayoutPublic({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="relative min-h-screen flex flex-col overflow-x-clip">
      <AmbientBackdrop />
      <Navbar />
      <main className="flex-1 container mx-auto px-4 md:px-6 lg:px-8 pb-12">
        {children}
      </main>
      <PublicFooter />
    </div>
  );
}
