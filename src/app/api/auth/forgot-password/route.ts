import { NextResponse } from "next/server";
import crypto from "node:crypto";
import { z } from "zod";
import { db } from "@/lib/db";
import { checkRateLimitAsync, rateLimitResponse } from "@/lib/rate-limit";
import { sendPasswordResetEmail } from "@/lib/email";

const schema = z.object({
  email: z.string().trim().email("Enter a valid email address"),
});

export async function POST(req: Request) {
  const rl = await checkRateLimitAsync(req, {
    bucket: "auth-forgot",
    limit: 5,
    windowMs: 10 * 60_000,
  });
  if (!rl.allowed) return rateLimitResponse(rl);

  try {
    const body = await req.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid email" },
        { status: 400 }
      );
    }

    const email = parsed.data.email.toLowerCase();
    const user = await db.user.findUnique({ where: { email } });

    if (!user || !user.passwordHash) {
      // Return generic success to prevent user enumeration
      return NextResponse.json({
        ok: true,
        message:
          "If an account with password sign-in exists for that email, a reset link has been generated.",
      });
    }

    const rawToken = crypto.randomBytes(32).toString("hex");
    const tokenHash = crypto.createHash("sha256").update(rawToken).digest("hex");
    const expires = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

    await db.user.update({
      where: { id: user.id },
      data: {
        resetToken: tokenHash,
        resetTokenExpires: expires,
      },
    });

    const resetUrl = `/auth/reset-password?token=${rawToken}`;
    const baseUrl =
      process.env.AUTH_URL?.replace(/\/$/, "") || "http://localhost:3000";
    const absoluteResetUrl = `${baseUrl}${resetUrl}`;
    const isDev = process.env.NODE_ENV !== "production";

    const mailResult = await sendPasswordResetEmail(email, absoluteResetUrl);

    return NextResponse.json({
      ok: true,
      message:
        "If an account with password sign-in exists for that email, a reset link has been sent.",
      ...(isDev && !mailResult.sent ? { devResetUrl: resetUrl } : {}),
    });
  } catch (error) {
    console.error("Forgot password error:", error);
    return NextResponse.json(
      { error: "Unable to process password reset request." },
      { status: 500 }
    );
  }
}
