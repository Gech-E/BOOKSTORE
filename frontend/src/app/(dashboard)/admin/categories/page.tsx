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

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/axios";
import { Loader2 } from "lucide-react";

export default function AdminCategoriesPage() {
  const { user } = useAuthStore();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editName, setEditName] = useState("");
  const [newName, setNewName] = useState("");
  const [showAdd, setShowAdd] = useState(false);

  const { data: categories = [], isLoading } = useQuery({
    queryKey: ["admin-categories"],
    queryFn: async () => {
      const res = await api.get("/categories");
      return res.data;
    },
    enabled: !!user && user.role === "admin",
  });

  const createMutation = useMutation({
    mutationFn: async (data: any) => {
      const res = await api.post("/categories", data);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-categories"] });
      setNewName("");
      setShowAdd(false);
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: any }) => {
      const res = await api.put(`/categories/${id}`, data);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-categories"] });
      setEditingId(null);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      await api.delete(`/categories/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-categories"] });
    },
  });

  const startEdit = (cat: any) => {
    setEditingId(cat.id);
    setEditName(cat.name);
  };

  const saveEdit = () => {
    if (!editName.trim()) return;
    updateMutation.mutate({
      id: editingId!,
      data: { name: editName.trim(), slug: editName.trim().toLowerCase().replace(/\s+/g, "-") }
    });
  };

  const addCategory = () => {
    if (!newName.trim()) return;
    createMutation.mutate({
      name: newName.trim(),
      slug: newName.trim().toLowerCase().replace(/\s+/g, "-")
    });
  };

  const deleteCategory = (id: number) => {
    deleteMutation.mutate(id);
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
              <Button onClick={addCategory} disabled={createMutation.isPending} className="bg-slate-900 hover:bg-slate-800 text-white h-10">
                {createMutation.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />} Save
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
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-10">
                    <Loader2 className="h-6 w-6 animate-spin mx-auto text-blue-500" />
                  </TableCell>
                </TableRow>
              ) : categories.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-10 text-slate-500">
                    No categories found. Add one to get started.
                  </TableCell>
                </TableRow>
              ) : (
                categories.map((cat: any, idx: number) => (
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
                        <span className="font-medium text-slate-700">{cat.books?.length || 0}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      {editingId === cat.id ? (
                        <div className="flex items-center justify-end gap-1">
                          <Button size="sm" onClick={saveEdit} disabled={updateMutation.isPending} className="h-7 bg-emerald-600 hover:bg-emerald-700 text-white text-xs">
                            {updateMutation.isPending ? <Loader2 className="h-3 w-3 mr-1 animate-spin" /> : <Save className="h-3 w-3 mr-1" />} Save
                          </Button>
                          <Button size="sm" variant="ghost" onClick={() => setEditingId(null)} disabled={updateMutation.isPending} className="h-7 text-xs">
                            Cancel
                          </Button>
                        </div>
                      ) : (
                        <div className="flex items-center justify-end gap-1">
                          <Button variant="ghost" size="icon" onClick={() => startEdit(cat)} className="h-8 w-8 text-slate-400 hover:text-blue-600">
                            <Pencil className="h-3.5 w-3.5" />
                          </Button>
                          <Button variant="ghost" size="icon" onClick={() => deleteCategory(cat.id)} disabled={deleteMutation.isPending} className="h-8 w-8 text-slate-400 hover:text-red-500">
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      )}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
