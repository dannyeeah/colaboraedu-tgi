
import "server-only";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

export async function requireUser() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  // Impedir acesso sem autenticação
  if (!session) {
    redirect("/login");
  }

  // Consultar a situação atual do usuário
  const user = await prisma.user.findUnique({
    where: {
      id: session.user.id,
    },
    select: {
      role: true,
      banned: true,
      banReason: true,
      banExpires: true,
      videoCreator: true,
    },
  });

  // Impedir acesso de contas inexistentes
  if (!user) {
    redirect("/login");
  }

  // Verificar se a suspensão ainda está ativa
  const isBanned =
    user.banned === true &&
    (
      user.banExpires === null ||
      user.banExpires.getTime() > Date.now()
    );

  // Impedir acesso de usuários suspensos
  if (isBanned) {
    redirect("/login");
  }

  // Retornar sessão com permissões atualizadas
  return {
    ...session,
    user: {
      ...session.user,
      role: user.role,
      banned: isBanned,
      banReason: isBanned ? user.banReason : null,
      banExpires: isBanned ? user.banExpires : null,
      videoCreator: user.videoCreator,
    },
  };
}
