
import "server-only";

import { requireUser } from "@/app/data/user/require-user";
import { redirect } from "next/navigation";

export async function requireSuperAdmin() {
  const session = await requireUser();

  // Permitir acesso exclusivamente ao superadministrador
  if (session.user.role !== "superadmin") {
    redirect("/");
  }

  return session;
}
