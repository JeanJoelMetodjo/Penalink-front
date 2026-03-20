"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { isAuthenticated, ensureValidToken } from "@/lib/auth";

export function useAuth() {
  const router = useRouter();

  useEffect(() => {
    // Vérifier seulement si l'utilisateur est connecté
    if (!isAuthenticated()) {
      router.push("/auth/login");
      return;
    }

    // Renouveler le token en arrière-plan sans déconnecter
    ensureValidToken().catch(() => {});

    // Vérifier toutes les 30 minutes
    const interval = setInterval(() => {
      if (!isAuthenticated()) {
        router.push("/auth/login");
      } else {
        ensureValidToken().catch(() => {});
      }
    }, 30 * 60 * 1000);

    return () => clearInterval(interval);
  }, []);
}