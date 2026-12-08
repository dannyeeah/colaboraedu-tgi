
import "server-only";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { headers } from "next/headers";
import { isUserSuspended } from "@/lib/user-suspension";

export async function getActiveSession() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    return null;
  }

  const user = await prisma.user.findUnique({
    where: {
      id: session.user.id,
    },
    select: {
      banned: true,
      banExpires: true,
    },
  });

  if (!user || isUserSuspended(user)) {
    return null;
  }

  return session;
}
