"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import { Users, CreditCard, LogOut } from "lucide-react";
import { authClient } from "@/lib/auth/client";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";

const menuItems = [
  { href: "/users", label: "用户管理", icon: Users },
  { href: "/billing", label: "账单概览", icon: CreditCard },
];

export function AdminSidebar() {
  const pathname = usePathname();
  const router = useRouter();

  async function handleLogout() {
    await authClient.signOut();
    router.push("/login");
  }

  return (
    <aside className="flex w-56 flex-col border-r border-neutral-800 bg-neutral-900/50">
      <div className="flex h-14 items-center gap-2 border-b border-neutral-800 px-4">
        <div className="flex h-6 w-6 items-center justify-center rounded bg-white/10">
          <span className="text-xs font-bold text-white">C</span>
        </div>
        <span className="text-sm font-semibold text-white">管理后台</span>
      </div>

      <nav className="flex-1 space-y-1 p-3">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const active = pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors",
                active
                  ? "bg-white/10 text-white"
                  : "text-neutral-400 hover:text-white hover:bg-white/5",
              )}
            >
              <Icon className="h-4 w-4" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-neutral-800 p-3">
        <button
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-neutral-400 transition-colors hover:text-red-400 hover:bg-red-500/5"
        >
          <LogOut className="h-4 w-4" />
          退出登录
        </button>
      </div>
    </aside>
  );
}
