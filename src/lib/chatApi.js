/**
 * chatApi.js
 * ----------
 * Fonctions d'appel à l'API du chatbot juridique.
 */

const BASE_URL = process.env.NEXT_PUBLIC_CHATBOT_API_URL;

/**
 * Envoie une question au chatbot et retourne la réponse complète.
 */
export async function sendMessage(question, sessionId = "") {
  const response = await fetch(`${BASE_URL}/api/v1/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      question,
      session_id: sessionId,
    }),
  });

  if (!response.ok) {
    throw new Error("Erreur lors de la communication avec le chatbot.");
  }

  return await response.json();
  // Retourne : { answer, sources, session_id }
}

/**
 * Envoie une question et retourne la réponse en streaming.
 */
export async function sendMessageStream(question, sessionId = "", onChunk) {
  const response = await fetch(`${BASE_URL}/api/v1/chat/stream`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      question,
      session_id: sessionId,
    }),
  });

  if (!response.ok) {
    throw new Error("Erreur lors du streaming.");
  }

  // Récupérer le session_id depuis les headers
  const newSessionId = response.headers.get("X-Session-Id");

  // Lire le stream chunk par chunk
  const reader = response.body.getReader();
  const decoder = new TextDecoder();

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    const chunk = decoder.decode(value, { stream: true });
    onChunk(chunk);  // Callback appelé à chaque morceau de texte
  }

  return newSessionId;
}

/**
 * Réinitialise une conversation.
 */
export async function resetSession(sessionId) {
  const response = await fetch(
    `${BASE_URL}/api/v1/chat/session/${sessionId}`,
    { method: "DELETE" }
  );

  if (!response.ok) {
    throw new Error("Erreur lors de la réinitialisation.");
  }

  return await response.json();
}

/**
 * Vérifie que le chatbot est opérationnel.
 */
export async function checkHealth() {
  const response = await fetch(`${BASE_URL}/api/v1/chat/health`);
  return await response.json();
}