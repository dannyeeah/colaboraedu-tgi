import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { prisma } from "./db";
import { env } from "./env";
import { admin, emailOTP } from "better-auth/plugins";
import { resend } from "./resend";
import { ac, student, teacher, superadmin } from "./permissions";

export const auth = betterAuth({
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

  plugins: [
    emailOTP({
      async sendVerificationOTP({ email, otp }) {
        await resend.emails.send({
          from: "ColaboraEdu <onboarding@resend.dev>",
          to: [email],
          subject: "ColaboraEdu - Código de verificação",
          html: `
            <h2>ColaboraEdu</h2>

            <p>Olá!</p>

            <p>Seu código de verificação é:</p>

            <h1>${otp}</h1>

            <p>Utilize este código para continuar sua autenticação na plataforma.</p>

            <p>Por segurança, não compartilhe este código com outras pessoas.</p>

            <p>Se você não solicitou este código, ignore este e-mail.</p>

            <p>Atenciosamente,<br>Equipe ColaboraEdu</p>
          `,
        });
      },
    }),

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