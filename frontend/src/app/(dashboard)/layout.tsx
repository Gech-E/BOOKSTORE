"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import { useAuthStore } from "@/store/auth-store";
import { BookOpen, User, LogOut, LayoutDashboard, Settings, ShoppingBag, Heart, Users, Database, Package } from "lucide-react";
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
    return null;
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
    { name: "Orders", href: "/admin/orders", icon: Package },
    { name: "Users", href: "/admin/users", icon: Users },
    { name: "Categories", href: "/admin/categories", icon: Database },
  ];

  const isAdminSection = pathname.startsWith("/admin");
  const links = isAdminSection && user.role === "admin" ? adminLinks : userLinks;

  const handleLogout = () => {
    logout();
    router.push("/");
  };

  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* Sidebar */}
      <aside className="w-64 border-r border-slate-200 bg-white hidden md:block shrink-0 fixed h-full z-10">
        <div className="h-16 flex items-center px-6 border-b border-slate-100">
          <Link href="/" className="flex items-center gap-2 group">
            <div className="bg-gradient-to-br from-blue-600 to-emerald-500 text-white p-1.5 rounded-lg shadow-md group-hover:shadow-lg transition-shadow">
              <BookOpen className="h-4 w-4" />
            </div>
            <span className="font-bold tracking-tight text-slate-900">NexusBooks</span>
          </Link>
        </div>
        <div className="p-4 flex flex-col h-[calc(100vh-4rem)]">
          {/* Navigation section label */}
          <div className="mb-2 px-3">
            <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-[0.15em]">
              {isAdminSection ? "Admin Panel" : "My Account"}
            </p>
          </div>
          <nav className="space-y-0.5">
            {links.map((link) => {
              const Icon = link.icon;
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.name}
                  href={link.href}
                  className={cn(
                    "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150",
                    isActive
                      ? "bg-gradient-to-r from-blue-50 to-emerald-50 text-blue-700 border border-blue-100/60"
                      : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                  )}
                >
                  <Icon className={cn("h-4 w-4", isActive ? "text-blue-600" : "text-slate-400")} />
                  {link.name}
                </Link>
              );
            })}
          </nav>

          {/* Switch between user/admin */}
          {user.role === "admin" && (
            <div className="mt-6 mb-2 px-3">
              <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-[0.15em] mb-2">
                Switch View
              </p>
              <Link
                href={isAdminSection ? "/dashboard" : "/admin"}
                className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-slate-500 hover:bg-slate-50 hover:text-slate-900 transition-colors border border-dashed border-slate-200"
              >
                {isAdminSection ? (
                  <>
                    <User className="h-4 w-4 text-slate-400" />
                    User Dashboard
                  </>
                ) : (
                  <>
                    <LayoutDashboard className="h-4 w-4 text-slate-400" />
                    Admin Panel
                  </>
                )}
              </Link>
            </div>
          )}

          <div className="mt-auto">
            {/* User info */}
            <div className="px-3 py-3 mb-2 rounded-lg bg-slate-50 border border-slate-100">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-500 to-emerald-500 flex items-center justify-center text-white font-bold text-sm shadow-md">
                  {user.name.charAt(0).toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-slate-900 truncate">{user.name}</p>
                  <p className="text-xs text-slate-500 truncate">{user.email}</p>
                </div>
              </div>
            </div>
            <Button
              variant="ghost"
              className="w-full justify-start text-red-500 hover:text-red-600 hover:bg-red-50 transition-colors"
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
        <header className="h-14 border-b border-slate-100 bg-white/80 backdrop-blur-lg flex items-center px-6 sticky top-0 z-10">
          <div className="flex items-center gap-2 text-sm">
            <Link href="/" className="text-slate-400 hover:text-slate-600 transition-colors">Home</Link>
            <span className="text-slate-300">/</span>
            <span className="font-medium text-slate-700 capitalize">
              {pathname.split("/").pop() === "dashboard" || pathname.split("/").pop() === "admin" 
                ? "Overview" 
                : pathname.split("/").pop()?.replace("-", " ")}
            </span>
          </div>
          <div className="ml-auto flex items-center gap-3">
            <Link href="/books" className="text-sm text-slate-500 hover:text-slate-700 transition-colors font-medium">
              Browse Books
            </Link>
          </div>
        </header>
        <div className="p-6 flex-1">
          {children}
        </div>
      </main>
    </div>
  );
}
