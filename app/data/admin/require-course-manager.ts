import "server-only";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

export async function requireCourseManager() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/login");
  }

  const user = await prisma.user.findUnique({
    where: {
      id: session.user.id,
    },
    select: {
      role: true,
      banned: true,
      videoCreator: true,
    },
  });

  if (!user || user.banned) {
    redirect("/login");
  }

  const isAdmin =
    user.role === "admin" || user.role === "superadmin";

  if (!isAdmin && !user.videoCreator) {
    redirect("/not-admin");
  }

  return {
    ...session,
    user: {
      ...session.user,
      role: user.role,
      videoCreator: user.videoCreator,
    },
  };
}
