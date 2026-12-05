import type { Metadata } from "next";
import { IBM_Plex_Mono, Newsreader } from "next/font/google";
import Script from "next/script";
import { PRODUCT_DESCRIPTION } from "@/lib/bands";
import { publicBrand } from "@/lib/settings";
import "./globals.css";

const serif = Newsreader({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-newsreader",
  display: "swap",
});

const mono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-plex",
  display: "swap",
});

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  let company = "Hourmark";
  try {
    const brand = await publicBrand();
    company = brand.companyName;
  } catch {
    company = "Hourmark";
  }
  return {
    metadataBase: new URL(process.env.APP_URL || "http://localhost:3000"),
    title: { default: `${company} · The hour with the highest average`, template: `%s · ${company}` },
    description: PRODUCT_DESCRIPTION,
    applicationName: company,
    openGraph: { type: "website", siteName: company, title: company, description: PRODUCT_DESCRIPTION },
    twitter: { card: "summary", title: company, description: PRODUCT_DESCRIPTION },
  };
}

const themeBoot = `(function(){try{var k="hourmark-theme";var t=localStorage.getItem(k);if(t!=="light"&&t!=="dark"){t="dark";}document.documentElement.setAttribute("data-theme",t);}catch(e){document.documentElement.setAttribute("data-theme","dark");}})();`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${serif.variable} ${mono.variable}`} data-theme="dark" suppressHydrationWarning>
      <body>
        <Script id="theme-boot" strategy="beforeInteractive">
          {themeBoot}
        </Script>
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}
