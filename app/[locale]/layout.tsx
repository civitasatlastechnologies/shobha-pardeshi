import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { notFound } from "next/navigation";
import { NextIntlClientProvider } from "next-intl";
import { getMessages, setRequestLocale } from "next-intl/server";
import { routing } from "@/i18n/routing";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import "../globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Shobha Sunil Pardeshi — Corporator, Ward 13, Talegaon Dabhade",
  description:
    "Official website of Shobha Sunil Pardeshi, BJP Corporator of Ward 13, Talegaon Dabhade. Works, gallery, journey and office contact details.",
};

// No generateStaticParams here on purpose: every page below this layout is
// either force-dynamic (public content pages) or auth-guarded (admin), so the
// [locale] segment always renders per request and no admin shell is ever
// captured into the static prerender manifest.

export default async function LocaleLayout({
  children,
  params,
}: Readonly<{
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}>) {
  const { locale } = await params;

  if (!routing.locales.includes(locale as never)) {
    notFound();
  }

  setRequestLocale(locale);
  const messages = await getMessages();

  return (
    <html lang={locale} dir="ltr">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased min-h-screen bg-navy text-white`}
      >
        <NextIntlClientProvider messages={messages}>
          <Header />
          <main className="flex min-h-[calc(100vh-8rem)] flex-col">
            {children}
          </main>
          <Footer />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
