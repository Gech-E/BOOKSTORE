"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import { useAuthStore } from "@/store/auth-store";
import { BookOpen, User, LogOut, LayoutDashboard, Settings, ShoppingBag, Heart, Users, Database } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, logout, token } = useAuthStore();
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
    if (!token || !user) {
      router.push("/login");
    }
  }, [token, user, router]);

  if (!isMounted || !user) {
    return null; // Or a loading spinner
  }

  const userLinks = [
    { name: "Overview", href: "/dashboard", icon: LayoutDashboard },
    { name: "My Orders", href: "/dashboard/orders", icon: ShoppingBag },
    { name: "Wishlist", href: "/dashboard/wishlist", icon: Heart },
    { name: "Settings", href: "/dashboard/settings", icon: Settings },
  ];

  const adminLinks = [
    { name: "Analytics", href: "/admin", icon: LayoutDashboard },
    { name: "Manage Books", href: "/admin/books", icon: BookOpen },
    { name: "Users", href: "/admin/users", icon: Users },
    { name: "Categories", href: "/admin/categories", icon: Database },
  ];

  const links = pathname.startsWith("/admin") && user.role === "admin" ? adminLinks : userLinks;

  const handleLogout = () => {
    logout();
    router.push("/");
  };

  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* Sidebar */}
      <aside className="w-64 border-r bg-white hidden md:block shrink-0 fixed h-full z-10">
        <div className="h-16 flex items-center px-6 border-b">
          <Link href="/" className="flex items-center gap-2">
            <div className="bg-gradient-to-br from-blue-600 to-emerald-500 text-white p-1 rounded-md">
              <BookOpen className="h-4 w-4" />
            </div>
            <span className="font-bold tracking-tight">NexusBooks</span>
          </Link>
        </div>
        <div className="p-4 flex flex-col h-[calc(100vh-4rem)]">
          <div className="mb-8 px-2">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
              {pathname.startsWith("/admin") ? "Admin Panel" : "My Account"}
            </p>
            <nav className="space-y-1">
              {links.map((link) => {
                const Icon = link.icon;
                const isActive = pathname === link.href;
                return (
                  <Link
                    key={link.name}
                    href={link.href}
                    className={cn(
                      "flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors",
                      isActive
                        ? "bg-blue-50 text-blue-700"
                        : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                    )}
                  >
                    <Icon className={cn("h-4 w-4", isActive ? "text-blue-700" : "text-slate-400")} />
                    {link.name}
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="mt-auto px-2">
            <Button
              variant="ghost"
              className="w-full justify-start text-red-600 hover:text-red-700 hover:bg-red-50"
              onClick={handleLogout}
            >
              <LogOut className="mr-3 h-4 w-4" />
              Log out
            </Button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 md:pl-64 flex flex-col">
        <header className="h-16 border-b bg-white/95 backdrop-blur flex items-center px-6 sticky top-0 z-10">
          <h1 className="text-lg font-semibold capitalize text-slate-800">
            {pathname.split("/").pop() === "dashboard" || pathname.split("/").pop() === "admin" 
              ? "Overview" 
              : pathname.split("/").pop()?.replace("-", " ")}
          </h1>
          <div className="ml-auto flex items-center gap-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-bold text-sm">
                {user.name.charAt(0).toUpperCase()}
              </div>
              <span className="text-sm font-medium text-slate-700 hidden sm:block">{user.name}</span>
            </div>
          </div>
        </header>
        <div className="p-6 flex-1">
          {children}
        </div>
      </main>
    </div>
  );
}
