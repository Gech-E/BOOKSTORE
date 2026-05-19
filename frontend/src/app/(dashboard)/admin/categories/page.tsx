"use client";

import { useState } from "react";
import { useAuthStore } from "@/store/auth-store";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Database, Plus, Pencil, Trash2, Save, X, BookOpen, FolderOpen } from "lucide-react";

const INITIAL_CATEGORIES = [
  { id: 1, name: "Fiction", slug: "fiction", bookCount: 1 },
  { id: 2, name: "Science", slug: "science", bookCount: 1 },
  { id: 3, name: "History", slug: "history", bookCount: 0 },
  { id: 4, name: "Biography", slug: "biography", bookCount: 0 },
  { id: 5, name: "Technology", slug: "technology", bookCount: 0 },
  { id: 6, name: "Philosophy", slug: "philosophy", bookCount: 0 },
];

export default function AdminCategoriesPage() {
  const { user } = useAuthStore();
  const router = useRouter();
  const [categories, setCategories] = useState(INITIAL_CATEGORIES);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editName, setEditName] = useState("");
  const [newName, setNewName] = useState("");
  const [showAdd, setShowAdd] = useState(false);

  useEffect(() => {
    if (user && user.role !== "admin") router.push("/dashboard");
  }, [user, router]);

  if (!user || user.role !== "admin") return null;

  const startEdit = (cat: typeof INITIAL_CATEGORIES[0]) => {
    setEditingId(cat.id);
    setEditName(cat.name);
  };

  const saveEdit = () => {
    setCategories((prev) =>
      prev.map((c) =>
        c.id === editingId ? { ...c, name: editName, slug: editName.toLowerCase().replace(/\s+/g, "-") } : c
      )
    );
    setEditingId(null);
  };

  const addCategory = () => {
    if (!newName.trim()) return;
    const newCat = {
      id: Math.max(...categories.map((c) => c.id)) + 1,
      name: newName.trim(),
      slug: newName.trim().toLowerCase().replace(/\s+/g, "-"),
      bookCount: 0,
    };
    setCategories((prev) => [...prev, newCat]);
    setNewName("");
    setShowAdd(false);
  };

  const deleteCategory = (id: number) => {
    setCategories((prev) => prev.filter((c) => c.id !== id));
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">Categories</h2>
          <p className="text-slate-500 mt-1">Organize your book catalog with categories</p>
        </div>
        <Button
          onClick={() => setShowAdd(!showAdd)}
          className="bg-gradient-to-r from-blue-500 to-emerald-500 hover:from-blue-600 hover:to-emerald-600 text-white border-0 shadow-md"
        >
          <Plus className="mr-2 h-4 w-4" /> Add Category
        </Button>
      </div>

      {/* Add Category Form */}
      {showAdd && (
        <Card className="border-blue-200 bg-blue-50/30">
          <CardContent className="p-4">
            <div className="flex items-end gap-3">
              <div className="flex-1 space-y-1.5">
                <Label className="text-slate-700 text-sm">Category Name</Label>
                <Input
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="e.g. Romance, Thriller..."
                  className="bg-white border-slate-200"
                  onKeyDown={(e) => e.key === "Enter" && addCategory()}
                />
              </div>
              <Button onClick={addCategory} className="bg-slate-900 hover:bg-slate-800 text-white h-10">
                <Save className="mr-2 h-4 w-4" /> Save
              </Button>
              <Button variant="ghost" onClick={() => setShowAdd(false)} className="text-slate-500 h-10">
                <X className="h-4 w-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Categories Table */}
      <Card className="border-slate-200 bg-white">
        <CardHeader className="border-b border-slate-100">
          <CardTitle className="text-slate-900 flex items-center gap-2">
            <Database className="h-5 w-5 text-slate-400" />
            All Categories ({categories.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50/50">
                <TableHead className="text-slate-500 font-semibold w-12">#</TableHead>
                <TableHead className="text-slate-500 font-semibold">Name</TableHead>
                <TableHead className="text-slate-500 font-semibold">Slug</TableHead>
                <TableHead className="text-slate-500 font-semibold text-center">Books</TableHead>
                <TableHead className="text-slate-500 font-semibold text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {categories.map((cat, idx) => (
                <TableRow key={cat.id} className="hover:bg-slate-50/50">
                  <TableCell className="text-slate-400 font-mono text-sm">{idx + 1}</TableCell>
                  <TableCell>
                    {editingId === cat.id ? (
                      <Input
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        className="h-8 text-sm bg-white border-blue-300 max-w-xs"
                        onKeyDown={(e) => e.key === "Enter" && saveEdit()}
                        autoFocus
                      />
                    ) : (
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-50 to-emerald-50 border border-slate-100 flex items-center justify-center">
                          <FolderOpen className="h-4 w-4 text-blue-500" />
                        </div>
                        <span className="font-medium text-slate-900">{cat.name}</span>
                      </div>
                    )}
                  </TableCell>
                  <TableCell className="text-slate-500 font-mono text-sm">{cat.slug}</TableCell>
                  <TableCell className="text-center">
                    <div className="flex items-center justify-center gap-1">
                      <BookOpen className="h-3.5 w-3.5 text-slate-400" />
                      <span className="font-medium text-slate-700">{cat.bookCount}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    {editingId === cat.id ? (
                      <div className="flex items-center justify-end gap-1">
                        <Button size="sm" onClick={saveEdit} className="h-7 bg-emerald-600 hover:bg-emerald-700 text-white text-xs">
                          <Save className="h-3 w-3 mr-1" /> Save
                        </Button>
                        <Button size="sm" variant="ghost" onClick={() => setEditingId(null)} className="h-7 text-xs">
                          Cancel
                        </Button>
                      </div>
                    ) : (
                      <div className="flex items-center justify-end gap-1">
                        <Button variant="ghost" size="icon" onClick={() => startEdit(cat)} className="h-8 w-8 text-slate-400 hover:text-blue-600">
                          <Pencil className="h-3.5 w-3.5" />
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => deleteCategory(cat.id)} className="h-8 w-8 text-slate-400 hover:text-red-500">
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
