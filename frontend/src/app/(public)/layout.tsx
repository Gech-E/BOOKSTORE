import Navbar from "@/components/navbar";

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <Navbar />
      <main className="flex-1">{children}</main>
      <footer className="py-8 text-center text-slate-500 text-sm border-t bg-white">
        <p>© {new Date().getFullYear()} NexusBooks. All rights reserved.</p>
      </footer>
    </div>
  );
}
