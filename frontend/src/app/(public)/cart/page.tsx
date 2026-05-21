"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ShoppingCart, Trash2, Plus, Minus, BookOpen, ArrowLeft, ArrowRight, ShieldCheck, Truck, Tag, Loader2, CheckCircle2 } from "lucide-react";
import { useCartStore } from "@/store/cart-store";
import { useAuthStore } from "@/store/auth-store";
import { useToastStore } from "@/components/toaster";

export default function CartPage() {
  const { user } = useAuthStore();
  const { cart, isLoading, loadCart, updateQuantity, removeItem, checkout } = useCartStore();
  const { addToast } = useToastStore();
  const router = useRouter();
  const [coupon, setCoupon] = useState("");
  const [checkingOut, setCheckingOut] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    if (user) {
      loadCart();
    }
  }, [user, loadCart]);

  const items = cart?.items || [];
  const subtotal = items.reduce((sum, item) => sum + (item.book?.price || 0) * item.quantity, 0);
  const shipping = subtotal > 50 ? 0 : 4.99;
  const total = subtotal + shipping;

  const handleCheckout = async () => {
    setCheckingOut(true);
    try {
      const order = await checkout(coupon || undefined);
      addToast({ type: "success", message: `Order #${order.id} placed successfully!` });
      router.push("/dashboard/orders");
    } catch (err: any) {
      addToast({ type: "error", message: err.message || "Checkout failed" });
    } finally {
      setCheckingOut(false);
    }
  };

  if (!mounted) return null;

  if (!user) {
    return (
      <div className="container py-20 px-4 mx-auto max-w-5xl text-center">
        <div className="w-24 h-24 rounded-full bg-slate-100 flex items-center justify-center mx-auto mb-5">
          <ShoppingCart className="h-12 w-12 text-slate-300" />
        </div>
        <h2 className="text-2xl font-bold text-slate-900 mb-2">Please log in</h2>
        <p className="text-slate-500 mb-6">Log in to view your shopping cart</p>
        <Link href="/login">
          <Button className="bg-slate-900 hover:bg-slate-800 text-white h-12 px-8">Log In</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="container py-8 px-4 md:px-6 mx-auto max-w-5xl">
      <div className="mb-8">
        <Link href="/books" className="inline-flex items-center text-sm font-medium text-slate-500 hover:text-slate-900 transition-colors mb-4">
          <ArrowLeft className="mr-2 h-4 w-4" /> Continue Shopping
        </Link>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">Shopping Cart</h1>
        <p className="text-slate-500 mt-1">{items.length} item{items.length !== 1 ? "s" : ""} in your cart</p>
      </div>

      {items.length === 0 ? (
        <Card className="border-slate-200 bg-white">
          <CardContent className="flex flex-col items-center justify-center py-20">
            <div className="w-24 h-24 rounded-full bg-slate-100 flex items-center justify-center mb-5">
              <ShoppingCart className="h-12 w-12 text-slate-300" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 mb-2">Your cart is empty</h3>
            <p className="text-slate-500 mb-6 text-center max-w-sm">Looks like you haven&apos;t added any books yet. Browse our collection to find your next read!</p>
            <Link href="/books">
              <Button className="bg-gradient-to-r from-blue-500 to-emerald-500 hover:from-blue-600 hover:to-emerald-600 text-white border-0 h-12 px-8 text-base shadow-md">
                Explore Books
              </Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-4">
            {items.map((item) => (
              <Card key={item.id} className="border-slate-200 bg-white overflow-hidden group">
                <CardContent className="p-0">
                  <div className="flex items-center gap-4 p-4">
                    {/* Book thumbnail */}
                    <div className="w-20 h-28 rounded-lg bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center flex-shrink-0">
                      <BookOpen className="h-8 w-8 text-slate-300" />
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <Link href={`/books/${item.book_id}`}>
                        <h3 className="font-semibold text-slate-900 hover:text-blue-600 transition-colors line-clamp-1">
                          {item.book?.title || "Book"}
                        </h3>
                      </Link>
                      <p className="text-sm text-slate-500 mt-0.5">{item.book?.author || ""}</p>
                      <p className="text-lg font-bold text-slate-900 mt-2">${(item.book?.price || 0).toFixed(2)}</p>
                    </div>

                    {/* Quantity */}
                    <div className="flex items-center gap-0 border border-slate-200 rounded-lg overflow-hidden">
                      <button
                        onClick={() => {
                          if (item.quantity > 1) updateQuantity(item.id, item.quantity - 1);
                        }}
                        className="w-9 h-9 flex items-center justify-center text-slate-500 hover:bg-slate-100 transition-colors"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="w-10 text-center font-semibold text-slate-900 text-sm">{item.quantity}</span>
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        className="w-9 h-9 flex items-center justify-center text-slate-500 hover:bg-slate-100 transition-colors"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    {/* Subtotal & Remove */}
                    <div className="text-right flex-shrink-0">
                      <p className="font-bold text-slate-900">${((item.book?.price || 0) * item.quantity).toFixed(2)}</p>
                      <button
                        onClick={() => removeItem(item.id)}
                        className="text-xs text-slate-400 hover:text-red-500 transition-colors mt-1 flex items-center gap-1 ml-auto"
                      >
                        <Trash2 className="h-3 w-3" /> Remove
                      </button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <Card className="border-slate-200 bg-white sticky top-24">
              <CardContent className="p-6 space-y-5">
                <h3 className="font-bold text-lg text-slate-900">Order Summary</h3>

                {/* Coupon */}
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Tag className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
                    <Input
                      placeholder="Coupon code"
                      value={coupon}
                      onChange={(e) => setCoupon(e.target.value)}
                      className="pl-9 h-10 bg-slate-50 border-slate-200 text-sm"
                    />
                  </div>
                  <Button
                    variant="outline"
                    className="h-10 border-slate-200 text-slate-700 hover:bg-slate-50 text-sm px-4"
                    onClick={() => {
                      if (coupon.trim()) addToast({ type: "info", message: "Coupon will be applied at checkout" });
                    }}
                  >
                    Apply
                  </Button>
                </div>

                {/* Price breakdown */}
                <div className="space-y-3 pt-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-500">Subtotal</span>
                    <span className="font-medium text-slate-900">${subtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-500">Shipping</span>
                    <span className="font-medium text-slate-900">
                      {shipping === 0 ? (
                        <span className="text-emerald-600">Free</span>
                      ) : (
                        `$${shipping.toFixed(2)}`
                      )}
                    </span>
                  </div>
                  <div className="border-t border-slate-100 pt-3 flex justify-between">
                    <span className="font-bold text-slate-900">Total</span>
                    <span className="font-bold text-xl text-slate-900">${total.toFixed(2)}</span>
                  </div>
                </div>

                <Button
                  onClick={handleCheckout}
                  disabled={checkingOut || items.length === 0}
                  className="w-full h-12 bg-gradient-to-r from-blue-500 to-emerald-500 hover:from-blue-600 hover:to-emerald-600 text-white border-0 text-base font-semibold shadow-md"
                >
                  {checkingOut ? (
                    <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Processing...</>
                  ) : (
                    <>Checkout <ArrowRight className="ml-2 h-4 w-4" /></>
                  )}
                </Button>

                {/* Trust badges */}
                <div className="grid grid-cols-2 gap-3 pt-2">
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <ShieldCheck className="h-4 w-4 text-emerald-500" />
                    <span>Secure Checkout</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <Truck className="h-4 w-4 text-blue-500" />
                    <span>Free over $50</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
