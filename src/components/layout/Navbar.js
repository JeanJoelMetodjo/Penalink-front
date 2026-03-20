"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { isAuthenticated, signOut } from "@/lib/auth";
import { getMe } from "@/lib/api";

export default function Navbar() {
  const [menuOpen, setMenuOpen]   = useState(false);
  const [user, setUser]           = useState(null);
  const [scrolled, setScrolled]   = useState(false);
  const [connected, setConnected] = useState(false);
  const pathname                  = usePathname();

  useEffect(() => {
    const auth = isAuthenticated();
    setConnected(auth);

    if (auth) {
      getMe().then(setUser).catch(() => {});
    }

    const handleScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const guestLinks = [
    { href: "/",              label: "Accueil" },
    { href: "/documentation", label: "Documentation" },
    { href: "/cas-pratiques", label: "Cas pratiques" },
  ];

  const userLinks = [
    { href: "/dashboard",     label: "Accueil" },
    { href: "/documentation", label: "Documentation" },
    { href: "/cas-pratiques", label: "Cas pratiques" },
    { href: "/chatbot",       label: "Assistant IA" },
  ];

  const adminLinks = [
    { href: "/dashboard",           label: "Tableau de bord" },
    { href: "/admin/documents",     label: "Documents" },
    { href: "/admin/cas-pratiques", label: "Cas pratiques" },
    { href: "/admin/categories",    label: "Catégories" },
    { href: "/chatbot",             label: "Assistant IA" },
  ];

  const links = !connected
    ? guestLinks
    : user?.role === "admin"
    ? adminLinks
    : userLinks;

  const isActive = (href) => {
    if (href === "/dashboard" || href === "/") return pathname === href;
    return pathname.startsWith(href);
  };

  return (
    <nav className={`
      fixed top-0 left-0 right-0 z-40 transition-all duration-300
      ${scrolled
        ? "bg-white/95 backdrop-blur-md shadow-sm border-b border-gray-100"
        : "bg-white border-b border-gray-100"}
    `}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">

          {/* Logo */}
          <Link
            href={connected ? "/dashboard" : "/"}
            className="flex items-center gap-2"
          >
            <div className="w-8 h-8 rounded-lg bg-green-600 flex items-center justify-center">
              <span className="text-white font-bold text-sm">P</span>
            </div>
            <span className="font-bold text-gray-900 text-lg tracking-tight">
              PENALINK
            </span>
          </Link>

          {/* Links desktop */}
          <div className="hidden md:flex items-center gap-1">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`
                  relative px-4 py-2 rounded-lg text-sm font-medium transition-all duration-150
                  ${isActive(link.href)
                    ? "text-green-700"
                    : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"}
                `}
              >
                {link.label}
                {isActive(link.href) && (
                  <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-5 h-0.5 bg-green-600 rounded-full" />
                )}
              </Link>
            ))}
          </div>

          {/* Actions desktop */}
          <div className="hidden md:flex items-center gap-3">
            {connected ? (
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-green-100 text-green-700 flex items-center justify-center text-xs font-bold">
                    {user?.prenom?.charAt(0)}{user?.nom?.charAt(0)}
                  </div>
                  <span className="text-sm text-gray-700 font-medium">
                    {user?.prenom} {user?.nom}
                  </span>
                </div>
                <button
                  onClick={signOut}
                  className="text-sm text-red-500 hover:text-red-700 font-medium transition-colors flex items-center gap-1"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                      d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
                    />
                  </svg>
                  Déconnexion
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  href="/auth/login"
                  className={`
                    relative px-4 py-2 text-sm font-medium transition-all rounded-lg
                    ${isActive("/auth/login")
                      ? "text-green-700 bg-green-50"
                      : "text-gray-700 hover:text-gray-900 hover:bg-gray-50"}
                  `}
                >
                  Connexion
                  {isActive("/auth/login") && (
                    <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-5 h-0.5 bg-green-600 rounded-full" />
                  )}
                </Link>
                <Link
                  href="/auth/register"
                  className="px-4 py-2 text-sm font-medium bg-green-600 hover:bg-green-700 text-white rounded-xl transition-colors shadow-sm"
                >
                  Inscription
                </Link>
              </div>
            )}
          </div>

          {/* Burger mobile */}
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="md:hidden w-9 h-9 flex items-center justify-center rounded-lg hover:bg-gray-100 transition-colors"
          >
            <svg className="w-5 h-5 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {menuOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {/* Menu mobile */}
      {menuOpen && (
        <div className="md:hidden border-t border-gray-100 bg-white px-4 py-3 space-y-1">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMenuOpen(false)}
              className={`
                flex items-center justify-between px-4 py-2.5 rounded-xl text-sm font-medium transition-colors
                ${isActive(link.href)
                  ? "bg-green-50 text-green-700"
                  : "text-gray-600 hover:bg-gray-50"}
              `}
            >
              {link.label}
              {isActive(link.href) && (
                <span className="w-2 h-2 rounded-full bg-green-500" />
              )}
            </Link>
          ))}

          <div className="pt-2 border-t border-gray-100 space-y-1">
            {connected ? (
              <>
                <div className="flex items-center gap-2 px-4 py-2">
                  <div className="w-8 h-8 rounded-full bg-green-100 text-green-700 flex items-center justify-center text-xs font-bold">
                    {user?.prenom?.charAt(0)}{user?.nom?.charAt(0)}
                  </div>
                  <span className="text-sm text-gray-700 font-medium">
                    {user?.prenom} {user?.nom}
                  </span>
                </div>
                <button
                  onClick={signOut}
                  className="w-full text-left px-4 py-2.5 rounded-xl text-sm font-medium text-red-500 hover:bg-red-50 transition-colors flex items-center gap-2"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                      d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
                    />
                  </svg>
                  Déconnexion
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/auth/login"
                  onClick={() => setMenuOpen(false)}
                  className="block px-4 py-2.5 rounded-xl text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors"
                >
                  Connexion
                </Link>
                <Link
                  href="/auth/register"
                  onClick={() => setMenuOpen(false)}
                  className="block px-4 py-2.5 rounded-xl text-sm font-medium bg-green-600 text-white hover:bg-green-700 transition-colors text-center"
                >
                  Inscription
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}