"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Package, Clock, Truck, CheckCircle2, XCircle, Eye, ShoppingBag } from "lucide-react";
import Link from "next/link";

const MOCK_ORDERS = [
  { id: 1001, date: "2026-05-15", total: 42.97, status: "delivered", items: 3, payment: "paid" },
  { id: 1002, date: "2026-05-12", total: 15.99, status: "shipped", items: 1, payment: "paid" },
  { id: 1003, date: "2026-05-10", total: 89.50, status: "confirmed", items: 5, payment: "paid" },
  { id: 1004, date: "2026-05-08", total: 26.98, status: "pending", items: 2, payment: "pending" },
  { id: 1005, date: "2026-05-01", total: 10.99, status: "cancelled", items: 1, payment: "refunded" },
];

const statusConfig: Record<string, { icon: typeof Clock; color: string; bg: string; label: string }> = {
  pending: { icon: Clock, color: "text-amber-600", bg: "bg-amber-50", label: "Pending" },
  confirmed: { icon: Package, color: "text-blue-600", bg: "bg-blue-50", label: "Confirmed" },
  shipped: { icon: Truck, color: "text-purple-600", bg: "bg-purple-50", label: "Shipped" },
  delivered: { icon: CheckCircle2, color: "text-emerald-600", bg: "bg-emerald-50", label: "Delivered" },
  cancelled: { icon: XCircle, color: "text-red-500", bg: "bg-red-50", label: "Cancelled" },
};

export default function OrdersPage() {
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
          { label: "Total Orders", value: "5", icon: Package, gradient: "from-blue-500 to-blue-600" },
          { label: "In Transit", value: "1", icon: Truck, gradient: "from-purple-500 to-purple-600" },
          { label: "Delivered", value: "1", icon: CheckCircle2, gradient: "from-emerald-500 to-emerald-600" },
          { label: "Total Spent", value: "$186.43", icon: ShoppingBag, gradient: "from-amber-500 to-orange-500" },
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
            {MOCK_ORDERS.map((order) => {
              const config = statusConfig[order.status];
              const StatusIcon = config.icon;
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
                      <p className="text-sm text-slate-500">{new Date(order.date).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })} · {order.items} item{order.items > 1 ? "s" : ""}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <p className="font-bold text-slate-900">${order.total.toFixed(2)}</p>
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
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
