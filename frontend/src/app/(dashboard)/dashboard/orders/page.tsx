"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Package, Clock, Truck, CheckCircle2, XCircle, Eye, ShoppingBag } from "lucide-react";
import Link from "next/link";

import { useQuery } from "@tanstack/react-query";
import api from "@/lib/axios";
import { Loader2 } from "lucide-react";

const statusConfig: Record<string, { icon: typeof Clock; color: string; bg: string; label: string }> = {
  pending: { icon: Clock, color: "text-amber-600", bg: "bg-amber-50", label: "Pending" },
  confirmed: { icon: Package, color: "text-blue-600", bg: "bg-blue-50", label: "Confirmed" },
  shipped: { icon: Truck, color: "text-purple-600", bg: "bg-purple-50", label: "Shipped" },
  delivered: { icon: CheckCircle2, color: "text-emerald-600", bg: "bg-emerald-50", label: "Delivered" },
  cancelled: { icon: XCircle, color: "text-red-500", bg: "bg-red-50", label: "Cancelled" },
};

export default function OrdersPage() {
  const { data: orders = [], isLoading } = useQuery({
    queryKey: ["my-orders"],
    queryFn: async () => {
      const res = await api.get("/orders/my");
      return res.data;
    },
  });

  const totalOrders = orders.length;
  const inTransit = orders.filter((o: any) => o.status === "shipped").length;
  const delivered = orders.filter((o: any) => o.status === "delivered").length;
  const totalSpent = orders.reduce((sum: number, o: any) => sum + o.total_amount, 0);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">My Orders</h2>
          <p className="text-slate-500 mt-1">Track and manage your order history</p>
        </div>
        <Link href="/books">
          <Button className="bg-gradient-to-r from-blue-500 to-emerald-500 hover:from-blue-600 hover:to-emerald-600 text-white border-0 shadow-md">
            <ShoppingBag className="mr-2 h-4 w-4" /> Browse Books
          </Button>
        </Link>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "Total Orders", value: totalOrders.toString(), icon: Package, gradient: "from-blue-500 to-blue-600" },
          { label: "In Transit", value: inTransit.toString(), icon: Truck, gradient: "from-purple-500 to-purple-600" },
          { label: "Delivered", value: delivered.toString(), icon: CheckCircle2, gradient: "from-emerald-500 to-emerald-600" },
          { label: "Total Spent", value: `$${totalSpent.toFixed(2)}`, icon: ShoppingBag, gradient: "from-amber-500 to-orange-500" },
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

      {/* Orders List */}
      <Card className="border-slate-200 bg-white">
        <CardHeader>
          <CardTitle className="text-slate-900">Order History</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {isLoading ? (
              <div className="flex justify-center py-10">
                <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
              </div>
            ) : orders.length === 0 ? (
              <div className="text-center py-10 text-slate-500">
                You haven't placed any orders yet.
              </div>
            ) : (
              orders.map((order: any) => {
                const config = statusConfig[order.status] || statusConfig.pending;
                const StatusIcon = config.icon;
                const itemsCount = order.items?.length || 0;
                return (
                  <div
                    key={order.id}
                    className="flex items-center justify-between p-4 rounded-xl border border-slate-100 hover:border-slate-200 hover:bg-slate-50/50 transition-all group"
                  >
                    <div className="flex items-center gap-4">
                      <div className={`w-10 h-10 rounded-lg ${config.bg} flex items-center justify-center`}>
                        <StatusIcon className={`h-5 w-5 ${config.color}`} />
                      </div>
                      <div>
                        <p className="font-semibold text-slate-900">Order #{order.id}</p>
                        <p className="text-sm text-slate-500">{new Date(order.created_at).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })} · {itemsCount} item{itemsCount !== 1 ? "s" : ""}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <p className="font-bold text-slate-900">${order.total_amount.toFixed(2)}</p>
                        <span className={`inline-flex items-center text-xs font-medium ${config.color}`}>
                          {config.label}
                        </span>
                      </div>
                      <Button variant="ghost" size="icon" className="opacity-0 group-hover:opacity-100 transition-opacity text-slate-400 hover:text-slate-700">
                        <Eye className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
