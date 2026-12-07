import type { Metadata } from "next";
import { Archivo } from "next/font/google";
import SiteNav from "@/components/SiteNav";
import "./globals.css";

const archivo = Archivo({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-archivo",
});

export const metadata: Metadata = {
  title: "Nik Malhotra",
  description:
    "Full-stack developer in Toronto building integrations and AI workflows.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={archivo.variable}>
      <body>
        <SiteNav />
        <main>{children}</main>
        <footer className="site-footer">
          <a href="mailto:[email removed]">[email removed]</a>
        </footer>
      </body>
    </html>
  );
}
