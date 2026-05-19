"use client";

import Link from "next/link";
import { BookOpen, Microscope, Landmark, UserCircle, Cpu, Brain, Palette, Heart, Globe, Scroll } from "lucide-react";

const CATEGORIES = [
  { id: 1, name: "Fiction", slug: "fiction", icon: BookOpen, bookCount: 1, gradient: "from-blue-500 to-indigo-500", description: "Novels, short stories, and literary fiction" },
  { id: 2, name: "Science", slug: "science", icon: Microscope, bookCount: 1, gradient: "from-emerald-500 to-teal-500", description: "Physics, biology, chemistry, and more" },
  { id: 3, name: "History", slug: "history", icon: Landmark, bookCount: 0, gradient: "from-amber-500 to-orange-500", description: "World history, civilizations, and events" },
  { id: 4, name: "Biography", slug: "biography", icon: UserCircle, bookCount: 0, gradient: "from-purple-500 to-violet-500", description: "Life stories of remarkable people" },
  { id: 5, name: "Technology", slug: "technology", icon: Cpu, bookCount: 0, gradient: "from-cyan-500 to-blue-500", description: "Computing, AI, and digital innovation" },
  { id: 6, name: "Philosophy", slug: "philosophy", icon: Brain, bookCount: 0, gradient: "from-rose-500 to-pink-500", description: "Ideas that shaped human thought" },
  { id: 7, name: "Art & Design", slug: "art-design", icon: Palette, bookCount: 0, gradient: "from-fuchsia-500 to-purple-500", description: "Visual arts, photography, and aesthetics" },
  { id: 8, name: "Romance", slug: "romance", icon: Heart, bookCount: 0, gradient: "from-red-400 to-rose-500", description: "Love stories and romantic fiction" },
  { id: 9, name: "Travel", slug: "travel", icon: Globe, bookCount: 0, gradient: "from-sky-500 to-cyan-500", description: "Adventures and destinations worldwide" },
  { id: 10, name: "Classics", slug: "classics", icon: Scroll, bookCount: 0, gradient: "from-yellow-600 to-amber-600", description: "Timeless literary masterpieces" },
];

export default function CategoriesPage() {
  return (
    <div className="container py-10 px-4 md:px-6 mx-auto">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 mb-3">Browse by Category</h1>
        <p className="text-lg text-slate-500 max-w-2xl mx-auto">
          Explore our carefully curated collection organized across genres and topics
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
        {CATEGORIES.map((cat) => {
          const Icon = cat.icon;
          return (
            <Link key={cat.id} href={`/books?category=${cat.slug}`}>
              <div className="group relative rounded-2xl border border-slate-200 bg-white p-6 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 overflow-hidden">
                {/* Gradient accent bar */}
                <div className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${cat.gradient} opacity-0 group-hover:opacity-100 transition-opacity`} />

                <div className="flex items-start gap-4">
                  <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${cat.gradient} flex items-center justify-center flex-shrink-0 shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                    <Icon className="h-6 w-6 text-white" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-slate-900 text-lg group-hover:text-blue-600 transition-colors">
                      {cat.name}
                    </h3>
                    <p className="text-sm text-slate-500 mt-1 line-clamp-2">{cat.description}</p>
                    <div className="mt-3 flex items-center gap-1.5 text-xs font-medium text-slate-400">
                      <BookOpen className="h-3.5 w-3.5" />
                      {cat.bookCount} book{cat.bookCount !== 1 ? "s" : ""}
                    </div>
                  </div>
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
