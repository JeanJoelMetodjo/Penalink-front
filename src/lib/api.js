const BASE_URL = process.env.NEXT_PUBLIC_API_URL;

const getHeaders = (withAuth = true) => {
  const headers = { "Content-Type": "application/json" };
  if (withAuth) {
    const token = localStorage.getItem("access_token");
    if (token) headers["Authorization"] = `Bearer ${token}`;
  }
  return headers;
};

// Rafraîchir le token et relancer la requête
const refreshAndRetry = async (fetchFn) => {
  try {
    const refresh = localStorage.getItem("refresh_token");
    if (!refresh) throw new Error("Pas de refresh token.");

    const res  = await fetch(`${BASE_URL}/refresh/`, {
      method:  "POST",
      headers: { "Content-Type": "application/json" },
      body:    JSON.stringify({ refresh }),
    });

    if (!res.ok) throw new Error("Refresh échoué.");

    const data = await res.json();
    localStorage.setItem("access_token", data.access);
    localStorage.setItem("token_expiry", String(Date.now() + 24 * 60 * 60 * 1000));

    // Relancer la requête originale avec le nouveau token
    return fetchFn();
  } catch {
    // Refresh impossible — déconnecter proprement
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
    localStorage.removeItem("token_expiry");
    window.location.href = "/auth/login";
    throw new Error("Session expirée. Veuillez vous reconnecter.");
  }
};

const handleResponse = async (res, fetchFn = null) => {
  // Token expiré → rafraîchir automatiquement
  if (res.status === 401 && fetchFn) {
    return refreshAndRetry(fetchFn);
  }

  const data = await res.json().catch(() => null);

  if (!res.ok) {
    if (data) {
      if (data.detail) throw new Error(data.detail);

      const fieldErrors = Object.entries(data)
        .map(([field, messages]) => {
          const msg = Array.isArray(messages) ? messages[0] : messages;
          const labels = {
            email:            "Email",
            nom:              "Nom",
            prenom:           "Prénom",
            mot_de_passe:     "Mot de passe",
            password:         "Mot de passe",
            otp:              "Code OTP",
            non_field_errors: "",
          };
          const label = labels[field] || field;
          return label ? `${label} : ${msg}` : msg;
        })
        .join("\n");

      if (fieldErrors) throw new Error(fieldErrors);
      if (data.error)   throw new Error(data.error);
      if (data.message) throw new Error(data.message);
    }

    const httpErrors = {
      400: "Les données envoyées sont invalides.",
      401: "Session expirée. Veuillez vous reconnecter.",
      403: "Vous n'avez pas la permission d'effectuer cette action.",
      404: "Ressource introuvable.",
      409: "Cette adresse e-mail est déjà utilisée.",
      500: "Erreur serveur. Veuillez réessayer plus tard.",
    };

    throw new Error(httpErrors[res.status] || "Une erreur est survenue.");
  }

  return data;
};

// Helper pour créer des fonctions fetch avec retry automatique
const fetchWithAuth = (url, options = {}) => {
  const fetchFn = () =>
    fetch(url, { ...options, headers: getHeaders(true) })
      .then((res) => handleResponse(res, fetchFn));
  return fetchFn();
};

// --- Auth ---

export const login = (email, password) =>
  fetch(`${BASE_URL}/login/`, {
    method:  "POST",
    headers: getHeaders(false),
    body:    JSON.stringify({ email, password }),
  }).then((res) => handleResponse(res));

export const register = (data) =>
  fetch(`${BASE_URL}/register/`, {
    method:  "POST",
    headers: getHeaders(false),
    body:    JSON.stringify(data),
  }).then((res) => handleResponse(res));

export const getMe = () =>
  fetchWithAuth(`${BASE_URL}/me/`);

export const refreshToken = (refresh) =>
  fetch(`${BASE_URL}/refresh/`, {
    method:  "POST",
    headers: getHeaders(false),
    body:    JSON.stringify({ refresh }),
  }).then((res) => handleResponse(res));

// --- Auth complémentaire ---

export const verifyEmail = (data) =>
  fetch(`${BASE_URL}/verify-email/`, {
    method:  "POST",
    headers: getHeaders(false),
    body:    JSON.stringify(data),
  }).then((res) => handleResponse(res));

export const resendOTP = (email) =>
  fetch(`${BASE_URL}/resend-otp/`, {
    method:  "POST",
    headers: getHeaders(false),
    body:    JSON.stringify({ email }),
  }).then((res) => handleResponse(res));

export const passwordReset = (email) =>
  fetch(`${BASE_URL}/password-reset/`, {
    method:  "POST",
    headers: getHeaders(false),
    body:    JSON.stringify({ email }),
  }).then((res) => handleResponse(res));

export const passwordResetConfirm = (uidb64, token, mot_de_passe) =>
  fetch(`${BASE_URL}/reset-password-confirm/${uidb64}/${token}/`, {
    method:  "POST",
    headers: getHeaders(false),
    body:    JSON.stringify({ mot_de_passe }),
  }).then((res) => handleResponse(res));

// --- Documents ---

const fetchPublic = (url) =>
  fetch(url, { headers: { "Content-Type": "application/json" } })
    .then((res) => handleResponse(res));

// export const getDocuments = (page = 1, search = "", categorie = "") => {
//   const url = `${BASE_URL}/documents/?page=${page}&search=${search}${categorie ? `&categorie=${categorie}` : ""}`;
//   return typeof window !== "undefined" && localStorage.getItem("access_token")
//     ? fetchWithAuth(url)
//     : fetchPublic(url);
// };

export const getDocuments = (page = 1, search = "", categorie = "") => {
  const url = `${BASE_URL}/documents/?page=${page}&search=${search}${categorie ? `&categorie=${categorie}` : ""}`;
  const token = typeof window !== "undefined" && localStorage.getItem("access_token");
  return token ? fetchWithAuth(url) : fetchPublic(url);
};


export const getDocument = (id) =>
  fetchWithAuth(`${BASE_URL}/documents/${id}/`);

export const downloadDocument = async (id) => {
  const doc = await getDocument(id);

  if (doc.url_finale) {
    window.open(doc.url_finale, "_blank");
    return { type: "external" };
  }

  const fetchFn = () =>
    fetch(`${BASE_URL}/documents/${id}/telecharger/`, {
      headers: getHeaders(),
    });

  const res = await fetchFn();
  if (res.status === 401) {
    await refreshAndRetry(fetchFn);
  }
  if (!res.ok) throw new Error("Erreur lors du téléchargement.");
  return { type: "file", response: res };
};

export const createDocument = (data) => {
  const fetchFn = () =>
    fetch(`${BASE_URL}/documents/`, {
      method:  "POST",
      headers: { "Authorization": `Bearer ${localStorage.getItem("access_token")}` },
      // Pas de Content-Type ici — le browser le set automatiquement avec le boundary
      body: data, // FormData directement
    }).then((res) => handleResponse(res, fetchFn));
  return fetchFn();
};

export const updateDocument = (id, data) => {
  const fetchFn = () =>
    fetch(`${BASE_URL}/documents/${id}/`, {
      method:  "PATCH",
      headers: { "Authorization": `Bearer ${localStorage.getItem("access_token")}` },
      body: data instanceof FormData ? data : JSON.stringify(data),
      ...(!(data instanceof FormData) && { headers: { ...getHeaders() } }),
    }).then((res) => handleResponse(res, fetchFn));
  return fetchFn();
};

export const deleteDocument = (id) =>
  fetchWithAuth(`${BASE_URL}/documents/${id}/`, {
    method: "DELETE",
  });

// --- Cas pratiques ---

// export const getCasPratiques = (page = 1, search = "", categorie = "") =>
//   fetchWithAuth(`${BASE_URL}/caspratiques/?page=${page}&search=${search}${categorie ? `&categorie=${categorie}` : ""}`);

export const getCasPratiques = (page = 1, search = "", categorie = "") => {
  const url = `${BASE_URL}/caspratiques/?page=${page}&search=${search}${categorie ? `&categorie=${categorie}` : ""}`;
  const token = typeof window !== "undefined" && localStorage.getItem("access_token");
  return token ? fetchWithAuth(url) : fetchPublic(url);
};


export const getCasPratique = (id) =>
  fetchWithAuth(`${BASE_URL}/caspratiques/${id}/`);

export const createCasPratique = (data) =>
  fetchWithAuth(`${BASE_URL}/caspratiques/`, {
    method: "POST",
    body:   JSON.stringify(data),
  });

export const updateCasPratique = (id, data) =>
  fetchWithAuth(`${BASE_URL}/caspratiques/${id}/`, {
    method: "PUT",
    body:   JSON.stringify(data),
  });

export const deleteCasPratique = (id) =>
  fetchWithAuth(`${BASE_URL}/caspratiques/${id}/`, {
    method: "DELETE",
  });

// --- Categories ---

  export const getCategories = (type = "") => {
  const url = `${BASE_URL}/categories/?type=${type}`;
  return typeof window !== "undefined" && localStorage.getItem("access_token")
    ? fetchWithAuth(url)
    : fetchPublic(url);
};

export const createCategorie = (data) =>
  fetchWithAuth(`${BASE_URL}/categories/`, {
    method: "POST",
    body:   JSON.stringify(data),
  });

// --- Journal d'activité ---

export const getJournalActivite = (page = 1, search = "") =>
  fetchWithAuth(`${BASE_URL}/journal-activite/?page=${page}&search=${search}`);


// --- Discussions ---

export const getDiscussions = () =>
  fetchWithAuth(`${BASE_URL}/discussions/`);

export const createDiscussion = (sujet = "Nouvelle discussion") =>
  fetchWithAuth(`${BASE_URL}/discussions/`, {
    method: "POST",
    body:   JSON.stringify({ sujet }),
  });

export const getDiscussionMessages = (id) =>
  fetchWithAuth(`${BASE_URL}/discussions/${id}/messages/`);

export const deleteDiscussion = (id) =>
  fetchWithAuth(`${BASE_URL}/discussions/${id}/`, {
    method: "DELETE",
  });

// --- Messages ---

export const createMessage = (contenu, discussionId) =>
  fetchWithAuth(`${BASE_URL}/messages/`, {
    method: "POST",
    body:   JSON.stringify({ contenu, discussion: discussionId }),
  });


  export const deleteMessage = (id) =>
  fetchWithAuth(`${BASE_URL}/messages/${id}/`, {
    method: "DELETE",
  });

  export const createAssistantMessage = (contenu, discussionId) =>
  fetchWithAuth(`${BASE_URL}/messages/assistant/`, {
    method: "POST",
    body:   JSON.stringify({ contenu, discussion: discussionId }),
  });