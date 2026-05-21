"use client";

import { useAuthStore } from "@/store/auth-store";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/axios";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { Package, Clock, Truck, CheckCircle2, XCircle, Loader2, ShoppingBag, DollarSign, ChevronDown } from "lucide-react";
import { useToastStore } from "@/components/toaster";

const statusConfig: Record<string, { icon: typeof Clock; color: string; bg: string; label: string }> = {
  pending: { icon: Clock, color: "text-amber-600", bg: "bg-amber-50", label: "Pending" },
  confirmed: { icon: Package, color: "text-blue-600", bg: "bg-blue-50", label: "Confirmed" },
  shipped: { icon: Truck, color: "text-purple-600", bg: "bg-purple-50", label: "Shipped" },
  delivered: { icon: CheckCircle2, color: "text-emerald-600", bg: "bg-emerald-50", label: "Delivered" },
  cancelled: { icon: XCircle, color: "text-red-500", bg: "bg-red-50", label: "Cancelled" },
};

const STATUS_FLOW = ["pending", "confirmed", "shipped", "delivered"];

export default function AdminOrdersPage() {
  const { user } = useAuthStore();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { addToast } = useToastStore();
  const [filter, setFilter] = useState<string>("all");

  useEffect(() => {
    if (user && user.role !== "admin") router.push("/dashboard");
  }, [user, router]);

  const { data: orders = [], isLoading } = useQuery({
    queryKey: ["admin-orders"],
    queryFn: async () => {
      const res = await api.get("/orders");
      return res.data;
    },
    enabled: !!user && user.role === "admin",
  });

  const statusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: number; status: string }) => {
      const res = await api.put(`/orders/${id}/status`, { status });
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-orders"] });
      addToast({ type: "success", message: "Order status updated" });
    },
    onError: (err: any) => {
      addToast({ type: "error", message: err?.response?.data?.detail || "Failed to update status" });
    },
  });

  const filtered = filter === "all" ? orders : orders.filter((o: any) => {
    const status = o.status?.value || o.status;
    return status === filter;
  });

  const totalRevenue = orders.reduce((sum: number, o: any) => sum + (o.total_amount || 0), 0);
  const pendingCount = orders.filter((o: any) => (o.status?.value || o.status) === "pending").length;
  const shippedCount = orders.filter((o: any) => (o.status?.value || o.status) === "shipped").length;

  if (!user || user.role !== "admin") return null;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-900">Order Management</h2>
        <p className="text-slate-500 mt-1">Track and manage all customer orders</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "Total Orders", value: orders.length.toString(), icon: ShoppingBag, gradient: "from-blue-500 to-blue-600" },
          { label: "Pending", value: pendingCount.toString(), icon: Clock, gradient: "from-amber-500 to-orange-500" },
          { label: "In Transit", value: shippedCount.toString(), icon: Truck, gradient: "from-purple-500 to-purple-600" },
          { label: "Revenue", value: `$${totalRevenue.toFixed(2)}`, icon: DollarSign, gradient: "from-emerald-500 to-emerald-600" },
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

      {/* Filter */}
      <div className="flex gap-2 flex-wrap">
        {["all", ...STATUS_FLOW, "cancelled"].map((s) => (
          <Button
            key={s}
            variant={filter === s ? "default" : "outline"}
            size="sm"
            onClick={() => setFilter(s)}
            className={filter === s ? "bg-slate-900 text-white" : "border-slate-200 text-slate-600"}
          >
            {s === "all" ? "All Orders" : s.charAt(0).toUpperCase() + s.slice(1)}
          </Button>
        ))}
      </div>

      {/* Orders Table */}
      <Card className="border-slate-200 bg-white">
        <CardHeader className="border-b border-slate-100">
          <CardTitle className="text-slate-900">
            {filter === "all" ? "All Orders" : `${filter.charAt(0).toUpperCase() + filter.slice(1)} Orders`} ({filtered.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="flex justify-center py-20">
              <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-20 text-slate-400">
              <ShoppingBag className="h-10 w-10 mx-auto mb-2 text-slate-300" />
              No orders found.
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="bg-slate-50/50">
                  <TableHead className="text-slate-500 font-semibold">Order</TableHead>
                  <TableHead className="text-slate-500 font-semibold">Items</TableHead>
                  <TableHead className="text-slate-500 font-semibold text-right">Total</TableHead>
                  <TableHead className="text-slate-500 font-semibold text-center">Status</TableHead>
                  <TableHead className="text-slate-500 font-semibold">Date</TableHead>
                  <TableHead className="text-slate-500 font-semibold text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((order: any) => {
                  const status = order.status?.value || order.status || "pending";
                  const config = statusConfig[status] || statusConfig.pending;
                  const StatusIcon = config.icon;
                  const currentIdx = STATUS_FLOW.indexOf(status);
                  const nextStatus = currentIdx >= 0 && currentIdx < STATUS_FLOW.length - 1 ? STATUS_FLOW[currentIdx + 1] : null;

                  return (
                    <TableRow key={order.id} className="hover:bg-slate-50/50">
                      <TableCell>
                        <p className="font-semibold text-slate-900">Order #{order.id}</p>
                        <p className="text-xs text-slate-500">User #{order.user_id}</p>
                      </TableCell>
                      <TableCell className="text-slate-600 text-sm">
                        {order.items?.length || 0} item{(order.items?.length || 0) !== 1 ? "s" : ""}
                      </TableCell>
                      <TableCell className="text-right font-bold text-slate-900">${order.total_amount.toFixed(2)}</TableCell>
                      <TableCell className="text-center">
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${config.bg} ${config.color}`}>
                          <StatusIcon className="h-3 w-3" />
                          {config.label}
                        </span>
                      </TableCell>
                      <TableCell className="text-sm text-slate-500">
                        {new Date(order.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                      </TableCell>
                      <TableCell className="text-right">
                        {nextStatus ? (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => statusMutation.mutate({ id: order.id, status: nextStatus })}
                            disabled={statusMutation.isPending && (statusMutation.variables as any)?.id === order.id}
                            className="text-xs border-slate-200 h-7"
                          >
                            {statusMutation.isPending && (statusMutation.variables as any)?.id === order.id ? (
                              <Loader2 className="h-3 w-3 animate-spin" />
                            ) : (
                              <>Mark {nextStatus.charAt(0).toUpperCase() + nextStatus.slice(1)}</>
                            )}
                          </Button>
                        ) : status === "delivered" ? (
                          <span className="text-xs text-emerald-600 font-medium">✓ Complete</span>
                        ) : status === "cancelled" ? (
                          <span className="text-xs text-red-500 font-medium">Cancelled</span>
                        ) : null}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
