import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import nodemailer from "nodemailer";
import { connectDB } from "@/lib/mongodb";
import UserModel from "@/models/User";
import {
  buildPasswordResetEmailHtml,
  resolveAppBaseUrl,
} from "@/lib/email";

export async function POST(req: NextRequest) {
  try {
    const { email } = (await req.json()) as { email?: string };

    if (!email || !email.trim()) {
      return NextResponse.json(
        { error: "Email is required. / ইমেইল প্রদান করা আবশ্যক।" },
        { status: 400 },
      );
    }

    const cleanEmail = email.trim().toLowerCase();
    await connectDB();

    const user = await UserModel.findOne({ email: cleanEmail });

    // Always respond with success to avoid email enumeration, but only process if user exists
    if (!user) {
      console.warn(
        `⚠️ [forgot-password] No account exists for: "${cleanEmail}". Email dispatch skipped.`,
      );
      return NextResponse.json({
        ok: true,
        message:
          "If an account exists with that email, a password reset link has been dispatched.",
      });
    }

    // Generate raw cryptographically secure token and hash it for DB storage
    const rawToken = crypto.randomBytes(32).toString("hex");
    const hashedToken = crypto
      .createHash("sha256")
      .update(rawToken)
      .digest("hex");

    // Token valid for 1 hour
    const expires = new Date(Date.now() + 3600000);

    user.resetPasswordToken = hashedToken;
    user.resetPasswordExpires = expires;
    await user.save();

    const baseUrl = resolveAppBaseUrl(
      process.env.NEXTAUTH_URL ||
        process.env.AUTH_URL ||
        req.headers.get("origin") ||
        undefined,
    );

    const resetUrl = `${baseUrl}/reset-password?token=${rawToken}&email=${encodeURIComponent(cleanEmail)}`;

    const emailHtml = buildPasswordResetEmailHtml({ resetUrl });

    // Real email dispatch via Nodemailer SMTP
    const smtpUser = process.env.SMTP_USER?.trim();
    const smtpPass = process.env.SMTP_PASSWORD?.trim();
    let emailDispatchFailed = false;

    // Always log reset link to console for debugging/fallback
    console.log(
      `\n=======================================================\n` +
        `🔗 [CSRecall Password Reset Link for ${cleanEmail}]:\n` +
        `   ${resetUrl}\n` +
        `=======================================================\n`,
    );

    if (smtpUser && smtpPass) {
      try {
        const host = process.env.SMTP_HOST || "smtp.gmail.com";
        const port = parseInt(process.env.SMTP_PORT || "587", 10);
        const secure = process.env.SMTP_SECURE === "true" || port === 465;
        const fromEmail =
          process.env.EMAIL_FROM?.trim() || `CSRecall <${smtpUser}>`;

        const transporter = nodemailer.createTransport({
          host,
          port,
          secure,
          auth: {
            user: smtpUser,
            pass: smtpPass,
          },
        });

        const info = await transporter.sendMail({
          from: fromEmail,
          to: cleanEmail,
          subject: "CSRecall Password Reset • পাসওয়ার্ড রিসেট",
          html: emailHtml,
        });

        console.log(
          `✅ [forgot-password] Reset email dispatched via Nodemailer SMTP to ${cleanEmail} (MessageId: ${info.messageId})`,
        );
      } catch (smtpErr) {
        emailDispatchFailed = true;
        console.error("❌ [forgot-password] SMTP dispatch error:", smtpErr);
      }
    } else {
      emailDispatchFailed = true;
      console.warn(
        `\n⚠️ [forgot-password] SMTP_USER or SMTP_PASSWORD is not configured in .env.local! Email dispatch was skipped.\n` +
          `   [DEV RESET URL for ${cleanEmail}]:\n` +
          `   ${resetUrl}\n`,
      );
    }

    if (emailDispatchFailed) {
      return NextResponse.json(
        {
          error:
            "The reset email could not be sent. Please check your SMTP configuration and try again.",
        },
        { status: 503 },
      );
    }

    // Return clean JSON without any dev-link or plain-text reset URL
    return NextResponse.json({
      ok: true,
      message:
        "If an account exists with that email, a password reset link has been dispatched.",
    });
  } catch (error: unknown) {
    console.error("[forgot-password error]", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Internal server error.",
      },
      { status: 500 },
    );
  }
}
