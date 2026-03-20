"use client"; 

/**
 * useChat.js
 * ----------
 * Hook personnalisé pour gérer l'état et la logique du chatbot.
 */

import { useState, useRef } from "react";
import { sendMessageStream, resetSession } from "@/lib/chatApi";

export function useChat() {
  const [messages, setMessages]     = useState([]);
  const [isLoading, setIsLoading]   = useState(false);
  const [sessionId, setSessionId]   = useState("");
  const [error, setError]           = useState(null);
  const bottomRef                   = useRef(null);

  // Scroll automatique vers le bas
  const scrollToBottom = () => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  // Envoyer un message
  const sendMessage = async (question) => {
    if (!question.trim() || isLoading) return;

    // Ajouter le message utilisateur
    const userMessage = {
      id      : Date.now(),
      role    : "user",
      content : question,
    };

    setMessages((prev) => [...prev, userMessage]);
    setIsLoading(true);
    setError(null);

    // Préparer le message assistant (streaming)
    const assistantMessage = {
      id      : Date.now() + 1,
      role    : "assistant",
      content : "",
      sources : [],
    };

    setMessages((prev) => [...prev, assistantMessage]);

    try {
      const newSessionId = await sendMessageStream(
        question,
        sessionId,
        (chunk) => {
          // Mise à jour chunk par chunk
          setMessages((prev) =>
            prev.map((msg) =>
              msg.id === assistantMessage.id
                ? { ...msg, content: msg.content + chunk }
                : msg
            )
          );
          scrollToBottom();
        }
      );

      // Sauvegarder le session_id
      if (newSessionId) setSessionId(newSessionId);

    } catch (err) {
      setError("Une erreur est survenue. Veuillez réessayer.");
      // Supprimer le message assistant vide en cas d'erreur
      setMessages((prev) =>
        prev.filter((msg) => msg.id !== assistantMessage.id)
      );
    } finally {
      setIsLoading(false);
      scrollToBottom();
    }
  };

  // Réinitialiser la conversation
  const resetChat = async () => {
    if (sessionId) {
      await resetSession(sessionId);
    }
    setMessages([]);
    setSessionId("");
    setError(null);
  };

  return {
    messages,
    isLoading,
    error,
    sessionId,
    bottomRef,
    sendMessage,
    resetChat,
  };
}