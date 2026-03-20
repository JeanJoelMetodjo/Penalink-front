import { login as apiLogin, refreshToken } from "./api";
import Cookies from "js-cookie";


// Durée de vie du token access (à adapter selon ton Django JWT settings)
const ACCESS_TOKEN_LIFETIME = 60 * 60 * 1000; // 1 heure par défaut

export const saveTokens = (access, refresh) => {
  localStorage.setItem("access_token",  access);
  localStorage.setItem("refresh_token", refresh);
  localStorage.setItem("token_expiry",  String(Date.now() + ACCESS_TOKEN_LIFETIME));
};

export const clearTokens = () => {
  localStorage.removeItem("access_token");
  localStorage.removeItem("refresh_token");
  localStorage.removeItem("token_expiry");
};

export const getAccessToken  = () => localStorage.getItem("access_token");
export const getRefreshToken = () => localStorage.getItem("refresh_token");
export const isAuthenticated = () => !!localStorage.getItem("access_token");

export const isTokenExpired = () => {
  const expiry = localStorage.getItem("token_expiry");
  if (!expiry) return false; // Si pas d'expiry, on suppose valide
  return Date.now() > parseInt(expiry);
};

export const signIn = async (email, password) => {
  const data = await apiLogin(email, password);
  saveTokens(data.access, data.refresh);
  return data;
};

// Après getMe() dans dashboard, sauvegarder le rôle :
export const saveUserRole = (role) => {
  Cookies.set("user_role", role, { expires: 7 });
};

export const signOut = () => {
  clearTokens();
  window.location.href = "/auth/login";
};

export const refreshAccessToken = async () => {
  const refresh = getRefreshToken();
  if (!refresh) throw new Error("Aucun refresh token disponible.");
  const data = await refreshToken(refresh);
  localStorage.setItem("access_token", data.access);
  localStorage.setItem("token_expiry", String(Date.now() + ACCESS_TOKEN_LIFETIME));
  return data.access;
};

export const ensureValidToken = async () => {
  if (!isAuthenticated()) return false;
  if (!isTokenExpired()) return true; // Token encore valide
  try {
    await refreshAccessToken();
    return true;
  } catch {
    // Ne pas déconnecter ici — laisser l'utilisateur continuer
    return true;
  }
};