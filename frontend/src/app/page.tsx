import Link from "next/link";
import { Button } from "@/components/ui/button";
import { BookOpen, Sparkles, ShieldCheck, Zap, ArrowRight, Star, Users, Library, Bot } from "lucide-react";
import Navbar from "@/components/navbar";

export default function HomePage() {
  return (
    <div className="flex flex-col min-h-screen bg-white">
      {/* Navbar */}
      <Navbar />

      {/* ── Hero Section ──────────────────────────────────────────── */}
      <section className="relative overflow-hidden">
        {/* Background gradient orbs */}
        <div className="absolute top-0 left-1/4 w-[600px] h-[600px] bg-blue-100/60 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute bottom-0 right-1/4 w-[500px] h-[500px] bg-emerald-100/60 rounded-full blur-[120px] pointer-events-none" />

        <div className="relative container mx-auto px-4 md:px-6 py-24 md:py-36 text-center">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-blue-50 border border-blue-100 rounded-full text-sm font-medium text-blue-700 mb-8">
            <Sparkles className="h-4 w-4" />
            AI-Powered Book Recommendations
          </div>

          <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight text-slate-900 max-w-4xl mx-auto mb-6 leading-[1.1]">
            Discover your next{" "}
            <span className="bg-gradient-to-r from-blue-600 via-emerald-500 to-teal-400 bg-clip-text text-transparent">
              great adventure.
            </span>
          </h1>

          <p className="text-lg md:text-xl text-slate-500 max-w-2xl mx-auto mb-10 leading-relaxed">
            NexusBooks brings you a carefully curated collection of the world&apos;s best literature, 
            cutting-edge science, and profound non-fiction — with an AI assistant to guide your journey.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/books">
              <Button size="lg" className="h-14 px-8 text-lg bg-slate-900 hover:bg-slate-800 text-white shadow-xl shadow-slate-900/10 transition-all hover:shadow-2xl hover:shadow-slate-900/20 hover:-translate-y-0.5">
                Explore Library <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
            <Link href="/register">
              <Button size="lg" variant="outline" className="h-14 px-8 text-lg border-slate-200 text-slate-700 hover:bg-slate-50 transition-all hover:-translate-y-0.5">
                Create Account
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* ── Stats Bar ─────────────────────────────────────────────── */}
      <section className="border-y border-slate-100 bg-slate-50/50">
        <div className="container mx-auto px-4 md:px-6 py-10">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {[
              { icon: Library, label: "Books Available", value: "10,000+" },
              { icon: Users, label: "Happy Readers", value: "50,000+" },
              { icon: Star, label: "Average Rating", value: "4.8★" },
              { icon: Bot, label: "AI Assistant", value: "24/7" },
            ].map((stat) => (
              <div key={stat.label} className="text-center">
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-white border border-slate-200 shadow-sm mb-3">
                  <stat.icon className="h-5 w-5 text-slate-600" />
                </div>
                <p className="text-2xl md:text-3xl font-bold text-slate-900">{stat.value}</p>
                <p className="text-sm text-slate-500 mt-0.5">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Features Section ──────────────────────────────────────── */}
      <section className="py-24 md:py-32">
        <div className="container mx-auto px-4 md:px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-slate-900 mb-4">
              Why readers love NexusBooks
            </h2>
            <p className="text-lg text-slate-500 max-w-2xl mx-auto">
              Built for book lovers, powered by modern technology.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                icon: BookOpen,
                title: "Vast Collection",
                description: "Access thousands of carefully curated books from timeless classics to modern bestsellers across every genre.",
                gradient: "from-blue-500 to-blue-600",
                bg: "bg-blue-50",
              },
              {
                icon: Sparkles,
                title: "AI-Powered Discovery",
                description: "Our intelligent assistant learns your preferences and recommends books you'll love. Ask Nexus anything about books.",
                gradient: "from-emerald-500 to-teal-500",
                bg: "bg-emerald-50",
              },
              {
                icon: Zap,
                title: "Lightning Fast",
                description: "Powered by Next.js and optimized for speed — find, browse, and purchase books in seconds with a seamless experience.",
                gradient: "from-amber-500 to-orange-500",
                bg: "bg-amber-50",
              },
            ].map((feature) => (
              <div
                key={feature.title}
                className="group relative p-8 rounded-2xl bg-white border border-slate-200 hover:border-slate-300 hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
              >
                <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${feature.gradient} flex items-center justify-center mb-6 shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                  <feature.icon className="h-7 w-7 text-white" />
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-3">{feature.title}</h3>
                <p className="text-slate-500 leading-relaxed">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA Section ───────────────────────────────────────────── */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900" />
        <div className="absolute top-1/2 left-1/4 -translate-y-1/2 w-[400px] h-[400px] bg-blue-500/10 rounded-full blur-[100px]" />
        <div className="absolute top-1/2 right-1/4 -translate-y-1/2 w-[400px] h-[400px] bg-emerald-500/10 rounded-full blur-[100px]" />

        <div className="relative container mx-auto px-4 md:px-6 py-24 text-center">
          <h2 className="text-3xl md:text-5xl font-bold text-white mb-6 tracking-tight">
            Ready to start reading?
          </h2>
          <p className="text-lg text-slate-300 max-w-xl mx-auto mb-10 leading-relaxed">
            Join thousands of readers who&apos;ve found their next favorite book through NexusBooks.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/books">
              <Button size="lg" className="h-14 px-10 text-lg bg-white text-slate-900 hover:bg-slate-100 shadow-xl transition-all hover:-translate-y-0.5">
                Browse Books <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
            <Link href="/register">
              <Button size="lg" variant="outline" className="h-14 px-10 text-lg border-slate-600 text-white hover:bg-white/10 transition-all hover:-translate-y-0.5">
                Sign Up Free
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* ── Trust Bar ─────────────────────────────────────────────── */}
      <section className="py-10 border-t border-slate-100">
        <div className="container mx-auto px-4 md:px-6">
          <div className="flex flex-wrap items-center justify-center gap-8 text-sm text-slate-400">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-emerald-500" />
              <span>Secure Payments</span>
            </div>
            <div className="flex items-center gap-2">
              <Zap className="h-4 w-4 text-blue-500" />
              <span>Instant Delivery</span>
            </div>
            <div className="flex items-center gap-2">
              <Star className="h-4 w-4 text-amber-500" />
              <span>Trusted by 50K+ Readers</span>
            </div>
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-purple-500" />
              <span>AI-Powered Recommendations</span>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 text-center text-slate-500 text-sm border-t bg-white">
        <p>© {new Date().getFullYear()} NexusBooks. All rights reserved.</p>
      </footer>
    </div>
  );
}
