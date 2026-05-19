"use client";

import { useAuthStore } from "@/store/auth-store";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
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
import { Users, Search, Shield, ShieldCheck, Mail, Calendar } from "lucide-react";
import { useState } from "react";

const MOCK_USERS = [
  { id: 1, name: "Admin User", email: "admin@bookstore.com", role: "admin", created: "2026-01-15", orders: 45 },
  { id: 2, name: "Test User", email: "user@bookstore.com", role: "user", created: "2026-02-20", orders: 12 },
  { id: 3, name: "Getachew Ekubay", email: "testuser@example.com", role: "user", created: "2026-05-18", orders: 3 },
  { id: 4, name: "Sarah Johnson", email: "sarah.j@email.com", role: "user", created: "2026-03-10", orders: 8 },
  { id: 5, name: "Michael Brown", email: "m.brown@email.com", role: "user", created: "2026-04-05", orders: 15 },
  { id: 6, name: "Emily Davis", email: "emily.d@email.com", role: "user", created: "2026-04-22", orders: 6 },
];

export default function AdminUsersPage() {
  const { user } = useAuthStore();
  const router = useRouter();
  const [search, setSearch] = useState("");

  useEffect(() => {
    if (user && user.role !== "admin") router.push("/dashboard");
  }, [user, router]);

  if (!user || user.role !== "admin") return null;

  const filtered = MOCK_USERS.filter(
    (u) =>
      u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-900">Users</h2>
        <p className="text-slate-500 mt-1">Manage registered users and their roles</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          { label: "Total Users", value: MOCK_USERS.length.toString(), icon: Users, gradient: "from-blue-500 to-blue-600" },
          { label: "Admins", value: MOCK_USERS.filter(u => u.role === "admin").length.toString(), icon: ShieldCheck, gradient: "from-purple-500 to-indigo-500" },
          { label: "Regular Users", value: MOCK_USERS.filter(u => u.role === "user").length.toString(), icon: Shield, gradient: "from-emerald-500 to-teal-500" },
        ].map((stat) => (
          <Card key={stat.label} className="border-slate-200 bg-white">
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">{stat.label}</span>
                <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${stat.gradient} flex items-center justify-center`}>
                  <stat.icon className="h-4 w-4 text-white" />
                </div>
              </div>
              <p className="text-2xl font-bold text-slate-900">{stat.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Users Table */}
      <Card className="border-slate-200 bg-white">
        <CardHeader className="border-b border-slate-100">
          <div className="flex items-center justify-between">
            <CardTitle className="text-slate-900">All Users</CardTitle>
            <div className="relative w-72">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <Input
                placeholder="Search by name or email..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9 bg-slate-50 border-slate-200"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50/50">
                <TableHead className="text-slate-500 font-semibold">User</TableHead>
                <TableHead className="text-slate-500 font-semibold">Email</TableHead>
                <TableHead className="text-slate-500 font-semibold text-center">Role</TableHead>
                <TableHead className="text-slate-500 font-semibold text-center">Orders</TableHead>
                <TableHead className="text-slate-500 font-semibold">Joined</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((u) => (
                <TableRow key={u.id} className="hover:bg-slate-50/50">
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <div className={`w-9 h-9 rounded-full flex items-center justify-center text-white font-bold text-sm ${u.role === "admin" ? "bg-gradient-to-br from-purple-500 to-indigo-500" : "bg-gradient-to-br from-blue-500 to-emerald-500"}`}>
                        {u.name.charAt(0)}
                      </div>
                      <span className="font-medium text-slate-900">{u.name}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1.5 text-slate-600">
                      <Mail className="h-3.5 w-3.5 text-slate-400" />
                      {u.email}
                    </div>
                  </TableCell>
                  <TableCell className="text-center">
                    <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium ${u.role === "admin" ? "bg-purple-50 text-purple-700" : "bg-slate-100 text-slate-600"}`}>
                      {u.role === "admin" ? <ShieldCheck className="h-3 w-3" /> : <Shield className="h-3 w-3" />}
                      {u.role}
                    </span>
                  </TableCell>
                  <TableCell className="text-center font-medium text-slate-900">{u.orders}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1.5 text-sm text-slate-500">
                      <Calendar className="h-3.5 w-3.5" />
                      {new Date(u.created).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                    </div>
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
