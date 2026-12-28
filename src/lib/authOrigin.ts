export const CANONICAL_PRODUCTION_ORIGIN = "https://csrecall.xyz";

export function isVercelAppHost(hostname: string): boolean {
  return hostname.toLowerCase().endsWith(".vercel.app");
}

function isProductionEnv(): boolean {
  if (process.env.VERCEL_ENV === "preview") return false;
  if (process.env.VERCEL_ENV === "production") return true;
  return process.env.NODE_ENV === "production";
}

function getConfiguredAppOrigin(): string | null {
  const candidates = [
    process.env.NEXT_PUBLIC_APP_URL,
    process.env.AUTH_URL,
    process.env.NEXTAUTH_URL,
  ];
  for (const raw of candidates) {
    if (!raw?.trim()) continue;
    try {
      const parsed = new URL(raw.trim());
      if (isProductionEnv() && isVercelAppHost(parsed.hostname)) {
        continue;
      }
      return parsed.origin;
    } catch {
      // ignore malformed env var
    }
  }
  return null;
}

/**
 * Resolves the canonical origin for OAuth redirects and auth emails.
 * In production, forces https://csrecall.xyz (or a non-vercel.app configured
 * origin) so stale *.vercel.app hosts never hijack production OAuth flows,
 * while preserving localhost in dev and preview hosts on Vercel previews.
 */
export function resolveCanonicalOrigin(baseUrl?: string): string {
  const configured = getConfiguredAppOrigin();

  if (baseUrl?.trim()) {
    try {
      const parsed = new URL(baseUrl.trim());
      const isLocal =
        parsed.hostname === "localhost" ||
        parsed.hostname === "127.0.0.1" ||
        parsed.hostname === "[::1]";

      if (isLocal || process.env.VERCEL_ENV === "preview") {
        return parsed.origin;
      }

      if (isProductionEnv() && isVercelAppHost(parsed.hostname)) {
        return configured || CANONICAL_PRODUCTION_ORIGIN;
      }

      return parsed.origin;
    } catch {
      // fall through
    }
  }

  return configured || CANONICAL_PRODUCTION_ORIGIN;
}

/**
 * Sanitizes a callbackUrl into a safe relative path (e.g. "/profile" or "/chapter/chapter-3").
 * Rejects protocol-relative URLs ("//evil.com"), external hosts, and stale *.vercel.app URLs.
 */
export function sanitizeRelativeCallbackUrl(
  raw: string | null | undefined,
  fallback: string = "/profile",
): string {
  if (!raw || !raw.trim()) return fallback;
  const trimmed = raw.trim();

  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) {
    return trimmed;
  }

  try {
    const parsed = new URL(trimmed);
    const allowedOrigins = new Set<string>([CANONICAL_PRODUCTION_ORIGIN]);
    if (typeof window !== "undefined") {
      allowedOrigins.add(window.location.origin);
    }
    if (allowedOrigins.has(parsed.origin)) {
      return `${parsed.pathname}${parsed.search}${parsed.hash}` || fallback;
    }
  } catch {
    // invalid URL
  }

  return fallback;
}
