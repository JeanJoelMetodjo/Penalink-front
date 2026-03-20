import { Geist } from "next/font/google";
import "./globals.css";

const geist = Geist({ subsets: ["latin"] });

export const metadata = {
  title       : "PENALINK — Plateforme Juridique Béninoise",
  description : "Sensibilisation et prévention juridique au Bénin.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="fr">
      <body className={geist.className}>
        {children}
      </body>
    </html>
  );
}