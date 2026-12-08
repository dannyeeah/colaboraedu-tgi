
"use client";

import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";

import { CirclePlusIcon } from "lucide-react";
import Link from "next/link";

export function NavMain({
  items,
}: {
  items: {
    title: string;
    url: string;
    icon?: React.ReactNode;
    badge?: number;
  }[];
}) {
  return (
    <SidebarGroup>
      <SidebarGroupContent className="flex flex-col gap-2">
        <SidebarMenu>
          <SidebarMenuItem className="flex items-center gap-2">
            <SidebarMenuButton
              asChild
              tooltip="Criar Curso"
              className="min-w-8 bg-primary text-primary-foreground duration-200 ease-linear hover:bg-primary/90 hover:text-primary-foreground active:bg-primary/90 active:text-primary-foreground"
            >
              <Link href="/admin/courses/create">
                <CirclePlusIcon />
                <span>Criar Curso</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>

        <SidebarMenu>
          {items.map((item) => (
            <SidebarMenuItem key={item.title}>
              <SidebarMenuButton
                tooltip={
                  item.badge && item.badge > 0
                    ? `${item.title} (${item.badge} pendentes)`
                    : item.title
                }
                asChild
              >
                <Link href={item.url}>
                  {item.icon}

                  <span>{item.title}</span>

                  {typeof item.badge === "number" &&
                    item.badge > 0 && (
                      <span
                        className="ml-auto flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-destructive px-1.5 text-[10px] font-semibold text-white group-data-[collapsible=icon]:hidden"
                        aria-label={`${item.badge} denúncias pendentes`}
                      >
                        {item.badge > 99
                          ? "99+"
                          : item.badge}
                      </span>
                    )}
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  );
}
