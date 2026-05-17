"use client";

import { useQuery } from "@tanstack/react-query";
import { useParams, useRouter } from "next/navigation";
import api from "@/lib/axios";
import { Button } from "@/components/ui/button";
import { Loader2, ArrowLeft, ShoppingCart, Heart, BookOpen, Star } from "lucide-react";
import Link from "next/link";
import { useAuthStore } from "@/store/auth-store";

export default function BookDetailsPage() {
  const { id } = useParams();
  const router = useRouter();
  const { user } = useAuthStore();

  const { data: book, isLoading, error } = useQuery({
    queryKey: ["book", id],
    queryFn: async () => {
      const res = await api.get(`/books/${id}`);
      return res.data;
    }
  });

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <Loader2 className="h-10 w-10 animate-spin text-blue-500" />
      </div>
    );
  }

  if (error || !book) {
    return (
      <div className="container py-20 text-center">
        <h2 className="text-2xl font-bold text-slate-800 mb-4">Book not found</h2>
        <Button onClick={() => router.back()} variant="outline">
          <ArrowLeft className="mr-2 h-4 w-4" /> Go Back
        </Button>
      </div>
    );
  }

  return (
    <div className="container py-8 px-4 md:px-6 mx-auto">
      <Link href="/books" className="inline-flex items-center text-sm font-medium text-slate-500 hover:text-slate-900 mb-6 transition-colors">
        <ArrowLeft className="mr-2 h-4 w-4" /> Back to books
      </Link>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-12 lg:gap-16">
        {/* Image Column */}
        <div className="w-full flex justify-center md:justify-end">
          <div className="w-full max-w-md aspect-[2/3] bg-slate-100 rounded-xl overflow-hidden shadow-2xl relative">
            {book.cover_image ? (
              <img 
                src={book.cover_image} 
                alt={book.title} 
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-slate-200 to-slate-300">
                <BookOpen className="h-24 w-24 text-slate-400" />
              </div>
            )}
          </div>
        </div>

        {/* Details Column */}
        <div className="flex flex-col">
          <div className="mb-2">
            <span className="inline-block px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-semibold tracking-wide uppercase">
              {book.category?.name || "Uncategorized"}
            </span>
          </div>
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-slate-900 mb-2">
            {book.title}
          </h1>
          <p className="text-xl text-slate-500 mb-6 font-medium">By {book.author}</p>
          
          <div className="flex items-center gap-4 mb-8">
            <div className="flex items-center text-amber-500">
              <Star className="h-5 w-5 fill-current" />
              <span className="ml-1 font-bold">{book.rating ? book.rating.toFixed(1) : "New"}</span>
            </div>
            <div className="w-1 h-1 rounded-full bg-slate-300"></div>
            <span className="text-emerald-600 font-bold text-3xl">${book.price.toFixed(2)}</span>
            <div className="w-1 h-1 rounded-full bg-slate-300"></div>
            <span className={`font-medium ${book.stock > 0 ? "text-emerald-600" : "text-red-500"}`}>
              {book.stock > 0 ? "In Stock" : "Out of Stock"}
            </span>
          </div>

          <div className="prose prose-slate max-w-none mb-8">
            <h3 className="text-lg font-semibold mb-2 text-slate-900">Description</h3>
            <p className="text-slate-600 leading-relaxed">
              {book.description || "No description available for this book."}
            </p>
          </div>

          <div className="mt-auto flex flex-col sm:flex-row gap-4 pt-6 border-t border-slate-200">
            <Button 
              size="lg" 
              className="flex-1 h-14 text-lg bg-slate-900 hover:bg-slate-800 text-white"
              disabled={book.stock === 0}
            >
              <ShoppingCart className="mr-2 h-5 w-5" />
              {book.stock > 0 ? "Add to Cart" : "Out of Stock"}
            </Button>
            <Button 
              size="lg" 
              variant="outline" 
              className="h-14 w-full sm:w-auto px-8"
            >
              <Heart className="h-5 w-5" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
