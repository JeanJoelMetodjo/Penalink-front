import Link from "next/link";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import HomeRedirect from "@/components/ui/HomeRedirect";

async function getStats() {
  try {
    const BASE_URL = process.env.NEXT_PUBLIC_API_URL;
    const [documents, casPratiques] = await Promise.all([
      fetch(`${BASE_URL}/documents/`, { cache: "no-store" }).then((r) => r.json()),
      fetch(`${BASE_URL}/caspratiques/`, { cache: "no-store" }).then((r) => r.json()),
    ]);
    return {
      documents:    documents.count    || 0,
      casPratiques: casPratiques.count || 0,
    };
  } catch {
    return { documents: 0, casPratiques: 0 };
  }
}

export default async function HomePage() {
  const stats = await getStats();

  return (
    <div className="min-h-screen bg-white">
      <HomeRedirect />
      <Navbar />

      {/* Hero */}
      <section className="relative pt-24 pb-20 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-green-50 via-white to-white" />
        <div className="absolute top-0 right-0 w-96 h-96 bg-green-100 rounded-full blur-3xl opacity-40 -translate-y-1/2 translate-x-1/2" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-green-50 rounded-full blur-3xl opacity-60" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">

            {/* Texte */}
            <div>
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-green-100 text-green-700 text-xs font-medium mb-6">
                <span className="w-1.5 h-1.5 rounded-full bg-green-500" />
                Plateforme juridique béninoise
              </span>

              <h1 className="text-4xl sm:text-5xl font-bold text-gray-900 leading-tight mb-6">
                Comprenez vos droits,{" "}
                <span className="text-green-600">protégez-vous</span>
              </h1>

              <p className="text-lg text-gray-500 leading-relaxed mb-8 max-w-lg">
                PENALINK vous donne accès aux textes de loi béninois,
                des cas pratiques en droit pénal et un assistant IA
                disponible 24h/24 pour répondre à vos questions juridiques.
              </p>

              <div className="flex flex-wrap gap-3">
                <Link
                  href="/auth/register"
                  className="px-6 py-3 bg-green-600 hover:bg-green-700 text-white text-sm font-medium rounded-xl transition-all duration-200 shadow-sm hover:shadow-md"
                >
                  Créer un compte
                </Link>
                <Link
                  href="/auth/login"
                  className="px-6 py-3 bg-white hover:bg-gray-50 text-gray-700 text-sm font-medium rounded-xl border border-gray-200 transition-all duration-200 shadow-sm"
                >
                  Se connecter
                </Link>
              </div>
            </div>

            {/* Card preview */}
            <div className="relative hidden lg:block">
              <div className="relative bg-white rounded-2xl shadow-xl border border-gray-100 p-6 max-w-sm mx-auto">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-8 h-8 rounded-full bg-green-600 flex items-center justify-center text-white text-xs font-bold">
                    J
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-gray-900">Assistant Juridique</p>
                    <p className="text-xs text-green-600">En ligne</p>
                  </div>
                </div>
                <div className="space-y-3">
                  <div className="bg-gray-50 rounded-xl rounded-tl-none px-4 py-3 text-xs text-gray-700 leading-relaxed">
                    Selon l'article 468 du Code pénal béninois, l'homicide
                    commis volontairement est qualifié de meurtre...
                  </div>
                  <div className="bg-green-600 rounded-xl rounded-tr-none px-4 py-3 text-xs text-white ml-8">
                    Quelle est la peine pour vol simple ?
                  </div>
                  <div className="bg-gray-50 rounded-xl rounded-tl-none px-4 py-3 text-xs text-gray-700 leading-relaxed">
                    Le vol simple est puni d'un emprisonnement de un à cinq
                    ans selon l'article 458...
                  </div>
                </div>
              </div>

              {/* Badges flottants */}
              <div className="absolute -top-4 -right-4 bg-white rounded-xl shadow-lg border border-gray-100 px-4 py-2">
                <p className="text-xs font-semibold text-gray-900">{stats.documents} documents</p>
                <p className="text-xs text-gray-500">disponibles</p>
              </div>
              <div className="absolute -bottom-4 -left-4 bg-white rounded-xl shadow-lg border border-gray-100 px-4 py-2">
                <p className="text-xs font-semibold text-gray-900">Droit pénal béninois</p>
                <p className="text-xs text-gray-500">Code pénal 2018</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Tout ce dont vous avez besoin
            </h2>
            <p className="text-gray-500 max-w-xl mx-auto">
              Une plateforme complète pour comprendre et naviguer
              dans le système juridique béninois.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                icon: (
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                      d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z"
                    />
                  </svg>
                ),
                title:       "Assistant IA",
                description: "Posez vos questions juridiques et obtenez des réponses basées sur les textes de loi béninois en temps réel.",
                href:        "/auth/login",
                cta:         "Accéder à l'assistant",
              },
              {
                icon: (
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                      d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                    />
                  </svg>
                ),
                title:       "Documentation juridique",
                description: "Accès simplifié aux lois, codes et règlements en vigueur au Bénin. Téléchargez les documents officiels.",
                href:        "/auth/login",
                cta:         "Voir les documents",
              },
              {
                icon: (
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                      d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
                    />
                  </svg>
                ),
                title:       "Cas pratiques",
                description: "Explorez des scénarios juridiques réalistes en droit pénal et comprenez les conséquences légales.",
                href:        "/auth/login",
                cta:         "Explorer les cas",
              },
            ].map((feature, i) => (
              <div
                key={i}
                className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200"
              >
                <div className="w-12 h-12 rounded-xl bg-green-50 text-green-600 flex items-center justify-center mb-4">
                  {feature.icon}
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">{feature.title}</h3>
                <p className="text-sm text-gray-500 leading-relaxed mb-4">
                  {feature.description}
                </p>
                <Link
                  href={feature.href}
                  className="text-sm font-medium text-green-600 hover:text-green-700 transition-colors"
                >
                  {feature.cta} →
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-3 gap-8 text-center">
            {[
              { value: stats.documents,    label: "Documents juridiques" },
              { value: stats.casPratiques, label: "Cas pratiques" },
              { value: "24/7",             label: "Disponibilité" },
            ].map((stat, i) => (
              <div key={i}>
                <p className="text-3xl font-bold text-green-600 mb-1">{stat.value}</p>
                <p className="text-sm text-gray-500">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}