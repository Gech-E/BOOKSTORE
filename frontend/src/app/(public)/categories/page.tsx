"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import api from "@/lib/axios";
import { BookOpen, Loader2, FolderOpen } from "lucide-react";

// Category icon/gradient mapping for visual appeal
const CATEGORY_STYLES: Record<string, { gradient: string }> = {
  fiction: { gradient: "from-blue-500 to-indigo-500" },
  science: { gradient: "from-emerald-500 to-teal-500" },
  history: { gradient: "from-amber-500 to-orange-500" },
  biography: { gradient: "from-purple-500 to-violet-500" },
  technology: { gradient: "from-cyan-500 to-blue-500" },
  philosophy: { gradient: "from-rose-500 to-pink-500" },
  romance: { gradient: "from-red-400 to-rose-500" },
  travel: { gradient: "from-sky-500 to-cyan-500" },
  classics: { gradient: "from-yellow-600 to-amber-600" },
};

const DEFAULT_GRADIENT = "from-slate-500 to-slate-600";

export default function CategoriesPage() {
  const { data: categories = [], isLoading } = useQuery({
    queryKey: ["categories"],
    queryFn: async () => {
      const res = await api.get("/categories");
      return res.data;
    },
  });

  return (
    <div className="container py-10 px-4 md:px-6 mx-auto">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 mb-3">Browse by Category</h1>
        <p className="text-lg text-slate-500 max-w-2xl mx-auto">
          Explore our carefully curated collection organized across genres and topics
        </p>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
        </div>
      ) : categories.length === 0 ? (
        <div className="text-center py-20 text-slate-400">
          <FolderOpen className="h-12 w-12 mx-auto mb-3" />
          <p className="text-lg font-medium">No categories yet</p>
          <p className="text-sm">Check back soon!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {categories.map((cat: any) => {
            const style = CATEGORY_STYLES[cat.slug] || { gradient: DEFAULT_GRADIENT };
            return (
              <Link key={cat.id} href={`/books?category=${cat.slug}`}>
                <div className="group relative rounded-2xl border border-slate-200 bg-white p-6 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 overflow-hidden">
                  {/* Gradient accent bar */}
                  <div className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${style.gradient} opacity-0 group-hover:opacity-100 transition-opacity`} />

                  <div className="flex items-start gap-4">
                    <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${style.gradient} flex items-center justify-center flex-shrink-0 shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                      <BookOpen className="h-6 w-6 text-white" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-bold text-slate-900 text-lg group-hover:text-blue-600 transition-colors">
                        {cat.name}
                      </h3>
                      <div className="mt-2 flex items-center gap-1.5 text-xs font-medium text-slate-400">
                        <BookOpen className="h-3.5 w-3.5" />
                        Browse books
                      </div>
                    </div>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
