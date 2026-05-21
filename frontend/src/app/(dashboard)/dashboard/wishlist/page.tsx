"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Heart, ShoppingCart, Trash2, BookOpen, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import Link from "next/link";
import { useState } from "react";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/axios";
import { Loader2 } from "lucide-react";

export default function WishlistPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");

  const { data: wishlist = [], isLoading } = useQuery({
    queryKey: ["wishlist"],
    queryFn: async () => {
      const res = await api.get("/wishlist");
      return res.data;
    },
  });

  const removeMutation = useMutation({
    mutationFn: async (bookId: number) => {
      await api.delete(`/wishlist/${bookId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["wishlist"] });
    },
  });

  const filtered = wishlist.filter(
    (item: any) =>
      item.book?.title?.toLowerCase().includes(search.toLowerCase()) ||
      item.book?.author?.toLowerCase().includes(search.toLowerCase())
  );

  const removeItem = (bookId: number) => {
    removeMutation.mutate(bookId);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">My Wishlist</h2>
          <p className="text-slate-500 mt-1">{wishlist.length} book{wishlist.length !== 1 ? "s" : ""} saved for later</p>
        </div>
        <div className="relative w-full md:w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <Input
            placeholder="Search wishlist..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 bg-white border-slate-200"
          />
        </div>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
        </div>
      ) : filtered.length === 0 ? (
        <Card className="border-slate-200 bg-white">
          <CardContent className="flex flex-col items-center justify-center py-16">
            <div className="w-20 h-20 rounded-full bg-slate-100 flex items-center justify-center mb-4">
              <Heart className="h-10 w-10 text-slate-300" />
            </div>
            <h3 className="text-lg font-semibold text-slate-900 mb-1">Your wishlist is empty</h3>
            <p className="text-sm text-slate-500 mb-6">Browse our collection and save books you love</p>
            <Link href="/books">
              <Button className="bg-gradient-to-r from-blue-500 to-emerald-500 hover:from-blue-600 hover:to-emerald-600 text-white border-0">
                Explore Books
              </Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((item: any) => {
            const book = item.book;
            if (!book) return null;
            return (
              <Card key={item.id} className="border-slate-200 bg-white overflow-hidden group hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300">
                <div className="aspect-[3/2] bg-gradient-to-br from-slate-100 to-slate-200 relative flex items-center justify-center">
                  <BookOpen className="h-12 w-12 text-slate-300" />
                  {book.stock <= 0 && (
                    <div className="absolute top-3 right-3 bg-red-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                      Out of Stock
                    </div>
                  )}
                  <button
                    onClick={() => removeItem(book.id)}
                    disabled={removeMutation.isPending}
                    className="absolute top-3 left-3 w-8 h-8 rounded-full bg-white/80 backdrop-blur-sm flex items-center justify-center text-slate-400 hover:text-red-500 hover:bg-red-50 transition-all opacity-0 group-hover:opacity-100"
                  >
                    {removeMutation.isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Trash2 className="h-3.5 w-3.5" />}
                  </button>
                </div>
                <CardContent className="p-4">
                  <Link href={`/books/${book.id}`}>
                    <h3 className="font-semibold text-slate-900 line-clamp-1 hover:text-blue-600 transition-colors">{book.title}</h3>
                  </Link>
                  <p className="text-sm text-slate-500 mt-0.5">{book.author}</p>
                  <div className="flex items-center justify-between mt-3">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-lg text-slate-900">${book.price?.toFixed(2) || "0.00"}</span>
                      <span className="text-amber-500 text-sm font-medium">★ {book.rating?.toFixed(1) || "0.0"}</span>
                    </div>
                    <Button
                      size="sm"
                      disabled={book.stock <= 0}
                      className="bg-slate-900 hover:bg-slate-800 text-white text-xs h-8 px-3"
                    >
                      <ShoppingCart className="h-3 w-3 mr-1" /> Add
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
