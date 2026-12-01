"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useTransition } from "react";
import { MarketplaceIcon } from "@/components/marketplace-icon";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from "@/components/ui/sheet";

export function AdminNavigation({ superAdmin, mobile = false }: { superAdmin: boolean; mobile?: boolean }) {
  const pathname = usePathname();
  const items = [
    { href: "/admin", label: "Review queue", icon: "inbox" as const },
    { href: "/admin/history", label: "Staff history", icon: "history" as const },
    ...(superAdmin ? [{ href: "/admin/super", label: "Super Admin", icon: "settings" as const }] : []),
  ];
  return <nav aria-label="Staff navigation" className="admin-navigation">
    {items.map(item => {
      const active = item.href === "/admin" ? pathname === "/admin" || pathname.startsWith("/admin/orders/") : pathname === item.href;
      const link = <Link key={item.href} href={item.href} aria-current={active ? "page" : undefined} className={cn("admin-nav-link", active && "admin-nav-active")}>
        <MarketplaceIcon name={item.icon} /><span>{item.label}</span><MarketplaceIcon name="chevron" className="admin-nav-chevron" />
      </Link>;
      return mobile ? <SheetClose key={item.href} asChild>{link}</SheetClose> : link;
    })}
  </nav>;
}

export function AdminMobileNavigation({ superAdmin }: { superAdmin: boolean }) {
  return <Sheet>
    <SheetTrigger asChild><Button variant="outline">Staff menu</Button></SheetTrigger>
    <SheetContent>
      <div className="flex flex-col gap-1">
        <SheetTitle className="text-lg font-semibold">Staff console</SheetTitle>
        <SheetDescription className="text-sm text-muted-foreground">{superAdmin ? "Super Admin" : "Admin"} · Sepolia testnet</SheetDescription>
      </div>
      <AdminNavigation superAdmin={superAdmin} mobile />
    </SheetContent>
  </Sheet>;
}

export function RefreshButton() {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  return <Button type="button" variant="outline" disabled={pending} onClick={() => startTransition(() => router.refresh())}>
    <MarketplaceIcon name="refresh" data-icon="inline-start" />{pending ? "Refreshing…" : "Refresh"}
  </Button>;
}
