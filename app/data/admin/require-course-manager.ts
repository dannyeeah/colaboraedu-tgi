
import "server-only";

import { requireUser } from "@/app/data/user/require-user";
import { redirect } from "next/navigation";

export async function requireCourseManager() {
  const session = await requireUser();

  const isAdmin =
    session.user.role === "admin" ||
    session.user.role === "superadmin";

  const isVideoCreator =
    session.user.videoCreator === true;

  // Permitir somente administradores,
  // professores e criadores de conteúdo
  if (!isAdmin && !isVideoCreator) {
    redirect("/not-admin");
  }

  return session;
}
