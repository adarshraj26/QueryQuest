/**
 * Lightweight transactional email helper using Resend REST API (zero extra deps).
 * Configure `RESEND_API_KEY` and `EMAIL_FROM` in production.
 */
export async function sendPasswordResetEmail(
  toEmail: string,
  resetUrl: string
): Promise<{ sent: boolean; provider: "resend" | "none" }> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM || "QueryQuest <no-reply@queryquest.dev>";

  if (!apiKey) {
    if (process.env.NODE_ENV === "production") {
      console.warn(
        "[email] RESEND_API_KEY is not configured; password reset email was not dispatched."
      );
    }
    return { sent: false, provider: "none" };
  }

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [toEmail],
        subject: "Reset your QueryQuest password",
        html: `
          <div style="font-family: Inter, Arial, sans-serif; max-width: 520px; margin: 0 auto; padding: 24px; background: #0B0D12; color: #F3F5F9; border-radius: 12px;">
            <h2 style="margin: 0 0 12px;">QueryQuest Password Reset</h2>
            <p style="color: #9AA4B8; line-height: 1.5;">
              We received a request to reset your password. This link expires in <strong>1 hour</strong>.
            </p>
            <p style="margin: 24px 0;">
              <a href="${resetUrl}" style="display: inline-block; padding: 12px 20px; background: #8B5CF6; color: #ffffff; text-decoration: none; border-radius: 8px; font-weight: 600;">
                Reset Password
              </a>
            </p>
            <p style="color: #687389; font-size: 12px;">
              If you did not request this, you can safely ignore this email.
            </p>
          </div>
        `,
      }),
    });

    if (!res.ok) {
      const txt = await res.text().catch(() => "");
      console.error("[email] Resend API error:", res.status, txt);
      return { sent: false, provider: "resend" };
    }

    return { sent: true, provider: "resend" };
  } catch (err) {
    console.error("[email] Failed to send reset email:", err);
    return { sent: false, provider: "resend" };
  }
}
