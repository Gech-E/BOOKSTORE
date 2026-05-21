"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuthStore } from "@/store/auth-store";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import api from "@/lib/axios";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { BookOpen, Plus, Search, Pencil, Trash2, Loader2, Star, X, Save } from "lucide-react";
import { useToastStore } from "@/components/toaster";

interface BookForm {
  title: string;
  author: string;
  description: string;
  price: string;
  stock: string;
  category_id: string;
  cover_image: string;
}

const emptyForm: BookForm = { title: "", author: "", description: "", price: "", stock: "", category_id: "", cover_image: "" };

export default function AdminBooksPage() {
  const { user } = useAuthStore();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { addToast } = useToastStore();
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<BookForm>(emptyForm);
  const [deleteConfirm, setDeleteConfirm] = useState<number | null>(null);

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

  const { data: categories = [] } = useQuery({
    queryKey: ["categories"],
    queryFn: async () => {
      const res = await api.get("/categories");
      return res.data;
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: any) => {
      const res = await api.post("/books", data);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-books"] });
      setShowForm(false);
      setForm(emptyForm);
      addToast({ type: "success", message: "Book created successfully!" });
    },
    onError: (err: any) => addToast({ type: "error", message: err?.response?.data?.detail || "Failed to create book" }),
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: any }) => {
      const res = await api.put(`/books/${id}`, data);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-books"] });
      setEditingId(null);
      setShowForm(false);
      setForm(emptyForm);
      addToast({ type: "success", message: "Book updated!" });
    },
    onError: (err: any) => addToast({ type: "error", message: err?.response?.data?.detail || "Failed to update book" }),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      await api.delete(`/books/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-books"] });
      setDeleteConfirm(null);
      addToast({ type: "success", message: "Book deleted" });
    },
    onError: (err: any) => addToast({ type: "error", message: err?.response?.data?.detail || "Failed to delete book" }),
  });

  const openCreate = () => {
    setEditingId(null);
    setForm(emptyForm);
    setShowForm(true);
  };

  const openEdit = (book: any) => {
    setEditingId(book.id);
    setForm({
      title: book.title,
      author: book.author,
      description: book.description || "",
      price: book.price.toString(),
      stock: book.stock.toString(),
      category_id: book.category_id?.toString() || "",
      cover_image: book.cover_image || "",
    });
    setShowForm(true);
  };

  const handleSubmit = () => {
    const payload = {
      title: form.title,
      author: form.author,
      description: form.description || null,
      price: parseFloat(form.price),
      stock: parseInt(form.stock) || 0,
      category_id: form.category_id ? parseInt(form.category_id) : null,
      cover_image: form.cover_image || null,
    };
    if (editingId) {
      updateMutation.mutate({ id: editingId, data: payload });
    } else {
      createMutation.mutate(payload);
    }
  };

  if (!user || user.role !== "admin") return null;
  const isSaving = createMutation.isPending || updateMutation.isPending;

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">Manage Books</h2>
          <p className="text-slate-500 mt-1">Add, edit, and manage your book catalog</p>
        </div>
        <Button onClick={openCreate} className="bg-gradient-to-r from-blue-500 to-emerald-500 hover:from-blue-600 hover:to-emerald-600 text-white border-0 shadow-md">
          <Plus className="mr-2 h-4 w-4" /> Add New Book
        </Button>
      </div>

      {/* Book Form */}
      {showForm && (
        <Card className="border-blue-200 bg-blue-50/30">
          <CardHeader className="border-b border-blue-100 pb-4">
            <div className="flex items-center justify-between">
              <CardTitle className="text-slate-900">{editingId ? "Edit Book" : "Add New Book"}</CardTitle>
              <Button variant="ghost" size="icon" onClick={() => { setShowForm(false); setEditingId(null); setForm(emptyForm); }}>
                <X className="h-4 w-4" />
              </Button>
            </div>
          </CardHeader>
          <CardContent className="p-6 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-slate-700 text-sm">Title *</Label>
                <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="bg-white" placeholder="Book title" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-slate-700 text-sm">Author *</Label>
                <Input value={form.author} onChange={(e) => setForm({ ...form, author: e.target.value })} className="bg-white" placeholder="Author name" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-slate-700 text-sm">Price *</Label>
                <Input type="number" step="0.01" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} className="bg-white" placeholder="9.99" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-slate-700 text-sm">Stock *</Label>
                <Input type="number" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} className="bg-white" placeholder="100" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-slate-700 text-sm">Category</Label>
                <select
                  value={form.category_id}
                  onChange={(e) => setForm({ ...form, category_id: e.target.value })}
                  className="w-full h-10 px-3 rounded-md border border-slate-200 bg-white text-sm"
                >
                  <option value="">Select category</option>
                  {categories.map((cat: any) => (
                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-slate-700 text-sm">Cover Image URL</Label>
                <Input value={form.cover_image} onChange={(e) => setForm({ ...form, cover_image: e.target.value })} className="bg-white" placeholder="https://..." />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label className="text-slate-700 text-sm">Description</Label>
              <textarea
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="w-full h-24 px-3 py-2 rounded-md border border-slate-200 bg-white text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Book description..."
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => { setShowForm(false); setEditingId(null); setForm(emptyForm); }}>Cancel</Button>
              <Button onClick={handleSubmit} disabled={isSaving || !form.title || !form.author || !form.price} className="bg-slate-900 hover:bg-slate-800 text-white">
                {isSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
                {editingId ? "Update" : "Create"} Book
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Books Table */}
      <Card className="border-slate-200 bg-white">
        <CardHeader className="border-b border-slate-100">
          <div className="flex items-center justify-between">
            <CardTitle className="text-slate-900">All Books</CardTitle>
            <div className="relative w-72">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <Input placeholder="Search by title or author..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9 bg-slate-50 border-slate-200" />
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
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-400 hover:text-blue-600" onClick={() => openEdit(book)}>
                            <Pencil className="h-3.5 w-3.5" />
                          </Button>
                          {deleteConfirm === book.id ? (
                            <div className="flex items-center gap-1">
                              <Button size="sm" variant="destructive" className="h-7 text-xs" onClick={() => deleteMutation.mutate(book.id)} disabled={deleteMutation.isPending}>
                                {deleteMutation.isPending ? <Loader2 className="h-3 w-3 animate-spin" /> : "Confirm"}
                              </Button>
                              <Button size="sm" variant="ghost" className="h-7 text-xs" onClick={() => setDeleteConfirm(null)}>Cancel</Button>
                            </div>
                          ) : (
                            <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-400 hover:text-red-500" onClick={() => setDeleteConfirm(book.id)}>
                              <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                          )}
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
