import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function HomePage() {
  return (
    <div className="flex flex-col min-h-screen bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 text-white">
      {/* Header */}
      <header className="px-6 py-4 flex items-center justify-between border-b border-slate-700/50 backdrop-blur-md sticky top-0 z-50">
        <div className="text-2xl font-bold tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-emerald-400">
          NexusBooks
        </div>
        <nav className="flex gap-4">
          <Link href="/books">
            <Button variant="ghost" className="text-slate-200 hover:text-white hover:bg-slate-800 transition-all">Browse Books</Button>
          </Link>
          <Link href="/login">
            <Button variant="outline" className="border-slate-600 text-slate-800 hover:text-slate-900 hover:bg-slate-100 transition-all">Log In</Button>
          </Link>
          <Link href="/register">
            <Button className="bg-gradient-to-r from-blue-500 to-emerald-500 hover:from-blue-600 hover:to-emerald-600 text-white border-0 transition-all shadow-[0_0_15px_rgba(59,130,246,0.5)]">Sign Up</Button>
          </Link>
        </nav>
      </header>

      {/* Hero Section */}
      <main className="flex-1 flex flex-col items-center justify-center text-center px-4 py-20 relative overflow-hidden">
        {/* Abstract background blobs */}
        <div className="absolute top-1/2 left-1/4 -translate-y-1/2 w-96 h-96 bg-blue-500/20 rounded-full blur-[100px] pointer-events-none" />
        <div className="absolute top-1/2 right-1/4 -translate-y-1/2 w-96 h-96 bg-emerald-500/20 rounded-full blur-[100px] pointer-events-none" />
        
        <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight max-w-4xl mb-6 leading-tight">
          Discover your next <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-emerald-400 to-teal-300">great adventure.</span>
        </h1>
        <p className="text-lg md:text-xl text-slate-300 max-w-2xl mb-10 leading-relaxed">
          NexusBooks brings you a carefully curated collection of the world's best literature, cutting-edge science, and profound non-fiction.
        </p>
        
        <div className="flex flex-col sm:flex-row gap-4">
          <Link href="/books">
            <Button size="lg" className="h-14 px-8 text-lg bg-gradient-to-r from-blue-500 to-emerald-500 hover:from-blue-600 hover:to-emerald-600 text-white border-0 transition-all shadow-[0_0_20px_rgba(59,130,246,0.6)]">
              Explore Library
            </Button>
          </Link>
          <Link href="/about">
            <Button size="lg" variant="outline" className="h-14 px-8 text-lg border-slate-600 text-slate-800 hover:bg-slate-100 hover:text-slate-900 transition-all">
              Learn More
            </Button>
          </Link>
        </div>
      </main>

      {/* Footer */}
      <footer className="py-8 text-center text-slate-400 border-t border-slate-800">
        <p>© {new Date().getFullYear()} NexusBooks. All rights reserved.</p>
      </footer>
    </div>
  );
}
