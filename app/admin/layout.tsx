import { AppSidebar } from "@/components/sidebar/app-sidebar";
import { SiteHeader } from "@/components/sidebar/site-header";

import {
  SidebarInset,
  SidebarProvider,
} from "@/components/ui/sidebar";

import { ReactNode } from "react";
import { requireCourseManager } from "@/app/data/admin/require-course-manager";
import { prisma } from "@/lib/db";

export default async function AdminLayout({
  children,
}: {
  children: ReactNode;
}) {
  const session = await requireCourseManager();

  const isSuperAdmin =
    session.user.role === "superadmin";

  const isVideoCreatorOnly =
    session.user.role === "user" &&
    session.user.videoCreator === true;

  const pendingReportsCount = isSuperAdmin
    ? await prisma.report.count({
        where: {
          status: "Pending",
        },
      })
    : 0;

  return (
    <SidebarProvider
      style={
        {
          "--sidebar-width": "calc(var(--spacing) * 72)",
          "--header-height": "calc(var(--spacing) * 12)",
        } as React.CSSProperties
      }
    >
      <AppSidebar
        variant="inset"
        isSuperAdmin={isSuperAdmin}
        isVideoCreatorOnly={isVideoCreatorOnly}
        pendingReportsCount={pendingReportsCount}
      />

      <SidebarInset>
        <SiteHeader />

        <div className="flex flex-1 flex-col">
          <div className="@container/main flex flex-1 flex-col gap-2">
            <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6 px-4 lg:px-6">
              {children}
            </div>
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}