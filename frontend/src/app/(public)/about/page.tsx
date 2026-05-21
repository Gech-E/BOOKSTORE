"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowRight, BookOpen, ShieldCheck, Zap, Sparkles, Users, Heart, Globe } from "lucide-react";

export default function AboutPage() {
  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-white py-20 px-6">
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-blue-50 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-emerald-50 rounded-full blur-[100px] pointer-events-none" />
        <div className="relative text-center max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-blue-50 border border-blue-100 rounded-full text-sm font-medium text-blue-700 mb-6">
            <Heart className="h-4 w-4" />
            Our Story
          </div>
          <h1 className="text-4xl md:text-6xl font-extrabold mb-6 tracking-tight text-slate-900">
            About{" "}
            <span className="bg-gradient-to-r from-blue-600 via-emerald-500 to-teal-400 bg-clip-text text-transparent">
              NexusBooks
            </span>
          </h1>
          <p className="text-lg md:text-xl text-slate-500 leading-relaxed">
            We are on a mission to bring the world&apos;s greatest literature directly to your digital doorstep.
            Our platform is built for speed, security, and a seamless reading experience.
          </p>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-6 bg-slate-50 border-y border-slate-100">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-2xl md:text-3xl font-bold text-center text-slate-900 mb-12">What sets us apart</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                icon: BookOpen,
                title: "Vast Collection",
                description: "Access thousands of carefully curated books ranging from timeless classics to modern bestsellers.",
                gradient: "from-blue-500 to-blue-600",
              },
              {
                icon: Zap,
                title: "Lightning Fast",
                description: "Powered by Next.js and Redis, our platform ensures you find what you're looking for instantly.",
                gradient: "from-emerald-500 to-teal-500",
              },
              {
                icon: ShieldCheck,
                title: "Secure & Reliable",
                description: "Enterprise-grade security ensures your account, orders, and payment information are always safe.",
                gradient: "from-purple-500 to-indigo-500",
              },
            ].map((feature) => (
              <div key={feature.title} className="flex flex-col items-center text-center p-8 bg-white rounded-2xl border border-slate-200 hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
                <div className={`w-16 h-16 rounded-xl bg-gradient-to-br ${feature.gradient} flex items-center justify-center mb-6 shadow-lg`}>
                  <feature.icon className="h-8 w-8 text-white" />
                </div>
                <h3 className="text-xl font-bold mb-3 text-slate-900">{feature.title}</h3>
                <p className="text-slate-500 leading-relaxed">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Values Section */}
      <section className="py-20 px-6 bg-white">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-2xl md:text-3xl font-bold text-center text-slate-900 mb-4">Our Values</h2>
          <p className="text-center text-slate-500 mb-12 max-w-2xl mx-auto">Everything we do is guided by these core principles.</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { icon: Sparkles, title: "Innovation", description: "We use AI and modern technology to enhance your reading journey.", color: "text-blue-600 bg-blue-50" },
              { icon: Users, title: "Community", description: "Building a global community of passionate readers and authors.", color: "text-emerald-600 bg-emerald-50" },
              { icon: Globe, title: "Accessibility", description: "Making great literature accessible to everyone, everywhere.", color: "text-purple-600 bg-purple-50" },
              { icon: Heart, title: "Passion", description: "We are readers first, and we pour that love into every detail.", color: "text-rose-600 bg-rose-50" },
            ].map((value) => (
              <div key={value.title} className="p-6 rounded-xl border border-slate-200 hover:border-slate-300 transition-colors">
                <div className={`w-12 h-12 rounded-lg ${value.color} flex items-center justify-center mb-4`}>
                  <value.icon className="h-6 w-6" />
                </div>
                <h3 className="font-bold text-slate-900 mb-2">{value.title}</h3>
                <p className="text-sm text-slate-500 leading-relaxed">{value.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-6 bg-slate-50 border-t border-slate-100 text-center">
        <h2 className="text-3xl font-bold mb-4 text-slate-900">Ready to start reading?</h2>
        <p className="text-slate-500 mb-8 max-w-lg mx-auto">Join our community and discover books that will change your perspective.</p>
        <div className="flex justify-center gap-4">
          <Link href="/books">
            <Button size="lg" className="bg-slate-900 text-white hover:bg-slate-800 h-12 px-8 shadow-lg transition-all hover:-translate-y-0.5">
              Browse Books <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </Link>
          <Link href="/register">
            <Button size="lg" variant="outline" className="h-12 px-8 border-slate-200 text-slate-700 hover:bg-white transition-all hover:-translate-y-0.5">
              Create Account
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
}
