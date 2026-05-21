"use client";

import { useAuthStore } from "@/store/auth-store";
import { useQuery } from "@tanstack/react-query";
import api from "@/lib/axios";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BookOpen, ShoppingBag, Heart, CreditCard, Loader2, Clock, Package, ArrowRight } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function UserDashboard() {
  const { user } = useAuthStore();

  const { data: stats, isLoading } = useQuery({
    queryKey: ["user-stats"],
    queryFn: async () => {
      const res = await api.get("/stats/user");
      return res.data;
    },
  });

  const statusColors: Record<string, string> = {
    pending: "text-amber-600 bg-amber-50",
    confirmed: "text-blue-600 bg-blue-50",
    shipped: "text-purple-600 bg-purple-50",
    delivered: "text-emerald-600 bg-emerald-50",
    cancelled: "text-red-500 bg-red-50",
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-900">Welcome back, {user?.name}!</h2>
        <p className="text-slate-500 mt-1">Here&apos;s an overview of your account.</p>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
        </div>
      ) : (
        <>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card className="border-slate-200 bg-white">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-slate-900">Total Orders</CardTitle>
                <ShoppingBag className="h-4 w-4 text-slate-400" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-slate-900">{stats?.order_count ?? 0}</div>
              </CardContent>
            </Card>
            <Card className="border-slate-200 bg-white">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-slate-900">Wishlist Items</CardTitle>
                <Heart className="h-4 w-4 text-slate-400" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-slate-900">{stats?.wishlist_count ?? 0}</div>
              </CardContent>
            </Card>
            <Card className="border-slate-200 bg-white">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-slate-900">Total Spent</CardTitle>
                <CreditCard className="h-4 w-4 text-slate-400" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-slate-900">${(stats?.total_spent ?? 0).toFixed(2)}</div>
              </CardContent>
            </Card>
            <Card className="border-slate-200 bg-white">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-slate-900">Member Since</CardTitle>
                <BookOpen className="h-4 w-4 text-slate-400" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-slate-900">
                  {user?.created_at
                    ? new Date(user.created_at).toLocaleDateString("en-US", { month: "short", year: "numeric" })
                    : "2026"}
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
            <Card className="col-span-4 border-slate-200 bg-white">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="text-slate-900">Recent Orders</CardTitle>
                <Link href="/dashboard/orders">
                  <Button variant="ghost" size="sm" className="text-xs text-blue-600">
                    View All <ArrowRight className="ml-1 h-3 w-3" />
                  </Button>
                </Link>
              </CardHeader>
              <CardContent>
                {!stats?.recent_orders?.length ? (
                  <div className="text-sm text-slate-500 text-center py-10 border border-dashed rounded-md">
                    No recent orders found. Start exploring books!
                  </div>
                ) : (
                  <div className="space-y-3">
                    {stats.recent_orders.map((order: any) => (
                      <div key={order.id} className="flex items-center justify-between p-3 rounded-lg border border-slate-100 hover:bg-slate-50/50 transition-colors">
                        <div className="flex items-center gap-3">
                          <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${statusColors[order.status] || "bg-slate-50"}`}>
                            <Package className="h-4 w-4" />
                          </div>
                          <div>
                            <p className="font-semibold text-slate-900 text-sm">Order #{order.id}</p>
                            <p className="text-xs text-slate-500">{new Date(order.created_at).toLocaleDateString()}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-slate-900 text-sm">${order.total_amount.toFixed(2)}</p>
                          <span className={`text-xs font-medium capitalize ${(statusColors[order.status] || "text-slate-600").split(" ")[0]}`}>
                            {order.status}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
            <Card className="col-span-3 border-slate-200 bg-white">
              <CardHeader>
                <CardTitle className="text-slate-900">Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Link href="/books" className="block">
                  <div className="p-4 rounded-lg border border-slate-200 hover:border-blue-300 hover:bg-blue-50/50 transition-all group cursor-pointer">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500 to-emerald-500 flex items-center justify-center">
                        <BookOpen className="h-5 w-5 text-white" />
                      </div>
                      <div>
                        <p className="font-semibold text-slate-900 text-sm group-hover:text-blue-600 transition-colors">Browse Books</p>
                        <p className="text-xs text-slate-500">Discover new titles</p>
                      </div>
                    </div>
                  </div>
                </Link>
                <Link href="/dashboard/wishlist" className="block">
                  <div className="p-4 rounded-lg border border-slate-200 hover:border-rose-300 hover:bg-rose-50/50 transition-all group cursor-pointer">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-rose-500 to-pink-500 flex items-center justify-center">
                        <Heart className="h-5 w-5 text-white" />
                      </div>
                      <div>
                        <p className="font-semibold text-slate-900 text-sm group-hover:text-rose-600 transition-colors">My Wishlist</p>
                        <p className="text-xs text-slate-500">{stats?.wishlist_count || 0} saved books</p>
                      </div>
                    </div>
                  </div>
                </Link>
                <Link href="/dashboard/orders" className="block">
                  <div className="p-4 rounded-lg border border-slate-200 hover:border-amber-300 hover:bg-amber-50/50 transition-all group cursor-pointer">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-amber-500 to-orange-500 flex items-center justify-center">
                        <ShoppingBag className="h-5 w-5 text-white" />
                      </div>
                      <div>
                        <p className="font-semibold text-slate-900 text-sm group-hover:text-amber-600 transition-colors">Order History</p>
                        <p className="text-xs text-slate-500">{stats?.order_count || 0} orders placed</p>
                      </div>
                    </div>
                  </div>
                </Link>
              </CardContent>
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
