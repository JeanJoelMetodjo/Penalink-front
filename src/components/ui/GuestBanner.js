import Link from "next/link";

export default function GuestBanner() {
  return (
    <div className="bg-green-50 border border-green-200 rounded-2xl p-6 mb-8 flex flex-col sm:flex-row items-center justify-between gap-4">
      <div className="flex items-center gap-4">
        <div className="w-12 h-12 rounded-xl bg-green-100 text-green-600 flex items-center justify-center flex-shrink-0">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
              d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
            />
          </svg>
        </div>
        <div>
          <p className="font-semibold text-gray-900 text-sm">
            Connectez-vous pour accéder à toutes les fonctionnalités
          </p>
          <p className="text-xs text-gray-500 mt-0.5">
            Téléchargement, lecture complète et accès à l'assistant IA réservés aux membres.
          </p>
        </div>
      </div>
      <div className="flex gap-2 flex-shrink-0">
        <Link
          href="/auth/login"
          className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white text-sm font-medium rounded-xl transition-colors shadow-sm"
        >
          Se connecter
        </Link>
        <Link
          href="/auth/register"
          className="px-4 py-2 bg-white hover:bg-gray-50 text-gray-700 text-sm font-medium rounded-xl border border-gray-200 transition-colors"
        >
          S'inscrire
        </Link>
      </div>
    </div>
  );
}