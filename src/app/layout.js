import { Geist, Playfair_Display } from "next/font/google";
import "./globals.css";

const geist = Geist({ subsets: ["latin"], variable: "--font-sans" });
const playfair = Playfair_Display({ subsets: ["latin"], variable: "--font-serif" });

export const metadata = {
  title       : "PENALINK — Plateforme Juridique Béninoise",
  description : "Sensibilisation et prévention juridique au Bénin.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="fr">
      <body className={`${geist.variable} ${playfair.variable} font-sans`}>
        {children}
      </body>
    </html>
  );
}