import { Suspense } from "react";
import type { Metadata } from "next";
import { Fraunces, Google_Sans } from "next/font/google";
import { notFound } from "next/navigation";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getTranslations } from "next-intl/server";
import { routing } from "@/i18n/routing";
import "../globals.css";
import Header from "./components/Header";
import Footer from "./components/Footer";

// `subsets` only lists what is preloaded. "latin" covers all four languages; the
// browser fetches the latin-ext file by itself when a page has a letter from it,
// such as the Romanian ș in a place name.
const fraunces = Fraunces({
  subsets: ["latin"],
  // Rounded serifs, see `font-heading` in globals.css. The font's optical size
  // axis (`opsz`) is left out: it doubles the download for a barely visible
  // difference.
  axes: ["SOFT"],
  variable: "--font-fraunces",
});

const googleSans = Google_Sans({
  subsets: ["latin"],
  variable: "--font-google-sans",
});

// TODO: replace with generateMetadata
export const metadata: Metadata = {
  // Pages set a short title (e.g. "Donate"); the template appends the site name.
  title: { default: "Hope 4 Rosiorii", template: "%s | Hope 4 Rosiorii" },
  description: "Dog adoption website",
};

// Pre-render one version of every page per locale
export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: LayoutProps<"/[locale]">) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  const t = await getTranslations("Nav");

  return (
    <html
      lang={locale}
      className={`${fraunces.variable} ${googleSans.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        {/* First Tab stop on every page: lets keyboard users jump over the
            header (WCAG 2.4.1). Hidden until it has the focus. */}
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-60 focus:rounded-full focus:bg-ink focus:px-6 focus:py-3 focus:font-bold focus:text-white focus:outline-2 focus:outline-offset-2 focus:outline-ink"
        >
          {t("skipToContent")}
        </a>
        <NextIntlClientProvider>
          {/* usePathname() is runtime data on routes whose params are not
              known at build time (e.g. /animals/[animal]), so with
              cacheComponents it must sit inside Suspense. Static routes still
              prerender the header into the shell. */}
          <Suspense fallback={null}>
            <Header />
          </Suspense>
          {/* Full width: pages decide their own container so they can have
              full-bleed bands (see .page-container) */}
          <main id="main-content" className="w-full flex-1">
            {children}
          </main>
          <Footer />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
