"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getCasPratiques, getCategories } from "@/lib/api";
import { isAuthenticated } from "@/lib/auth";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import Loader from "@/components/ui/Loader";
import CategoryFilter from "@/components/ui/CategoryFilter";

export default function CasPratiquesPage() {
  const router                          = useRouter();
  const [casPratiques, setCasPratiques] = useState([]);
  const [categories, setCategories]     = useState([]);
  const [total, setTotal]               = useState(0);
  const [page, setPage]                 = useState(1);
  const [search, setSearch]             = useState("");
  const [categorie, setCategorie]       = useState("");
  const [loading, setLoading]           = useState(false);
  const [connected, setConnected]       = useState(false);

  const PER_PAGE = 9;

  useEffect(() => {
    const auth = isAuthenticated();
    setConnected(auth);
    if (auth) {
      setLoading(true);
      fetchCasPratiques();
      fetchCategories();
    }
  }, []);

  useEffect(() => {
    if (connected) fetchCasPratiques();
  }, [page, search, categorie]);

  const fetchCasPratiques = async () => {
    setLoading(true);
    try {
      const data = await getCasPratiques(page, search, categorie);
      setCasPratiques(data.results || []);
      setTotal(data.count          || 0);
    } catch {
      setCasPratiques([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const data = await getCategories("cas_pratique");
      setCategories(data.results || []);
    } catch {}
  };

  const handleCategorieChange = (id) => {
    setCategorie(id);
    setPage(1);
  };

  const totalPages = Math.ceil(total / PER_PAGE);

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-16">

        {/* Header */}
        <div className="mb-10">
          <div className="flex items-center gap-2 text-sm text-gray-500 mb-2">
            <Link href={connected ? "/dashboard" : "/"} className="hover:text-green-600 transition-colors">
              Accueil
            </Link>
            <span>/</span>
            <span className="text-gray-900 font-medium">Cas pratiques</span>
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Cas pratiques</h1>
          <p className="text-gray-500 max-w-xl">
            Explorez des scénarios juridiques réalistes en droit pénal béninois.
            Comprenez les implications légales à travers des cas concrets.
          </p>
        </div>

        {!connected ? (
          /* Login wall */
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-12 text-center max-w-lg mx-auto mt-16">
            <div className="w-16 h-16 rounded-full bg-purple-50 flex items-center justify-center mx-auto mb-6">
              <svg className="w-8 h-8 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
                />
              </svg>
            </div>
            <h2 className="text-xl font-bold text-gray-900 mb-3">Réservé aux membres PENALINK</h2>
            <p className="text-gray-500 text-sm mb-8 leading-relaxed">
              Les cas pratiques sont exclusivement accessibles aux membres. Connectez-vous pour
              explorer des scénarios juridiques réels et approfondir votre compréhension du droit pénal béninois.
            </p>
            <div className="flex gap-3 justify-center">
              <Link
                href="/auth/login"
                className="px-5 py-2.5 bg-purple-600 hover:bg-purple-700 text-white text-sm font-medium rounded-xl transition-colors shadow-sm"
              >
                Se connecter
              </Link>
              <Link
                href="/auth/register"
                className="px-5 py-2.5 bg-white hover:bg-gray-50 text-gray-700 text-sm font-medium rounded-xl border border-gray-200 transition-colors shadow-sm"
              >
                Créer un compte
              </Link>
            </div>
          </div>
        ) : (
          <>
            {/* Recherche + Filtre */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 mb-8 space-y-3">
              <div className="relative">
                <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                <input
                  type="text"
                  value={search}
                  onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                  placeholder="Rechercher un cas pratique..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                />
              </div>
              {categories.length > 0 && (
                <CategoryFilter
                  categories={categories}
                  selected={categorie}
                  onChange={handleCategorieChange}
                />
              )}
            </div>

            {/* Résultats */}
            {loading ? (
              <div className="py-20 flex justify-center">
                <Loader text="Chargement des cas pratiques..." />
              </div>
            ) : casPratiques.length === 0 ? (
              <div className="py-20 text-center">
                <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-4">
                  <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                      d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
                    />
                  </svg>
                </div>
                <p className="text-gray-500 text-sm">Aucun cas pratique trouvé.</p>
              </div>
            ) : (
              <>
                <p className="text-sm text-gray-500 mb-6">{total} cas pratique(s) trouvé(s)</p>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {casPratiques.map((cas) => (
                    <div
                      key={cas.id}
                      className="bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 p-6 flex flex-col h-64"
                    >
                      <div className="flex items-center gap-3 mb-4">
                        <div className="w-10 h-10 flex-shrink-0 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                              d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
                            />
                          </svg>
                        </div>
                        <h3 className="font-semibold text-gray-900 text-sm line-clamp-2 leading-snug">
                          {cas.titre}
                        </h3>
                      </div>
                      <p className="text-xs text-gray-500 leading-relaxed flex-1 line-clamp-3 mb-4">
                        {cas.enonce}
                      </p>
                      <Link
                        href={`/cas-pratiques/${cas.id}`}
                        className="w-full py-2.5 bg-purple-600 hover:bg-purple-700 text-white text-xs font-medium rounded-xl transition-colors text-center block"
                      >
                        Voir le cas complet
                      </Link>
                    </div>
                  ))}
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="mt-10 flex items-center justify-center gap-2">
                    <button
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                      disabled={page === 1}
                      className="px-4 py-2 rounded-xl border border-gray-200 text-sm text-gray-600 hover:bg-white disabled:opacity-40 disabled:cursor-not-allowed transition-all shadow-sm"
                    >
                      Précédent
                    </button>
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                      <button
                        key={p}
                        onClick={() => setPage(p)}
                        className={`w-9 h-9 rounded-xl text-sm font-medium transition-all shadow-sm ${
                          p === page
                            ? "bg-purple-600 text-white border border-purple-600"
                            : "bg-white text-gray-600 border border-gray-200 hover:bg-gray-50"
                        }`}
                      >
                        {p}
                      </button>
                    ))}
                    <button
                      onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                      disabled={page === totalPages}
                      className="px-4 py-2 rounded-xl border border-gray-200 text-sm text-gray-600 hover:bg-white disabled:opacity-40 disabled:cursor-not-allowed transition-all shadow-sm"
                    >
                      Suivant
                    </button>
                  </div>
                )}
              </>
            )}
          </>
        )}
      </main>
      <Footer />
    </div>
  );
}
