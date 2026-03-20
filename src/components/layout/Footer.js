import Link from "next/link";

export default function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-400">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">

          {/* Brand */}
          <div className="md:col-span-2">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-lg bg-green-600 flex items-center justify-center">
                <span className="text-white font-bold text-sm">P</span>
              </div>
              <span className="font-bold text-white text-lg">PENALINK</span>
            </div>
            <p className="text-sm leading-relaxed max-w-xs">
              Plateforme interactive de sensibilisation et de prévention
              juridique pour les citoyens béninois.
            </p>
          </div>

          {/* Navigation */}
          <div>
            <h4 className="text-white font-semibold text-sm mb-4">Navigation</h4>
            <ul className="space-y-2">
              {[
                { href: "/",               label: "Accueil" },
                { href: "/documentation",  label: "Documentation" },
                { href: "/cas-pratiques",  label: "Cas pratiques" },
                { href: "/chatbot",        label: "Assistant IA" },
              ].map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm hover:text-white transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Compte */}
          <div>
            <h4 className="text-white font-semibold text-sm mb-4">Compte</h4>
            <ul className="space-y-2">
              {[
                { href: "/auth/login",    label: "Connexion" },
                { href: "/auth/register", label: "Inscription" },
              ].map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm hover:text-white transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom */}
        <div className="mt-10 pt-6 border-t border-gray-800 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs">
            &copy; {new Date().getFullYear()} PENALINK. Tous droits reservés.
          </p>
          <p className="text-xs">
            Developpé dans le cadre d'un mémoire de fin d'etudes. JJM
          </p>
        </div>
      </div>
    </footer>
  );
}