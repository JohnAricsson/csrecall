export { auth as proxy } from "@/auth";

export const config = {
  matcher: [
    "/((?!api/auth|login|reset-password|robots.txt|sitemap.xml|_next/static|_next/image|favicon.ico|icon.svg|logo.svg|logo.png).*)",
  ],
};
