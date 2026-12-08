
import "server-only";

import { requireUser } from "@/app/data/user/require-user";
import { redirect } from "next/navigation";

export async function requireAdmin() {
  const session = await requireUser();

  // Permitir somente professores e superadministradores
  if (
    session.user.role !== "admin" &&
    session.user.role !== "superadmin"
  ) {
    redirect("/not-admin");
  }

  return {
    user: {
      ...session.user,
    },
  };
}
