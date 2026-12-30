"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  Boxes,
  FileSpreadsheet,
  FolderTree,
  Image as ImageIcon,
  Layers,
  LayoutDashboard,
  MessageSquare,
  PackageCheck,
  RotateCcw,
  ShieldCheck,
  ShoppingBag,
  Users,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { hasRoleAccess, ROLES, type AppRole } from "@/lib/permissions";

interface NavLinkItem {
  href: string;
  label: string;
  icon: typeof LayoutDashboard;
  roles: readonly AppRole[];
}

const ADMIN_NAV_ITEMS: NavLinkItem[] = [
  {
    href: "/admin",
    label: "Dashboard",
    icon: LayoutDashboard,
    roles: [ROLES.ORDER_STAFF, ROLES.MANAGER, ROLES.SUPER_ADMIN],
  },
  {
    href: "/admin/orders",
    label: "Orders",
    icon: PackageCheck,
    roles: [ROLES.ORDER_STAFF, ROLES.MANAGER, ROLES.SUPER_ADMIN],
  },
  {
    href: "/admin/returns",
    label: "Returns",
    icon: RotateCcw,
    roles: [ROLES.ORDER_STAFF, ROLES.MANAGER, ROLES.SUPER_ADMIN],
  },
  {
    href: "/admin/customers",
    label: "Customers",
    icon: Users,
    roles: [ROLES.ORDER_STAFF, ROLES.MANAGER, ROLES.SUPER_ADMIN],
  },
  {
    href: "/admin/reports",
    label: "Sales & VAT",
    icon: BarChart3,
    roles: [ROLES.MANAGER, ROLES.SUPER_ADMIN],
  },
  {
    href: "/admin/categories",
    label: "Categories",
    icon: FolderTree,
    roles: [ROLES.MANAGER, ROLES.SUPER_ADMIN],
  },
  {
    href: "/admin/collections",
    label: "Collections",
    icon: Layers,
    roles: [ROLES.MANAGER, ROLES.SUPER_ADMIN],
  },
  {
    href: "/admin/products",
    label: "Products",
    icon: ShoppingBag,
    roles: [ROLES.MANAGER, ROLES.SUPER_ADMIN],
  },
  {
    href: "/admin/stock",
    label: "Stock",
    icon: Boxes,
    roles: [ROLES.ORDER_STAFF, ROLES.MANAGER, ROLES.SUPER_ADMIN],
  },
  {
    href: "/admin/import",
    label: "Bulk CSV",
    icon: FileSpreadsheet,
    roles: [ROLES.MANAGER, ROLES.SUPER_ADMIN],
  },
  {
    href: "/admin/banners",
    label: "Banners",
    icon: ImageIcon,
    roles: [ROLES.MANAGER, ROLES.SUPER_ADMIN],
  },
  {
    href: "/admin/reviews",
    label: "Reviews",
    icon: MessageSquare,
    roles: [ROLES.MANAGER, ROLES.SUPER_ADMIN],
  },
  {
    href: "/admin/roles",
    label: "Staff Roles",
    icon: ShieldCheck,
    roles: [ROLES.SUPER_ADMIN],
  },
];

export function AdminNav({ role }: { role: AppRole }) {
  const pathname = usePathname();
  const visible = ADMIN_NAV_ITEMS.filter((item) =>
    hasRoleAccess(role, item.roles),
  );

  return (
    <nav
      className="flex flex-wrap gap-1 lg:flex-col lg:gap-1"
      aria-label="Admin navigation"
    >
      {visible.map((item) => {
        const Icon = item.icon;
        const active =
          item.href === "/admin"
            ? pathname === "/admin"
            : pathname.startsWith(item.href);

        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "inline-flex items-center gap-2.5 rounded-sm px-3 py-2 text-sm font-medium transition-colors",
              active
                ? "bg-espresso text-warm-white"
                : "text-espresso-soft hover:bg-sand hover:text-espresso",
            )}
          >
            <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
