"use client";

export const dynamic = 'force-dynamic';

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  getMe,
  getDocuments,
  getCasPratiques,
  getJournalActivite,
  downloadDocument,
} from "@/lib/api";
import { isAuthenticated, signOut, saveUserRole } from "@/lib/auth";
import { useAuth } from "@/hooks/useAuth";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import Loader from "@/components/ui/Loader";


export default function DashboardPage() {
  const router                          = useRouter();
  const [user, setUser]                 = useState(null);
  const [documents, setDocuments]       = useState([]);
  const [casPratiques, setCasPratiques] = useState([]);
  const [activites, setActivites]       = useState([]);
  const [stats, setStats]               = useState({
    documents: 0, casPratiques: 0, activites: 0,
  });
  const [loading, setLoading]           = useState(true);
  const [downloading, setDownloading]   = useState(null);
  const docsRef                         = useRef(null);
  const casRef                          = useRef(null);

  useAuth();

  useEffect(() => {
    if (!isAuthenticated()) {
      router.push("/auth/login");
      return;
    }

      const fetchData = async () => {
      try {
        const [me, docs, cas] = await Promise.all([
          getMe(),
          getDocuments(1, ""),
          getCasPratiques(1, ""),
        ]);
        setUser(me);
        setDocuments(docs.results   || []);
        setCasPratiques(cas.results || []);
        setStats((prev) => ({
          ...prev,
          documents:    docs.count || 0,
          casPratiques: cas.count  || 0,
        }));

        saveUserRole(me.role);

        if (me.role === "admin") {
          const journal = await getJournalActivite(1, "");
          setActivites(journal.results || []);
          setStats((prev) => ({
            ...prev,
            activites: journal.count || 0,
          }));
        }
      } catch (err) {
        // Ne jamais déconnecter automatiquement sur une erreur réseau
        console.error("Erreur chargement dashboard:", err);
        setLoading(false);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const scroll = (ref, direction) => {
    if (ref.current) {
      ref.current.scrollBy({
        left:     direction === "left" ? -320 : 320,
        behavior: "smooth",
      });
    }
  };

  const handleDownload = async (id, titre) => {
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

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <Loader text="Chargement de votre espace..." />
      </div>
    );
  }

  const isAdmin = user?.role === "admin";

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main className="pt-16">
        {isAdmin
          ? <AdminDashboard user={user} stats={stats} activites={activites} documents={documents} casPratiques={casPratiques} />
          : <UserDashboard user={user} stats={stats} documents={documents} casPratiques={casPratiques} docsRef={docsRef} casRef={casRef} scroll={scroll} handleDownload={handleDownload} downloading={downloading} />
        }
      </main>
      <Footer />
    </div>
  );
}

// ─── Dashboard Utilisateur ────────────────────────────────────────────────────

function UserDashboard({ user, stats, documents, casPratiques, docsRef, casRef, scroll, handleDownload, downloading }) {
  return (
    <>
      {/* Hero */}
      <section className="relative py-16 overflow-hidden bg-white">
        <div className="absolute inset-0 bg-gradient-to-br from-green-50 via-white to-white" />
        <div className="absolute top-0 right-0 w-96 h-96 bg-green-100 rounded-full blur-3xl opacity-40 -translate-y-1/2 translate-x-1/2" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-green-50 rounded-full blur-3xl opacity-60" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-green-100 text-green-700 text-xs font-medium mb-4">
                <span className="w-1.5 h-1.5 rounded-full bg-green-500" />
                Plateforme juridique béninoise
              </span>
              <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 leading-tight mb-4">
                Bonjour, {user?.prenom} {user?.nom}
              </h1>
              <p className="text-base text-gray-500 leading-relaxed mb-6 max-w-lg">
                Bienvenue sur votre espace PENALINK. Accédez aux ressources
                juridiques béninoises, explorez les cas pratiques et posez
                vos questions à l'assistant IA.
              </p>
              <div className="flex flex-wrap gap-3">
                <Link href="/chatbot" className="px-5 py-2.5 bg-green-600 hover:bg-green-700 text-white text-sm font-medium rounded-xl transition-all duration-200 shadow-sm hover:shadow-md">
                  Accéder à l'assistant IA
                </Link>
                <Link href="/documentation" className="px-5 py-2.5 bg-white hover:bg-gray-50 text-gray-700 text-sm font-medium rounded-xl border border-gray-200 transition-all duration-200 shadow-sm">
                  Voir la documentation
                </Link>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {[
                { label: "Documents disponibles", value: stats.documents,    color: "text-green-600"  },
                { label: "Cas pratiques",          value: stats.casPratiques, color: "text-blue-600"   },
                { label: "Disponibilité",          value: "24h/24",           color: "text-purple-600" },
                { label: "Code pénal béninois",    value: "2018",             color: "text-orange-600" },
              ].map((stat, i) => (
                <div key={i} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
                  <p className={`text-2xl font-bold mb-1 ${stat.color}`}>{stat.value}</p>
                  <p className="text-xs text-gray-500">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Documents */}
      <section className="py-12 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-xl font-bold text-gray-900">Documentation juridique</h2>
              <p className="text-sm text-gray-500 mt-0.5">{stats.documents} document(s) disponible(s)</p>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={() => scroll(docsRef, "left")} className="w-9 h-9 rounded-full bg-white border border-gray-200 shadow-sm flex items-center justify-center text-gray-500 hover:text-green-600 hover:border-green-300 transition-all">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
              </button>
              <button onClick={() => scroll(docsRef, "right")} className="w-9 h-9 rounded-full bg-white border border-gray-200 shadow-sm flex items-center justify-center text-gray-500 hover:text-green-600 hover:border-green-300 transition-all">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
              </button>
              <Link href="/documentation" className="px-4 py-2 text-sm font-medium text-green-600 hover:text-green-700 bg-white border border-green-200 rounded-xl hover:bg-green-50 transition-all">
                Voir plus
              </Link>
            </div>
          </div>
          <div ref={docsRef} className="flex gap-6 overflow-x-auto pb-4 scroll-smooth" style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}>
            {documents.length === 0 ? (
              <div className="flex-shrink-0 w-full text-center py-12 text-gray-400 text-sm">Aucun document disponible.</div>
            ) : (
              documents.map((doc) => (
                <div key={doc.id} className="flex-shrink-0 w-80 h-64 bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 p-6 flex flex-col">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 flex-shrink-0 rounded-xl bg-green-50 text-green-600 flex items-center justify-center">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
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
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                        Télécharger
                      </>
                    )}
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </section>

      {/* Cas pratiques */}
      <section className="py-12 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-xl font-bold text-gray-900">Cas pratiques</h2>
              <p className="text-sm text-gray-500 mt-0.5">{stats.casPratiques} cas pratique(s) disponible(s)</p>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={() => scroll(casRef, "left")} className="w-9 h-9 rounded-full bg-white border border-gray-200 shadow-sm flex items-center justify-center text-gray-500 hover:text-purple-600 hover:border-purple-300 transition-all">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
              </button>
              <button onClick={() => scroll(casRef, "right")} className="w-9 h-9 rounded-full bg-white border border-gray-200 shadow-sm flex items-center justify-center text-gray-500 hover:text-purple-600 hover:border-purple-300 transition-all">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
              </button>
              <Link href="/cas-pratiques" className="px-4 py-2 text-sm font-medium text-purple-600 hover:text-purple-700 bg-white border border-purple-200 rounded-xl hover:bg-purple-50 transition-all">
                Voir plus
              </Link>
            </div>
          </div>
          <div ref={casRef} className="flex gap-6 overflow-x-auto pb-4 scroll-smooth" style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}>
            {casPratiques.length === 0 ? (
              <div className="flex-shrink-0 w-full text-center py-12 text-gray-400 text-sm">Aucun cas pratique disponible.</div>
            ) : (
              casPratiques.map((cas) => (
                <div key={cas.id} className="flex-shrink-0 w-80 h-64 bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 p-6 flex flex-col">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 flex-shrink-0 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" /></svg>
                    </div>
                    <h3 className="font-semibold text-gray-900 text-sm line-clamp-2 leading-snug">{cas.titre}</h3>
                  </div>
                  <p className="text-xs text-gray-500 leading-relaxed flex-1 line-clamp-3 mb-4">{cas.enonce}</p>
                  <Link href={`/cas-pratiques/${cas.id}`} className="w-full py-2.5 bg-purple-600 hover:bg-purple-700 text-white text-xs font-medium rounded-xl transition-colors text-center">
                    Voir le cas complet
                  </Link>
                </div>
              ))
            )}
          </div>
        </div>
      </section>
    </>
  );
}

// ─── Dashboard Admin ──────────────────────────────────────────────────────────

function AdminDashboard({ user, stats, activites, documents, casPratiques }) {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">

      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">
          Tableau de bord — Administration
        </h1>
        <p className="text-sm text-gray-500 mt-1">
          Bonjour {user?.prenom} {user?.nom}, bienvenue dans votre espace d'administration.
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-10">
        {[
          {
            label: "Documents",
            value: stats.documents,
            color: "bg-green-50 text-green-600 border-green-100",
            icon: (
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            ),
          },
          {
            label: "Cas pratiques",
            value: stats.casPratiques,
            color: "bg-purple-50 text-purple-600 border-purple-100",
            icon: (
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
              </svg>
            ),
          },
          {
            label: "Activités enregistrées",
            value: stats.activites,
            color: "bg-blue-50 text-blue-600 border-blue-100",
            icon: (
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
            ),
          },
        ].map((stat, i) => (
          <div key={i} className={`rounded-2xl border p-6 flex items-center gap-4 ${stat.color}`}>
            <div className="w-12 h-12 rounded-xl bg-white flex items-center justify-center shadow-sm">
              {stat.icon}
            </div>
            <div>
              <p className="text-3xl font-bold">{stat.value}</p>
              <p className="text-sm font-medium mt-0.5 opacity-80">{stat.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Accès rapide */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-10">
        {[
          {
            href:        "/admin/documents",
            label:       "Gérer les documents",
            description: "Ajouter, modifier ou supprimer des documents juridiques.",
            color:       "border-green-200 hover:border-green-400",
            iconColor:   "bg-green-50 text-green-600",
            icon: (
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            ),
          },
          {
            href:        "/admin/cas-pratiques",
            label:       "Gérer les cas pratiques",
            description: "Ajouter, modifier ou supprimer des cas pratiques.",
            color:       "border-purple-200 hover:border-purple-400",
            iconColor:   "bg-purple-50 text-purple-600",
            icon: (
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
              </svg>
            ),
          },
        ].map((item, i) => (
          <Link
            key={i}
            href={item.href}
            className={`bg-white rounded-2xl border ${item.color} shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 p-6 flex items-center gap-4`}
          >
            <div className={`w-12 h-12 rounded-xl ${item.iconColor} flex items-center justify-center`}>
              {item.icon}
            </div>
            <div>
              <p className="font-semibold text-gray-900 text-sm">{item.label}</p>
              <p className="text-xs text-gray-500 mt-0.5">{item.description}</p>
            </div>
            <svg className="w-4 h-4 text-gray-400 ml-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </Link>
        ))}
      </div>

      {/* Journal d'activité */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden mb-10">
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
          <h2 className="font-semibold text-gray-900">Journal d'activité récent</h2>
          <span className="text-xs text-gray-500">{stats.activites} activité(s) au total</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 text-left">
                <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Adresse IP</th>
                <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Chemin</th>
                <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Méthode</th>
                <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {activites.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-6 py-8 text-center text-gray-400 text-xs">Aucune activité enregistrée.</td>
                </tr>
              ) : (
                activites.slice(0, 10).map((a) => (
                  <tr key={a.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-3 text-gray-700 font-mono text-xs">{a.ip}</td>
                    <td className="px-6 py-3 text-gray-600 text-xs truncate max-w-xs">{a.chemin}</td>
                    <td className="px-6 py-3">
                      <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${
                        a.method === "GET"    ? "bg-green-50 text-green-700"  :
                        a.method === "POST"   ? "bg-blue-50 text-blue-700"   :
                        a.method === "DELETE" ? "bg-red-50 text-red-700"     :
                        "bg-orange-50 text-orange-700"
                      }`}>
                        {a.method}
                      </span>
                    </td>
                    <td className="px-6 py-3 text-gray-500 text-xs">
                      {new Date(a.horodatage).toLocaleString("fr-FR")}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Aperçu documents */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden mb-6">
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
          <h2 className="font-semibold text-gray-900">Derniers documents</h2>
          <Link href="/admin/documents" className="text-xs text-green-600 hover:text-green-700 font-medium">
            Gérer →
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 text-left">
                <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Titre</th>
                <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Description</th>
                <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {documents.length === 0 ? (
                <tr><td colSpan={3} className="px-6 py-8 text-center text-gray-400 text-xs">Aucun document.</td></tr>
              ) : (
                documents.slice(0, 5).map((doc) => (
                  <tr key={doc.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-3 font-medium text-gray-900 text-sm">{doc.titre}</td>
                    <td className="px-6 py-3 text-gray-500 text-xs max-w-xs truncate">{doc.description}</td>
                    <td className="px-6 py-3">
                      <div className="flex items-center gap-2">
                        <Link href={`/admin/documents?edit=${doc.id}`} className="px-3 py-1 bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-medium rounded-lg transition-colors">Modifier</Link>
                        <Link href={`/admin/documents?delete=${doc.id}`} className="px-3 py-1 bg-red-50 hover:bg-red-100 text-red-700 text-xs font-medium rounded-lg transition-colors">Supprimer</Link>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Aperçu cas pratiques */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
          <h2 className="font-semibold text-gray-900">Derniers cas pratiques</h2>
          <Link href="/admin/cas-pratiques" className="text-xs text-purple-600 hover:text-purple-700 font-medium">
            Gérer →
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 text-left">
                <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Titre</th>
                <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Énoncé</th>
                <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {casPratiques.length === 0 ? (
                <tr><td colSpan={3} className="px-6 py-8 text-center text-gray-400 text-xs">Aucun cas pratique.</td></tr>
              ) : (
                casPratiques.slice(0, 5).map((cas) => (
                  <tr key={cas.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-3 font-medium text-gray-900 text-sm">{cas.titre}</td>
                    <td className="px-6 py-3 text-gray-500 text-xs max-w-xs truncate">{cas.enonce}</td>
                    <td className="px-6 py-3">
                      <div className="flex items-center gap-2">
                        <Link href={`/admin/documents?edit=${cas.id}`} className="px-3 py-1 bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-medium rounded-lg transition-colors">Modifier</Link>
                        <Link href={`/admin/documents?delete=${cas.id}`} className="px-3 py-1 bg-red-50 hover:bg-red-100 text-red-700 text-xs font-medium rounded-lg transition-colors">Supprimer</Link>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}