"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuthStore } from "@/store/auth-store";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import api from "@/lib/axios";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { BookOpen, Plus, Search, Pencil, Trash2, Loader2, Star } from "lucide-react";

export default function AdminBooksPage() {
  const { user } = useAuthStore();
  const router = useRouter();
  const [search, setSearch] = useState("");

  useEffect(() => {
    if (user && user.role !== "admin") router.push("/dashboard");
  }, [user, router]);

  const { data, isLoading } = useQuery({
    queryKey: ["admin-books", search],
    queryFn: async () => {
      const res = await api.get("/books", { params: { search: search || undefined, limit: 50 } });
      return res.data;
    },
  });

  if (!user || user.role !== "admin") return null;

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">Manage Books</h2>
          <p className="text-slate-500 mt-1">Add, edit, and manage your book catalog</p>
        </div>
        <Button className="bg-gradient-to-r from-blue-500 to-emerald-500 hover:from-blue-600 hover:to-emerald-600 text-white border-0 shadow-md">
          <Plus className="mr-2 h-4 w-4" /> Add New Book
        </Button>
      </div>

      <Card className="border-slate-200 bg-white">
        <CardHeader className="border-b border-slate-100">
          <div className="flex items-center justify-between">
            <CardTitle className="text-slate-900">All Books</CardTitle>
            <div className="relative w-72">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <Input
                placeholder="Search by title or author..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9 bg-slate-50 border-slate-200"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="flex justify-center py-20">
              <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="bg-slate-50/50">
                  <TableHead className="text-slate-500 font-semibold">Book</TableHead>
                  <TableHead className="text-slate-500 font-semibold">Author</TableHead>
                  <TableHead className="text-slate-500 font-semibold">Category</TableHead>
                  <TableHead className="text-slate-500 font-semibold text-right">Price</TableHead>
                  <TableHead className="text-slate-500 font-semibold text-center">Stock</TableHead>
                  <TableHead className="text-slate-500 font-semibold text-center">Rating</TableHead>
                  <TableHead className="text-slate-500 font-semibold text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data?.items?.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-16 text-slate-400">
                      <BookOpen className="h-10 w-10 mx-auto mb-2 text-slate-300" />
                      No books found
                    </TableCell>
                  </TableRow>
                ) : (
                  data?.items?.map((book: any) => (
                    <TableRow key={book.id} className="hover:bg-slate-50/50">
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-14 rounded bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center flex-shrink-0">
                            <BookOpen className="h-4 w-4 text-slate-400" />
                          </div>
                          <span className="font-medium text-slate-900 line-clamp-1">{book.title}</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-slate-600">{book.author}</TableCell>
                      <TableCell>
                        <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-50 text-blue-700">
                          {book.category?.name || "—"}
                        </span>
                      </TableCell>
                      <TableCell className="text-right font-semibold text-slate-900">${book.price.toFixed(2)}</TableCell>
                      <TableCell className="text-center">
                        <span className={`font-medium ${book.stock > 0 ? "text-emerald-600" : "text-red-500"}`}>
                          {book.stock}
                        </span>
                      </TableCell>
                      <TableCell className="text-center">
                        <div className="flex items-center justify-center gap-1 text-amber-500">
                          <Star className="h-3.5 w-3.5 fill-current" />
                          <span className="text-sm font-medium">{book.rating?.toFixed(1) || "—"}</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-400 hover:text-blue-600">
                            <Pencil className="h-3.5 w-3.5" />
                          </Button>
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-400 hover:text-red-500">
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
