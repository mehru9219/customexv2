import { getRequestConfig } from "next-intl/server";
import { cookies, headers } from "next/headers";

export const locales = ["en", "es"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "en";

export default getRequestConfig(async () => {
  // Try to get locale from cookie first
  const cookieStore = await cookies();
  const cookieLocale = cookieStore.get("NEXT_LOCALE")?.value;

  // Then try from headers set by middleware
  const headerStore = await headers();
  const headerLocale = headerStore.get("x-locale");

  // Determine the locale
  let locale: string = defaultLocale;

  if (cookieLocale && locales.includes(cookieLocale as Locale)) {
    locale = cookieLocale;
  } else if (headerLocale && locales.includes(headerLocale as Locale)) {
    locale = headerLocale;
  }

  return {
    locale,
    messages: (await import(`./${locale}.json`)).default,
  };
});
