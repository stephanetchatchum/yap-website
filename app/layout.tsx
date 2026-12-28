import type { Metadata } from "next";
import { Baloo_2, Nunito_Sans, Dancing_Script } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import NewYearBanner from "@/components/NewYearBanner";
import Footer from "@/components/Footer";
import WhatsAppButton from "@/components/WhatsAppButton";
import { LanguageProvider } from "@/context/LanguageContext";

const balooTwo = Baloo_2({
  variable: "--font-heading",
  subsets: ["latin"],
  weight: ["600", "700", "800"],
});

const nunitoSans = Nunito_Sans({
  variable: "--font-body",
  subsets: ["latin"],
});

const dancingScript = Dancing_Script({
  variable: "--font-yap-script",
  subsets: ["latin"],
  weight: ["700"],
});

export const metadata: Metadata = {
  title: "Yigil Academy of Potentials (YAP)",
  description: "A premium development ecosystem tailored to your child's unique potential.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${balooTwo.variable} ${nunitoSans.variable} ${dancingScript.variable} h-full`}
    >
      <body className="min-h-full flex flex-col">
        <LanguageProvider>
          <NewYearBanner />
          <Navbar />
          {children}
          <Footer />
          <WhatsAppButton />
        </LanguageProvider>
      </body>
    </html>
  );
}
