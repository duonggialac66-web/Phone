export const dynamic = "force-dynamic";
import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/Navbar";
import { Toaster } from "@/components/ui/toaster";
import ClientProviders from "@/components/ClientProviders";
import Script from "next/script";

export const metadata: Metadata = {
  title: {
    default: "PhoneStore - Hệ thống di động cao cấp",
    template: "%s | PhoneStore"
  },
  description: "PhoneStore - Chuyên cung cấp các dòng điện thoại Apple, Samsung, Xiaomi chính hãng. Cam kết chất lượng, bảo hành 12 tháng, giao hàng hỏa tốc.",
  keywords: ["điện thoại", "smartphone", "iphone chính hãng", "samsung galaxy", "điện thoại xách tay", "phonestore"],
  authors: [{ name: "PhoneStore Team" }],
  creator: "PhoneStore",
  openGraph: {
    type: "website",
    locale: "vi_VN",
    url: "https://phonestore-example.com",
    siteName: "PhoneStore",
    title: "PhoneStore - Hệ thống di động cao cấp",
    description: "Khám phá bộ sưu tập điện thoại cao cấp từ các thương hiệu hàng đầu thế giới.",
    images: [
      {
        url: "/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "PhoneStore Hero Image",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "PhoneStore - Hệ thống di động cao cấp",
    description: "Khám phá bộ sưu tập điện thoại cao cấp từ các thương hiệu hàng đầu thế giới.",
    images: ["/og-image.jpg"],
    creator: "@phonestore",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi" className="dark h-full">
      <body className="min-h-full flex flex-col font-sans antialiased bg-background text-foreground">
        <ClientProviders>
          <div className="flex flex-col min-h-screen">
            <Navbar />
            <main className="flex-1">
              {children}
            </main>
            <Toaster />
          </div>
        </ClientProviders>

        {/* Google Translate Integration */}
        <Script id="google-translate-config" strategy="afterInteractive">
          {`
            function googleTranslateElementInit() {
              new google.translate.TranslateElement({
                pageLanguage: 'vi',
                includedLanguages: 'en,vi',
                layout: google.translate.TranslateElement.InlineLayout.SIMPLE,
                autoDisplay: false
              }, 'google_translate_element');
            }
          `}
        </Script>
        <Script
          src="//translate.google.com/translate_a/element.js?cb=googleTranslateElementInit"
          strategy="afterInteractive"
        />
      </body>
    </html>
  );
}
