import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { prisma } from "./db";
import { env } from "./env";
import { admin } from "better-auth/plugins";
import { resend } from "./resend";
import { ac, student, teacher, superadmin } from "./permissions";

export const auth = betterAuth({
  trustedOrigins:
    process.env.NODE_ENV === "development" ? ["http://localhost:3000"] : [],

  user: {
    additionalFields: {
      bio: {
        type: "string",
        required: false,
        input: true,
      },
      videoCreator: {
        type: "boolean",
        required: false,
        defaultValue: false,
        input: true,
      },
    },
  },

  database: prismaAdapter(prisma, {
    provider: "postgresql",
  }),

  socialProviders: {
    github: {
      clientId: env.AUTH_GITHUB_CLIENT_ID,
      clientSecret: env.AUTH_GITHUB_SECRET,
    },
    google: {
      clientId: env.AUTH_GOOGLE_CLIENT_ID,
      clientSecret: env.AUTH_GOOGLE_SECRET,
    },
  },

  emailAndPassword: {
    enabled: true,
    minPasswordLength: 7,
    maxPasswordLength: 128,
    sendResetPassword: async ({ user, url }) => {
      const resetUrl = url.replace(/&/g, "&amp;").replace(/"/g, "&quot;");
      const { error } = await resend.emails.send({
        from: "ColaboraEdu <onboarding@resend.dev>",
        to: [user.email],
        subject: "ColaboraEdu - Redefinição de senha",
        html: `
          <h2>ColaboraEdu</h2>
          <p>Recebemos uma solicitação para redefinir sua senha.</p>
          <p><a href="${resetUrl}">Criar ou redefinir minha senha</a></p>
          <p>Se você não solicitou esta alteração, ignore este e-mail.</p>
        `,
      });

      if (error) {
        throw new Error(`Não foi possível enviar o e-mail de redefinição: ${error.message}`);
      }
    },
  },

  plugins: [
    admin({
      ac,
      defaultRole: "user",
      adminRoles: ["superadmin"],
      roles: {
        user: student,
        admin: teacher,
        superadmin: superadmin,
      },
    }),
  ],
});