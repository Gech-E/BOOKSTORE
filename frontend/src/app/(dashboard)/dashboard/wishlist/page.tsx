"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Heart, ShoppingCart, Trash2, BookOpen, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import Link from "next/link";
import { useState } from "react";

const MOCK_WISHLIST = [
  { id: 1, title: "The Great Gatsby", author: "F. Scott Fitzgerald", price: 10.99, rating: 4.5, cover: null, inStock: true },
  { id: 2, title: "A Brief History of Time", author: "Stephen Hawking", price: 15.99, rating: 4.8, cover: null, inStock: true },
  { id: 3, title: "To Kill a Mockingbird", author: "Harper Lee", price: 12.99, rating: 4.7, cover: null, inStock: false },
  { id: 4, title: "1984", author: "George Orwell", price: 11.99, rating: 4.6, cover: null, inStock: true },
  { id: 5, title: "Sapiens", author: "Yuval Noah Harari", price: 18.99, rating: 4.4, cover: null, inStock: true },
  { id: 6, title: "Dune", author: "Frank Herbert", price: 14.99, rating: 4.9, cover: null, inStock: true },
];

export default function WishlistPage() {
  const [items, setItems] = useState(MOCK_WISHLIST);
  const [search, setSearch] = useState("");

  const filtered = items.filter(
    (b) =>
      b.title.toLowerCase().includes(search.toLowerCase()) ||
      b.author.toLowerCase().includes(search.toLowerCase())
  );

  const removeItem = (id: number) => setItems((prev) => prev.filter((b) => b.id !== id));

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">My Wishlist</h2>
          <p className="text-slate-500 mt-1">{items.length} book{items.length !== 1 ? "s" : ""} saved for later</p>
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

      {filtered.length === 0 ? (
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
          {filtered.map((book) => (
            <Card key={book.id} className="border-slate-200 bg-white overflow-hidden group hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300">
              <div className="aspect-[3/2] bg-gradient-to-br from-slate-100 to-slate-200 relative flex items-center justify-center">
                <BookOpen className="h-12 w-12 text-slate-300" />
                {!book.inStock && (
                  <div className="absolute top-3 right-3 bg-red-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                    Out of Stock
                  </div>
                )}
                <button
                  onClick={() => removeItem(book.id)}
                  className="absolute top-3 left-3 w-8 h-8 rounded-full bg-white/80 backdrop-blur-sm flex items-center justify-center text-slate-400 hover:text-red-500 hover:bg-red-50 transition-all opacity-0 group-hover:opacity-100"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
              <CardContent className="p-4">
                <Link href={`/books/${book.id}`}>
                  <h3 className="font-semibold text-slate-900 line-clamp-1 hover:text-blue-600 transition-colors">{book.title}</h3>
                </Link>
                <p className="text-sm text-slate-500 mt-0.5">{book.author}</p>
                <div className="flex items-center justify-between mt-3">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-lg text-slate-900">${book.price.toFixed(2)}</span>
                    <span className="text-amber-500 text-sm font-medium">★ {book.rating}</span>
                  </div>
                  <Button
                    size="sm"
                    disabled={!book.inStock}
                    className="bg-slate-900 hover:bg-slate-800 text-white text-xs h-8 px-3"
                  >
                    <ShoppingCart className="h-3 w-3 mr-1" /> Add
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
