import nodemailer from "nodemailer";

const DEFAULT_APP_URL = "https://csrecall.xyz";

interface SendVerificationEmailOptions {
  email: string;
  name?: string;
  token: string;
  baseUrl?: string;
}

export interface SendVerificationEmailResult {
  ok: boolean;
  error?: string;
  verifyUrl: string;
  isConfigurationError?: boolean;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function resolveAppBaseUrl(baseUrl?: string): string {
  const configured = process.env.NEXT_PUBLIC_APP_URL?.trim();
  const candidate = configured || baseUrl?.trim() || DEFAULT_APP_URL;
  return candidate.replace(/\/+$/, "");
}

export function buildPasswordResetEmailHtml({
  resetUrl,
}: {
  resetUrl: string;
}): string {
  const safeResetUrl = escapeHtml(resetUrl);
  const fontStack =
    "'Noto Sans Bengali', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="x-apple-disable-message-reformatting">
  <title>Password Reset &bull; পাসওয়ার্ড রিসেট</title>
  <link href="https://fonts.googleapis.com/css2?family=Noto+Sans+Bengali:wght@400;600;700&display=swap" rel="stylesheet">
</head>
<body style="margin: 0; padding: 28px 12px; background-color: #EAF4FF; font-family: ${fontStack}; color: #0F172A; -webkit-text-size-adjust: 100%; -ms-text-size-adjust: 100%;">
  <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" style="background-color: #EAF4FF;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" style="max-width: 580px; width: 100%; background-color: #FFFFFF; border: 1px solid #CBD5E1; border-radius: 16px; box-shadow: 0 12px 30px rgba(15, 23, 42, 0.08); overflow: hidden; text-align: left;">
          <!-- Top Sky-Blue / Cyan Accent Bar -->
          <tr>
            <td style="height: 6px; line-height: 6px; font-size: 0; background-color: #0284C7; background-image: linear-gradient(90deg, #0284C7 0%, #2563EB 55%, #06B6D4 100%);">&nbsp;</td>
          </tr>

          <!-- Header & Pill -->
          <tr>
            <td style="padding: 28px 28px 16px 28px;">
              <table role="presentation" border="0" cellspacing="0" cellpadding="0" style="margin-bottom: 16px;">
                <tr>
                  <td style="background-color: #E0F2FE; border: 1px solid #BAE6FD; border-radius: 999px; padding: 5px 12px; font-family: ${fontStack}; font-size: 11px; font-weight: 700; color: #0369A1; letter-spacing: 0.5px; text-transform: uppercase;">
                    SECURITY ALERT &bull; নিরাপত্তা সতর্কতা
                  </td>
                </tr>
              </table>

              <p style="margin: 0 0 6px 0; font-family: ${fontStack}; font-size: 13px; font-weight: 800; letter-spacing: 0.8px; color: #090D16; text-transform: uppercase;">
                CS<span style="color: #2563EB;">RECALL</span>
              </p>

              <h1 style="margin: 0; font-family: ${fontStack}; font-size: 22px; font-weight: 800; color: #090D16; line-height: 1.35;">
                পাসওয়ার্ড রিসেট করুন
              </h1>
            </td>
          </tr>

          <!-- Main Body -->
          <tr>
            <td style="padding: 0 28px 28px 28px; font-family: ${fontStack}; font-size: 15px; line-height: 1.65; color: #0F172A;">
              <p style="margin: 0 0 12px 0; color: #0F172A;">
                You requested a password reset for your <strong style="color: #090D16;">CSRecall</strong> account. Click the button below to choose a new password.
              </p>
              <p style="margin: 0 0 24px 0; color: #1E293B; font-weight: 500;">
                আপনার CSRecall অ্যাকাউন্টের পাসওয়ার্ড পরিবর্তন করতে নিচের বাটনে ক্লিক করে নতুন পাসওয়ার্ড সেট করুন।
              </p>

              <!-- Primary CTA Button -->
              <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" style="margin: 24px 0;">
                <tr>
                  <td align="center">
                    <table role="presentation" border="0" cellspacing="0" cellpadding="0">
                      <tr>
                        <td align="center" bgcolor="#2563EB" style="border-radius: 12px; background-color: #2563EB; border: 1px solid #1D4ED8;">
                          <a href="${safeResetUrl}" target="_blank" style="display: inline-block; padding: 14px 28px; font-family: ${fontStack}; font-size: 15px; font-weight: 700; color: #FFFFFF; text-decoration: none; border-radius: 12px; line-height: 1.3;">
                            Reset Password / পাসওয়ার্ড রিসেট করুন &rarr;
                          </a>
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>

              <!-- 1-Hour Note + Copy-Paste Fallback Box -->
              <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" style="background-color: #F8FAFC; border: 1px solid #CBD5E1; border-radius: 12px; margin: 22px 0 18px 0;">
                <tr>
                  <td style="padding: 14px 16px; font-family: ${fontStack};">
                    <p style="margin: 0 0 6px 0; font-size: 12px; font-weight: 600; color: #1E293B; line-height: 1.5;">
                      &bull; This link is valid for 1 hour. / এই লিংকটির মেয়াদ ১ ঘণ্টা।
                    </p>
                    <p style="margin: 0 0 8px 0; font-size: 12px; font-weight: 500; color: #334155; line-height: 1.5;">
                      &bull; If the button above doesn&apos;t work, copy and paste this link into your browser:
                    </p>
                    <p style="margin: 0; font-size: 12px; line-height: 1.5; word-break: break-all; overflow-wrap: anywhere; font-family: 'SFMono-Regular', Consolas, 'Liberation Mono', Menlo, monospace;">
                      <a href="${safeResetUrl}" target="_blank" style="color: #1D4ED8; text-decoration: underline; word-break: break-all;">${safeResetUrl}</a>
                    </p>
                  </td>
                </tr>
              </table>

              <!-- One-line Security Note -->
              <p style="margin: 0; font-size: 12px; line-height: 1.55; color: #475569;">
                If you didn&apos;t request a password reset, you can safely ignore this email &mdash; your password will remain unchanged.
              </p>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="padding: 16px 28px; background-color: #F8FAFC; border-top: 1px solid #E2E8F0; font-family: ${fontStack}; font-size: 12px; font-weight: 600; color: #475569; text-align: center; line-height: 1.5;">
              CSRecall &bull; Visual CSE Learning &amp; Recall Platform (<a href="https://csrecall.xyz" target="_blank" style="color: #1D4ED8; text-decoration: none; font-weight: 700;">csrecall.xyz</a>)
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export function buildVerificationEmailHtml({
  name,
  verifyUrl,
}: {
  name?: string;
  verifyUrl: string;
}): string {
  const safeName = name?.trim() ? escapeHtml(name.trim()) : "";
  const safeVerifyUrl = escapeHtml(verifyUrl);
  const fontStack =
    "'Noto Sans Bengali', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="x-apple-disable-message-reformatting">
  <title>Verify Your Email &bull; ইমেইল ভেরিফিকেশন</title>
  <link href="https://fonts.googleapis.com/css2?family=Noto+Sans+Bengali:wght@400;600;700&display=swap" rel="stylesheet">
</head>
<body style="margin: 0; padding: 28px 12px; background-color: #EAF4FF; font-family: ${fontStack}; color: #0F172A; -webkit-text-size-adjust: 100%; -ms-text-size-adjust: 100%;">
  <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" style="background-color: #EAF4FF;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" style="max-width: 580px; width: 100%; background-color: #FFFFFF; border: 1px solid #CBD5E1; border-radius: 16px; box-shadow: 0 12px 30px rgba(15, 23, 42, 0.08); overflow: hidden; text-align: left;">
          <!-- Top Sky-Blue / Cyan Accent Bar -->
          <tr>
            <td style="height: 6px; line-height: 6px; font-size: 0; background-color: #0284C7; background-image: linear-gradient(90deg, #0284C7 0%, #2563EB 55%, #06B6D4 100%);">&nbsp;</td>
          </tr>

          <!-- Header & Pill -->
          <tr>
            <td style="padding: 28px 28px 16px 28px;">
              <table role="presentation" border="0" cellspacing="0" cellpadding="0" style="margin-bottom: 16px;">
                <tr>
                  <td style="background-color: #E0F2FE; border: 1px solid #BAE6FD; border-radius: 999px; padding: 5px 12px; font-family: ${fontStack}; font-size: 11px; font-weight: 700; color: #0369A1; letter-spacing: 0.5px; text-transform: uppercase;">
                    VERIFY ACCOUNT &bull; অ্যাকাউন্ট ভেরিফিকেশন
                  </td>
                </tr>
              </table>

              <p style="margin: 0 0 6px 0; font-family: ${fontStack}; font-size: 13px; font-weight: 800; letter-spacing: 0.8px; color: #090D16; text-transform: uppercase;">
                CS<span style="color: #2563EB;">RECALL</span>
              </p>

              <h1 style="margin: 0; font-family: ${fontStack}; font-size: 22px; font-weight: 800; color: #090D16; line-height: 1.35;">
                আপনার অ্যাকাউন্ট ভেরিফাই করুন
              </h1>
            </td>
          </tr>

          <!-- Main Body -->
          <tr>
            <td style="padding: 0 28px 28px 28px; font-family: ${fontStack}; font-size: 15px; line-height: 1.65; color: #0F172A;">
              <p style="margin: 0 0 12px 0; color: #0F172A;">
                ${safeName ? `Hi <strong style="color: #090D16;">${safeName}</strong>, welcome` : "Welcome"} to <strong style="color: #090D16;">CSRecall</strong>! Confirm your email address to activate your free account and unlock all 12 core CSE chapters, flashcards, and interview traps &mdash; 100% free.
              </p>
              <p style="margin: 0 0 24px 0; color: #1E293B; font-weight: 500;">
                CSRecall-এ স্বাগতম! আপনার ফ্রি অ্যাকাউন্টটি সক্রিয় করতে এবং সব ১২টি CSE অধ্যায়, ফ্ল্যাশকার্ড ও ইন্টারভিউ ট্র্যাপস সম্পূর্ণ ফ্রিতে পড়তে নিচের বাটনে ক্লিক করে ইমেইল নিশ্চিত করুন।
              </p>

              <!-- Primary CTA Button -->
              <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" style="margin: 24px 0;">
                <tr>
                  <td align="center">
                    <table role="presentation" border="0" cellspacing="0" cellpadding="0">
                      <tr>
                        <td align="center" bgcolor="#2563EB" style="border-radius: 12px; background-color: #2563EB; border: 1px solid #1D4ED8;">
                          <a href="${safeVerifyUrl}" target="_blank" style="display: inline-block; padding: 14px 28px; font-family: ${fontStack}; font-size: 15px; font-weight: 700; color: #FFFFFF; text-decoration: none; border-radius: 12px; line-height: 1.3;">
                            Verify Email / ইমেইল নিশ্চিত করুন &rarr;
                          </a>
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>

              <!-- 24-Hour Note + Copy-Paste Fallback Box -->
              <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" style="background-color: #F8FAFC; border: 1px solid #CBD5E1; border-radius: 12px; margin: 22px 0 18px 0;">
                <tr>
                  <td style="padding: 14px 16px; font-family: ${fontStack};">
                    <p style="margin: 0 0 6px 0; font-size: 12px; font-weight: 600; color: #1E293B; line-height: 1.5;">
                      &bull; This link is valid for 24 hours. / এই লিংকটির মেয়াদ ২৪ ঘণ্টা।
                    </p>
                    <p style="margin: 0 0 8px 0; font-size: 12px; font-weight: 500; color: #334155; line-height: 1.5;">
                      &bull; If the button above doesn&apos;t work, copy and paste this link into your browser:
                    </p>
                    <p style="margin: 0; font-size: 12px; line-height: 1.5; word-break: break-all; overflow-wrap: anywhere; font-family: 'SFMono-Regular', Consolas, 'Liberation Mono', Menlo, monospace;">
                      <a href="${safeVerifyUrl}" target="_blank" style="color: #1D4ED8; text-decoration: underline; word-break: break-all;">${safeVerifyUrl}</a>
                    </p>
                  </td>
                </tr>
              </table>

              <!-- One-line Security Note -->
              <p style="margin: 0; font-size: 12px; line-height: 1.55; color: #475569;">
                If you didn&apos;t create a CSRecall account, you can safely ignore this email.
              </p>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="padding: 16px 28px; background-color: #F8FAFC; border-top: 1px solid #E2E8F0; font-family: ${fontStack}; font-size: 12px; font-weight: 600; color: #475569; text-align: center; line-height: 1.5;">
              CSRecall &bull; Visual CSE Learning &amp; Recall Platform (<a href="https://csrecall.xyz" target="_blank" style="color: #1D4ED8; text-decoration: none; font-weight: 700;">csrecall.xyz</a>)
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export async function sendVerificationEmail({
  email,
  name,
  token,
  baseUrl,
}: SendVerificationEmailOptions): Promise<SendVerificationEmailResult> {
  const cleanEmail = email.trim().toLowerCase();
  const resolvedBaseUrl = resolveAppBaseUrl(baseUrl);
  const verifyUrl = `${resolvedBaseUrl}/verify-email?token=${token}&email=${encodeURIComponent(cleanEmail)}`;

  // Log verification link to server console for easy testing and development fallback
  console.log(
    `\n=======================================================\n` +
      `🔗 [CSRecall Verification Link for ${cleanEmail}]:\n` +
      `   ${verifyUrl}\n` +
      `=======================================================\n`,
  );

  const emailHtml = buildVerificationEmailHtml({ name, verifyUrl });

  const host = process.env.SMTP_HOST || "smtp.gmail.com";
  const port = parseInt(process.env.SMTP_PORT || "587", 10);
  const secure = process.env.SMTP_SECURE === "true" || port === 465;
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_PASSWORD?.trim();

  // If SMTP credentials are not configured, log clear fallback warning and return fallback
  if (!user || !pass) {
    console.warn(
      `⚠️ [email-verification] SMTP_USER or SMTP_PASSWORD is not configured in environment variables.\n` +
        `   [DEV VERIFY URL for ${cleanEmail}]: ${verifyUrl}\n`,
    );
    return {
      ok: false,
      error:
        "SMTP credentials not configured. Please configure SMTP_USER and SMTP_PASSWORD.",
      verifyUrl,
      isConfigurationError: true,
    };
  }

  const fromEmail = process.env.EMAIL_FROM?.trim() || `CSRecall <${user}>`;

  try {
    const transporter = nodemailer.createTransport({
      host,
      port,
      secure,
      auth: {
        user,
        pass,
      },
    });

    const info = await transporter.sendMail({
      from: fromEmail,
      to: cleanEmail,
      subject: "CSRecall Account Verification • ইমেইল ভেরিফিকেশন",
      html: emailHtml,
    });

    console.log(
      `✅ [email-verification] Verification email dispatched via Nodemailer SMTP to ${cleanEmail} (MessageId: ${info.messageId})`,
    );
    return { ok: true, verifyUrl };
  } catch (err: unknown) {
    let safeErrorMessage = "Failed to dispatch verification email via SMTP.";

    if (err instanceof Error) {
      const rawMessage = err.message || "";
      if (
        rawMessage.includes("EAUTH") ||
        rawMessage.includes("Invalid login") ||
        rawMessage.includes("Username and Password not accepted")
      ) {
        safeErrorMessage =
          "SMTP authentication failed. If using Gmail, make sure 2-Step Verification is ON and a Gmail App Password is used instead of your regular password.";
      } else if (
        rawMessage.includes("ETIMEDOUT") ||
        rawMessage.includes("ECONNREFUSED") ||
        rawMessage.includes("ENOTFOUND")
      ) {
        safeErrorMessage =
          "Could not reach SMTP server. Please verify SMTP_HOST and SMTP_PORT settings.";
      } else {
        // Redact any accidental credential leak from the error message
        safeErrorMessage = rawMessage
          .replace(
            new RegExp(pass.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi"),
            "[REDACTED]",
          )
          .replace(
            new RegExp(user.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi"),
            "[REDACTED_USER]",
          );
      }
    }

    console.error(
      "❌ [email-verification] Nodemailer dispatch failed:",
      safeErrorMessage,
    );

    return {
      ok: false,
      error: safeErrorMessage,
      verifyUrl,
    };
  }
}
