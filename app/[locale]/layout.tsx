import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { NextIntlClientProvider } from "next-intl";
import { getMessages, setRequestLocale } from "next-intl/server";
import { routing } from "@/i18n/routing";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ThemeProvider from "@/components/ThemeProvider";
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

export default async function LocaleLayout({
  children,
  params,
}: Readonly<{
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}>) {
  const { locale } = await params;

  // Admin requests carry x-admin-theme (set in middleware) so the whole admin
  // area renders with the dark palette on the server — no light flash and no
  // dependency on the stored visitor theme. Public pages keep the light
  // default that the ThemeProvider upgrades from localStorage.
  const isAdminTheme = (await headers()).get("x-admin-theme") === "dark";

  if (!routing.locales.includes(locale as never)) {
    notFound();
  }

  setRequestLocale(locale);
  const messages = await getMessages();

  return (
    <html lang={locale} dir="ltr" suppressHydrationWarning className={isAdminTheme ? "dark" : "light"}>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased min-h-screen`}
        style={{ backgroundColor: "#0a0f2e" }}
      >
        <NextIntlClientProvider messages={messages}>
          <ThemeProvider>
            <Header />
            <main className="bjp-bg flex min-h-[calc(100vh-8rem)] flex-col pt-20">
              {children}
            </main>
            <Footer />
          </ThemeProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
