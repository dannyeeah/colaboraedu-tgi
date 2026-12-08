"use server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { requireSuperAdmin } from "./require-superadmin";
import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { isUserSuspended } from "@/lib/user-suspension";

export async function setUserRole(userId: string) {
  const session = await requireSuperAdmin();

  if (!userId) {
    throw new Error("Usuário inválido.");
  }

  if (session.user.id === userId) {
    throw new Error(
      "Você não pode alterar seu próprio perfil."
    );
  }

  const targetUser = await prisma.user.findUnique({
    where: {
      id: userId,
    },
    select: {
      id: true,
      role: true,
      banExpires: true,
      banned: true,
    },
  });

  if (!targetUser) {
    throw new Error("Usuário não encontrado.");
  }

  if (targetUser.role === "superadmin") {
    throw new Error(
      "O perfil de um superadministrador é protegido."
    );
  }

  if (isUserSuspended(targetUser)) {
    throw new Error(
      "Não é possível promover um usuário banido."
    );
  }

  if (targetUser.role !== "user") {
    throw new Error(
      "Somente estudantes podem ser promovidos a professores."
    );
  }

  const updated = await prisma.user.updateMany({
  where: {
    id: targetUser.id,
    role: "user",
    banned: targetUser.banned,
    banExpires: targetUser.banExpires,
  },
  data: {
    role: "admin",
  },
});

if (updated.count !== 1) {
  throw new Error(
    "Não foi possível promover o usuário."
  );
}

  revalidatePath("/admin/users");
}