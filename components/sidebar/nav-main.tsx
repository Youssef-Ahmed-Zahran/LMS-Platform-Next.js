"use client";

import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { cn } from "@/lib/utils";
import { CirclePlusIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const ACTIVE_TAB_CLASS =
  "bg-primary text-primary-foreground font-medium hover:bg-primary/90 hover:text-primary-foreground active:bg-primary/90 active:text-primary-foreground data-active:bg-primary data-active:text-primary-foreground";

function isNavItemActive(pathname: string, url: string): boolean {
  if (url === "/admin") {
    return pathname === "/admin";
  }
  if (url === "/admin/courses") {
    return (
      pathname === "/admin/courses" ||
      (pathname.startsWith("/admin/courses/") &&
        pathname !== "/admin/courses/create")
    );
  }
  return pathname === url || pathname.startsWith(`${url}/`);
}

type NavMainItem = {
  title: string;
  url: string;
  icon?: React.ReactNode;
};

function NavMainList({
  items,
  pathname,
}: {
  items: NavMainItem[];
  pathname: string;
}) {
  const isQuickCreateActive = pathname === "/admin/courses/create";

  return (
    <SidebarGroup>
      <SidebarGroupContent className="flex flex-col gap-2">
        <SidebarMenu>
          <SidebarMenuItem className="flex items-center gap-2">
            <SidebarMenuButton
              tooltip="Quick Create"
              isActive={isQuickCreateActive}
              className={cn(
                "min-w-8 duration-200 ease-linear",
                isQuickCreateActive && ACTIVE_TAB_CLASS
              )}
              render={<Link href="/admin/courses/create" prefetch={true} />}
            >
              <CirclePlusIcon />
              <span>Quick Create</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
        <SidebarMenu>
          {items.map((item) => {
            const active = pathname ? isNavItemActive(pathname, item.url) : false;
            return (
              <SidebarMenuItem key={item.title}>
                <SidebarMenuButton
                  tooltip={item.title}
                  isActive={active}
                  className={cn(
                    "duration-200 ease-linear",
                    active && ACTIVE_TAB_CLASS
                  )}
                  render={<Link href={item.url} prefetch={true} />}
                >
                  {item.icon}
                  <span>{item.title}</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            );
          })}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  );
}

export function NavMainFallback({ items }: { items: NavMainItem[] }) {
  return <NavMainList items={items} pathname="" />;
}

export function NavMain({ items }: { items: NavMainItem[] }) {
  const pathname = usePathname();
  return <NavMainList items={items} pathname={pathname} />;
}
