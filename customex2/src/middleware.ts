import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const isPublicRoute = createRouteMatcher([
  "/",
  "/products(.*)",
  "/sign-in(.*)",
  "/sign-up(.*)",
  "/api/stripe-webhook",
  "/es(.*)", // Spanish locale routes
]);

const isAdminRoute = createRouteMatcher(["/admin(.*)", "/es/admin(.*)"]);

// Supported locales
const locales = ["en", "es"];
const defaultLocale = "en";

// Get locale from request
function getLocale(request: NextRequest): string {
  // Check cookie first
  const cookieLocale = request.cookies.get("NEXT_LOCALE")?.value;
  if (cookieLocale && locales.includes(cookieLocale)) {
    return cookieLocale;
  }

  // Check Accept-Language header
  const acceptLanguage = request.headers.get("Accept-Language");
  if (acceptLanguage) {
    const preferred = acceptLanguage
      .split(",")
      .map((lang) => lang.split(";")[0].trim().split("-")[0])
      .find((lang) => locales.includes(lang));
    if (preferred) {
      return preferred;
    }
  }

  return defaultLocale;
}

export default clerkMiddleware(async (auth, request) => {
  const { pathname } = request.nextUrl;

  // Skip locale handling for API routes and static files
  if (
    pathname.startsWith("/api") ||
    pathname.startsWith("/_next") ||
    pathname.includes(".")
  ) {
    return NextResponse.next();
  }

  // Check if pathname has a locale prefix
  const pathnameHasLocale = locales.some(
    (locale) => pathname.startsWith(`/${locale}/`) || pathname === `/${locale}`
  );

  // Determine the locale
  const locale = pathnameHasLocale
    ? pathname.split("/")[1]
    : getLocale(request);

  // For non-default locale without prefix, redirect with locale prefix
  if (!pathnameHasLocale && locale !== defaultLocale) {
    const newUrl = new URL(`/${locale}${pathname}`, request.url);
    newUrl.search = request.nextUrl.search;
    return NextResponse.redirect(newUrl);
  }

  // Get the actual path without locale prefix for route matching
  const actualPath = pathnameHasLocale
    ? pathname.replace(`/${locale}`, "") || "/"
    : pathname;

  // Allow public routes
  if (isPublicRoute(request)) {
    const response = NextResponse.next();
    // Set locale header for app to use
    response.headers.set("x-locale", locale);
    return response;
  }

  // Protect all other routes
  const { userId } = await auth();
  if (!userId) {
    const signInUrl = new URL("/sign-in", request.url);
    signInUrl.searchParams.set("redirect_url", request.url);
    return NextResponse.redirect(signInUrl);
  }

  // Admin routes require additional check (done via Convex in page components)
  if (isAdminRoute(request)) {
    // Admin check is done in the admin layout via Convex
    // This middleware just ensures the user is authenticated
  }

  const response = NextResponse.next();
  response.headers.set("x-locale", locale);
  return response;
});

export const config = {
  matcher: [
    // Skip Next.js internals and all static files
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    // Always run for API routes
    "/(api|trpc)(.*)",
  ],
};
