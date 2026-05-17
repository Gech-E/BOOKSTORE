"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowRight, BookOpen, ShieldCheck, Zap } from "lucide-react";

export default function AboutPage() {
  return (
    <div className="flex flex-col min-h-[80vh]">
      {/* Hero Section */}
      <section className="bg-slate-900 text-white py-20 px-6 text-center">
        <h1 className="text-4xl md:text-6xl font-extrabold mb-6 tracking-tight">
          About <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-emerald-400">NexusBooks</span>
        </h1>
        <p className="text-lg md:text-xl text-slate-300 max-w-3xl mx-auto leading-relaxed">
          We are on a mission to bring the world's greatest literature directly to your digital doorstep.
          Our platform is built for speed, security, and a seamless reading experience.
        </p>
      </section>

      {/* Features Section */}
      <section className="py-20 px-6 bg-slate-50">
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-12">
          <div className="flex flex-col items-center text-center">
            <div className="w-16 h-16 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mb-6">
              <BookOpen className="h-8 w-8" />
            </div>
            <h3 className="text-xl font-bold mb-3 text-slate-900">Vast Collection</h3>
            <p className="text-slate-600">
              Access thousands of carefully curated books ranging from timeless classics to modern bestsellers.
            </p>
          </div>
          <div className="flex flex-col items-center text-center">
            <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mb-6">
              <Zap className="h-8 w-8" />
            </div>
            <h3 className="text-xl font-bold mb-3 text-slate-900">Lightning Fast</h3>
            <p className="text-slate-600">
              Powered by Next.js and Redis, our platform ensures you find what you're looking for instantly.
            </p>
          </div>
          <div className="flex flex-col items-center text-center">
            <div className="w-16 h-16 bg-purple-100 text-purple-600 rounded-full flex items-center justify-center mb-6">
              <ShieldCheck className="h-8 w-8" />
            </div>
            <h3 className="text-xl font-bold mb-3 text-slate-900">Secure & Reliable</h3>
            <p className="text-slate-600">
              Enterprise-grade security ensures your account, orders, and payment information are always safe.
            </p>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-6 text-center">
        <h2 className="text-3xl font-bold mb-6 text-slate-900">Ready to start reading?</h2>
        <div className="flex justify-center gap-4">
          <Link href="/books">
            <Button size="lg" className="bg-slate-900 text-white hover:bg-slate-800 h-12 px-8">
              Browse Books <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
}
