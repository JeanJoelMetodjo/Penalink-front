"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getDocuments, getCategories, downloadDocument } from "@/lib/api";
import { isAuthenticated } from "@/lib/auth";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import Loader from "@/components/ui/Loader";
import CategoryFilter from "@/components/ui/CategoryFilter";

export default function DocumentationPage() {
  const [documents, setDocuments]     = useState([]);
  const [categories, setCategories]   = useState([]);
  const [total, setTotal]             = useState(0);
  const [page, setPage]               = useState(1);
  const [search, setSearch]           = useState("");
  const [categorie, setCategorie]     = useState("");
  const [loading, setLoading]         = useState(false);
  const [downloading, setDownloading] = useState(null);
  const [connected, setConnected]     = useState(false);
  const router = useRouter();

  const PER_PAGE = 9;

  useEffect(() => {
    const auth = isAuthenticated();
    setConnected(auth);
    if (auth) {
      setLoading(true);
      fetchDocuments();
      fetchCategories();
    }
  }, []);

  useEffect(() => {
    if (connected) fetchDocuments();
  }, [page, search, categorie]);

  const fetchDocuments = async () => {
    setLoading(true);
    try {
      const data = await getDocuments(page, search, categorie);
      setDocuments(data.results || []);
      setTotal(data.count       || 0);
    } catch {
      setDocuments([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const data = await getCategories("document");
      setCategories(data.results || []);
    } catch {}
  };

  const handleCategorieChange = (id) => {
    setCategorie(id);
    setPage(1);
  };

  const handleDownload = async (id, titre) => {
    if (!connected) return;
    setDownloading(id);
    try {
      const result = await downloadDocument(id);
      if (result.type === "external") return;
      const blob = await result.response.blob();
      const url  = window.URL.createObjectURL(blob);
      const a    = document.createElement("a");
      a.href     = url;
      a.download = `${titre}.pdf`;
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      alert(err.message || "Erreur lors du téléchargement.");
    } finally {
      setDownloading(null);
    }
  };

  const totalPages = Math.ceil(total / PER_PAGE);

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-16">

        {/* Header */}
        <div className="mb-10">
          <div className="flex items-center gap-2 text-sm text-gray-500 mb-2">
            <Link href="/" className="hover:text-green-600 transition-colors">Accueil</Link>
            <span>/</span>
            <span className="text-gray-900 font-medium">Documentation</span>
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Documentation juridique</h1>
          <p className="text-gray-500 max-w-xl">
            Accédez aux textes de loi, codes et règlements en vigueur au Bénin.
          </p>
        </div>

        {!connected ? (
          /* Login wall */
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-12 text-center max-w-lg mx-auto mt-16">
            <div className="w-16 h-16 rounded-full bg-green-50 flex items-center justify-center mx-auto mb-6">
              <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                  d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                />
              </svg>
            </div>
            <h2 className="text-xl font-bold text-gray-900 mb-3">Accès réservé aux membres</h2>
            <p className="text-gray-500 text-sm mb-8 leading-relaxed">
              Connectez-vous pour accéder à l'ensemble de la documentation juridique béninoise —
              textes de loi, codes, règlements et décrets officiels.
            </p>
            <div className="flex gap-3 justify-center">
              <Link
                href="/auth/login"
                className="px-5 py-2.5 bg-green-600 hover:bg-green-700 text-white text-sm font-medium rounded-xl transition-colors shadow-sm"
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
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 mb-6 space-y-3">
              <div className="relative">
                <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                <input
                  type="text"
                  value={search}
                  onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                  placeholder="Rechercher un document juridique..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all"
                />
              </div>
              {categories.length > 0 && (
                <CategoryFilter categories={categories} selected={categorie} onChange={handleCategorieChange} />
              )}
            </div>

            {/* Résultats */}
            {loading ? (
              <div className="py-20 flex justify-center">
                <Loader text="Chargement des documents..." />
              </div>
            ) : documents.length === 0 ? (
              <div className="py-20 text-center">
                <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-4">
                  <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
                <p className="text-gray-500 text-sm">Aucun document trouvé.</p>
              </div>
            ) : (
              <>
                <p className="text-sm text-gray-500 mb-6">{total} document(s) disponible(s)</p>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {documents.map((doc) => (
                    <div key={doc.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 p-6 flex flex-col h-64">
                      <div className="flex items-center gap-3 mb-4">
                        <div className="w-10 h-10 flex-shrink-0 rounded-xl bg-green-50 text-green-600 flex items-center justify-center">
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                          </svg>
                        </div>
                        <h3 className="font-semibold text-gray-900 text-sm line-clamp-2 leading-snug">{doc.titre}</h3>
                      </div>
                      <p className="text-xs text-gray-500 leading-relaxed flex-1 line-clamp-3 mb-4">{doc.description}</p>

                      <button
                        onClick={() => handleDownload(doc.id, doc.titre)}
                        disabled={downloading === doc.id}
                        className="w-full py-2.5 bg-green-600 hover:bg-green-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white text-xs font-medium rounded-xl transition-colors flex items-center justify-center gap-2"
                      >
                        {downloading === doc.id ? (
                          <>
                            <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                            </svg>
                            Téléchargement...
                          </>
                        ) : (
                          <>
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                            </svg>
                            Télécharger
                          </>
                        )}
                      </button>
                    </div>
                  ))}
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="mt-10 flex items-center justify-center gap-2">
                    <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1} className="px-4 py-2 rounded-xl border border-gray-200 text-sm text-gray-600 hover:bg-white disabled:opacity-40 disabled:cursor-not-allowed transition-all shadow-sm">
                      Précédent
                    </button>
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                      <button key={p} onClick={() => setPage(p)} className={`w-9 h-9 rounded-xl text-sm font-medium transition-all shadow-sm ${p === page ? "bg-green-600 text-white border border-green-600" : "bg-white text-gray-600 border border-gray-200 hover:bg-gray-50"}`}>
                        {p}
                      </button>
                    ))}
                    <button onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page === totalPages} className="px-4 py-2 rounded-xl border border-gray-200 text-sm text-gray-600 hover:bg-white disabled:opacity-40 disabled:cursor-not-allowed transition-all shadow-sm">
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
