import NextAuth, { CredentialsSignin } from "next-auth";
import type { NextAuthConfig } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import { PrismaAdapter } from "@auth/prisma-adapter";
import bcrypt from "bcryptjs";
import { db } from "@/lib/db";
import type { UserRole } from "@prisma/client";

export const isGoogleAuthConfigured = Boolean(
  process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
);

function isAdminEmail(email?: string | null): boolean {
  if (!email) return false;
  const adminEmails = (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  return adminEmails.includes(email.toLowerCase());
}

export async function ensureUserProvisioned(userId: string, email?: string | null) {
  const existingUser = await db.user.findUnique({
    where: { id: userId },
    select: { id: true },
  });
  if (!existingUser) {
    return;
  }

  const existingProfile = await db.userProfile.findUnique({ where: { userId } });
  if (!existingProfile) {
    await db.userProfile.create({
      data: {
        userId,
        currentLevel: 1,
        totalXp: 0,
      },
    });
  }
  const existingStreak = await db.userStreak.findUnique({ where: { userId } });
  if (!existingStreak) {
    await db.userStreak.create({
      data: {
        userId,
        currentStreak: 0,
        longestStreak: 0,
      },
    });
  }
  if (isAdminEmail(email)) {
    await db.user.update({
      where: { id: userId },
      data: { role: "ADMIN" },
    });
  }
}

class DatabaseUnavailableAuthError extends CredentialsSignin {
  code = "db_unavailable";
}

const providers: NextAuthConfig["providers"] = [
  Credentials({
    name: "Email & Password",
    credentials: {
      email: { label: "Email", type: "email" },
      password: { label: "Password", type: "password" },
    },
    async authorize(credentials) {
      const email =
        typeof credentials?.email === "string"
          ? credentials.email.trim().toLowerCase()
          : "";
      const password =
        typeof credentials?.password === "string" ? credentials.password : "";

      if (!email || !password) return null;

      try {
        const user = await db.user.findUnique({ where: { email } });
        if (!user || !user.passwordHash) return null;

        const valid = await bcrypt.compare(password, user.passwordHash);
        if (!valid) return null;

        await ensureUserProvisioned(user.id, user.email);

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          image: user.image,
          role: user.role,
        };
      } catch (err) {
        console.error("[auth] Database error during sign-in:", err);
        throw new DatabaseUnavailableAuthError();
      }
    },
  }),
];

if (isGoogleAuthConfigured) {
  providers.push(
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
      allowDangerousEmailAccountLinking: true,
    })
  );
}

function resolveAuthSecret(): string {
  const secret = process.env.AUTH_SECRET;
  if (secret && secret.length >= 16) {
    return secret;
  }
  if (process.env.NODE_ENV === "production") {
    throw new Error(
      "FATAL: AUTH_SECRET environment variable must be set (>= 16 chars) in production."
    );
  }
  return "queryquest-dev-fallback-secret-change-me";
}

export const authConfig: NextAuthConfig = {
  adapter: PrismaAdapter(db),
  session: { strategy: "jwt" },
  trustHost: true,
  secret: resolveAuthSecret(),
  pages: {
    signIn: "/auth/signin",
  },
  providers,
  callbacks: {
    async signIn({ user }) {
      if (user?.id) {
        await ensureUserProvisioned(user.id, user.email);
      }
      return true;
    },
    async jwt({ token, user }) {
      if (user?.id) {
        token.id = user.id;
        const dbUser = await db.user.findUnique({
          where: { id: user.id },
          select: { role: true, name: true },
        });
        token.role = (dbUser?.role ?? user.role ?? "USER") as UserRole;
        if (dbUser?.name) token.name = dbUser.name;
      } else if (typeof token.id === "string" && !token.role) {
        const dbUser = await db.user.findUnique({
          where: { id: token.id },
          select: { role: true },
        });
        token.role = (dbUser?.role ?? "USER") as UserRole;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user && typeof token.id === "string") {
        session.user.id = token.id;
        session.user.role = (token.role ?? "USER") as UserRole;
      }
      return session;
    },
  },
  events: {
    async createUser({ user }) {
      if (user.id) {
        await ensureUserProvisioned(user.id, user.email);
      }
    },
  },
};

export const { handlers, auth, signIn, signOut } = NextAuth(authConfig);
