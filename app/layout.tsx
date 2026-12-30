import type { Metadata, Viewport } from "next";
import { Anek_Bangla } from "next/font/google";
import { Footer } from "@/components/Footer";
import { Nav } from "@/components/Nav";
import { SITE } from "@/lib/site";
import { PAGE, THEME_SCRIPT } from "@/lib/theme";
import "katex/dist/katex.min.css";
import "./globals.css";
import "./styles/font.css";
import "./styles/nav.css";
import "./styles/hero.css";
import "./styles/continue.css";
import "./styles/levels.css";
import "./styles/home-lab.css";
import "./styles/subjects.css";
import "./styles/courses.css";
import "./styles/wonder.css";
import "./styles/how.css";
import "./styles/faq.css";
import "./styles/footer.css";
import "./styles/motion-page.css";
import "./styles/motion-scroll.css";
import "./styles/motion-cards.css";
import "./styles/motion-labs.css";
import "./styles/motion-learn.css";
import "./styles/motion-ui.css";

const font = Anek_Bangla({ subsets: ["bengali", "latin"], variable: "--font", display: "swap", fallback: ["Bangla Wait", "Bangla Wait Noto"] }); // শেষের দুটো styles/font.css-এ

export const metadata: Metadata = {
  title: { default: `${SITE.name} | প্লে থেকে অ্যাডভান্সড`, template: `%s | ${SITE.name}` },
  description: SITE.description,
  openGraph: { title: SITE.name, description: SITE.description, locale: "bn_BD", type: "website" },
};
export const viewport: Viewport = { themeColor: PAGE.light };

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="bn" className={font.variable} data-scroll-behavior="smooth" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} /></head>
      <body>
        <a className="skip" href="#main">মূল অংশে যাও</a>
        <div className="frame">
          <Nav />
          <main id="main" tabIndex={-1}>{children}</main>
          <Footer />
        </div>
      </body>
    </html>
  );
}
