
import "server-only";

import { requireUser } from "@/app/data/user/require-user";
import { redirect } from "next/navigation";

export async function requireStudent() {
  const session = await requireUser();

  // Estudantes, professores e superadministradores
  // podem acessar os recursos estudantis.
  if (
    session.user.role !== "user" &&
    session.user.role !== "admin" &&
    session.user.role !== "superadmin"
  ) {
    redirect("/login");
  }

  return session;
}
