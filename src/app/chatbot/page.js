"use client";
export const dynamic = 'force-dynamic';

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import ReactMarkdown from "react-markdown";
import {
  getDiscussions,
  createDiscussion,
  getDiscussionMessages,
  deleteDiscussion,
  createMessage,
  createAssistantMessage,
  deleteMessage,
} from "@/lib/api";
import { signOut } from "@/lib/auth";
import { getMe } from "@/lib/api";
import { useAuth } from "@/hooks/useAuth";

const CHATBOT_URL = process.env.NEXT_PUBLIC_CHATBOT_API_URL;

export default function ChatbotPage() {
  const [user, setUser]                             = useState(null);
  const [discussions, setDiscussions]               = useState([]);
  const [activeDiscussion, setActiveDiscussion]     = useState(null);
  const [messages, setMessages]                     = useState([]);
  const [input, setInput]                           = useState("");
  const [isLoading, setIsLoading]                   = useState(false);
  const [sidebarOpen, setSidebarOpen]               = useState(true);
  const [loadingDiscussions, setLoadingDiscussions] = useState(true);
  const [sessionId, setSessionId]                   = useState("");
  const [deletingId, setDeletingId]                 = useState(null);
  const bottomRef                                   = useRef(null);
  const inputRef                                    = useRef(null);

  useAuth();

  useEffect(() => {
    getMe().then(setUser).catch(() => {});
    fetchDiscussions();
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const fetchDiscussions = async () => {
    setLoadingDiscussions(true);
    try {
      const data = await getDiscussions();
      setDiscussions(data.results || []);
    } catch {
      setDiscussions([]);
    } finally {
      setLoadingDiscussions(false);
    }
  };

  const handleSelectDiscussion = async (discussion) => {
    setActiveDiscussion(discussion);
    setMessages([]);
    try {
      const msgs = await getDiscussionMessages(discussion.id);
      const list = Array.isArray(msgs) ? msgs : msgs.results || [];
    
      const formatted = list.map((m) => ({
        id:      m.id,
        role:    m.role === "assistant" ? "assistant" : "user",
        content: m.contenu,
      }));
      setMessages(formatted);
    } catch {
      setMessages([]);
    }
  };

  const handleNewDiscussion = async () => {
    try {
      const discussion = await createDiscussion("Nouvelle discussion");
      setDiscussions((prev) => [discussion, ...prev]);
      setActiveDiscussion(discussion);
      setMessages([]);
      setSessionId("");
      inputRef.current?.focus();
    } catch {}
  };

  const handleDeleteDiscussion = async (e, id) => {
    e?.stopPropagation();
    setDeletingId(id);
    try {
      await deleteDiscussion(id);
      setDiscussions((prev) => prev.filter((d) => d.id !== id));
      if (activeDiscussion?.id === id) {
        setActiveDiscussion(null);
        setMessages([]);
      }
    } catch {} finally {
      setDeletingId(null);
    }
  };

  const handleDeleteMessage = async (id) => {
    setMessages((prev) => prev.filter((m) => m.id !== id));
    try {
      await deleteMessage(id);
    } catch {
      if (activeDiscussion) handleSelectDiscussion(activeDiscussion);
    }
  };

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const question = input.trim();
    let discussion = activeDiscussion;

    // Créer une discussion si aucune n'est active
    if (!discussion) {
      try {
        discussion = await createDiscussion(question.slice(0, 50));
        setDiscussions((prev) => [discussion, ...prev]);
        setActiveDiscussion(discussion);
      } catch { return; }
    }

    // Afficher le message utilisateur
    const userMessage = { id: Date.now(), role: "user", content: question };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsLoading(true);

    // Sauvegarder le message utilisateur dans Django
    try {
      await createMessage(question, discussion.id);
    } catch {}

    // Construire l'historique pour le chatbot
  const chatHistory = messages
     .filter((m) => m.content) // Exclure les messages vides
        .map((m) => ({
          role:    m.role === "user" ? "user" : "assistant",
          content: m.content,
        }));

      const response = await fetch(`${CHATBOT_URL}/api/v1/chat/stream`, {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({
          question:     question,
          session_id:   sessionId,
          chat_history: chatHistory, // ← Ajouter l'historique
        }),
      });   
  // Préparer le message assistant (streaming)
    const assistantId = Date.now() + 1;
    setMessages((prev) => [...prev, { id: assistantId, role: "assistant", content: "" }]);

    try {
      const response = await fetch(`${CHATBOT_URL}/api/v1/chat/stream`, {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({ question, session_id: sessionId }),
      });

      if (!response.ok) throw new Error("Erreur du chatbot.");

      const newSessionId = response.headers.get("X-Session-Id");
      if (newSessionId) setSessionId(newSessionId);

      const reader   = response.body.getReader();
      const decoder  = new TextDecoder();
      let fullAnswer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value, { stream: true });
        fullAnswer += chunk;
        setMessages((prev) =>
          prev.map((msg) =>
            msg.id === assistantId
              ? { ...msg, content: msg.content + chunk }
              : msg
          )
        );
      }

      
      // Sauvegarder la réponse assistant dans Django
      try {
        await createAssistantMessage(fullAnswer, discussion.id);
      } catch {}


      // Mettre à jour la liste des discussions
      fetchDiscussions();

    } catch {
      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === assistantId
            ? { ...msg, content: "Une erreur est survenue. Veuillez réessayer." }
            : msg
        )
      );
    } finally {
      setIsLoading(false);
      inputRef.current?.focus();
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return "";
    const date = new Date(dateStr);
    const now  = new Date();
    const days = Math.floor((now - date) / (1000 * 60 * 60 * 24));
    if (days === 0) return "Aujourd'hui";
    if (days === 1) return "Hier";
    if (days < 7)  return `Il y a ${days} jours`;
    return date.toLocaleDateString("fr-FR");
  };

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">

      {/* ── Sidebar ── */}
      <aside className={`
        flex-shrink-0 flex flex-col bg-gray-900 transition-all duration-300
        ${sidebarOpen ? "w-72" : "w-0 overflow-hidden"}
      `}>
        <div className="flex items-center justify-between px-4 py-4 border-b border-gray-700">
          <Link href="/dashboard" className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-green-600 flex items-center justify-center">
              <span className="text-white font-bold text-xs">P</span>
            </div>
            <span className="text-white font-semibold text-sm">PENALINK</span>
          </Link>
          <button onClick={() => setSidebarOpen(false)} className="text-gray-400 hover:text-white transition-colors">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 19l-7-7 7-7m8 14l-7-7 7-7" />
            </svg>
          </button>
        </div>

        <div className="px-3 py-3">
          <button
            onClick={handleNewDiscussion}
            className="w-full flex items-center gap-2 px-4 py-2.5 bg-green-600 hover:bg-green-700 text-white text-sm font-medium rounded-xl transition-colors"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Nouvelle discussion
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-3 pb-3 space-y-1">
          {loadingDiscussions ? (
            <div className="flex justify-center py-8">
              <svg className="w-5 h-5 animate-spin text-gray-400" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
              </svg>
            </div>
          ) : discussions.length === 0 ? (
            <p className="text-gray-500 text-xs text-center py-8">Aucune discussion</p>
          ) : (
            discussions.map((d) => (
              <button
                key={d.id}
                onClick={() => handleSelectDiscussion(d)}
                className={`
                  w-full group flex items-center justify-between px-3 py-2.5 rounded-xl text-left transition-colors
                  ${activeDiscussion?.id === d.id ? "bg-gray-700 text-white" : "text-gray-400 hover:bg-gray-800 hover:text-white"}
                `}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                      d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z"
                    />
                  </svg>
                  <div className="min-w-0">
                    <p className="text-xs font-medium truncate">{d.sujet || "Nouvelle discussion"}</p>
                    <p className="text-xs text-gray-500 mt-0.5">{formatDate(d.date_debut)}</p>
                  </div>
                </div>
                <button
                  onClick={(e) => handleDeleteDiscussion(e, d.id)}
                  disabled={deletingId === d.id}
                  className="flex-shrink-0 opacity-0 group-hover:opacity-100 p-1 rounded-lg hover:bg-red-500/20 text-gray-500 hover:text-red-400 transition-all"
                >
                  {deletingId === d.id ? (
                    <svg className="w-3.5 h-3.5 animate-spin" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                    </svg>
                  ) : (
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                        d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                      />
                    </svg>
                  )}
                </button>
              </button>
            ))
          )}
        </div>

        <div className="px-3 py-3 border-t border-gray-700">
          <div className="flex items-center justify-between px-3 py-2">
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-7 h-7 rounded-full bg-green-600 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                {user?.prenom?.charAt(0)}{user?.nom?.charAt(0)}
              </div>
              <span className="text-gray-300 text-xs font-medium truncate">
                {user?.prenom} {user?.nom}
              </span>
            </div>
            <button onClick={signOut} className="text-gray-500 hover:text-red-400 transition-colors flex-shrink-0" title="Déconnexion">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
                />
              </svg>
            </button>
          </div>
        </div>
      </aside>

      {/* ── Zone principale ── */}
      <div className="flex-1 flex flex-col min-w-0">

        {/* Header */}
        <header className="flex-shrink-0 flex items-center justify-between px-4 py-3 bg-white border-b border-gray-100 shadow-sm">
          <div className="flex items-center gap-3">
            {!sidebarOpen && (
              <button onClick={() => setSidebarOpen(true)} className="text-gray-500 hover:text-gray-700 transition-colors">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 5l7 7-7 7M5 5l7 7-7 7" />
                </svg>
              </button>
            )}
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-green-600 flex items-center justify-center">
                <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                    d="M3 6l3 1m0 0l-3 9a5.002 5.002 0 006.001 0M6 7l3 9M6 7l6-2m6 2l3-1m-3 1l-3 9a5.002 5.002 0 006.001 0M18 7l3 9m-3-9l-6-2m0-2v2m0 16V5m0 16H9m3 0h3"
                  />
                </svg>
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-900">Assistant Juridique</p>
                <p className="text-xs text-green-600 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-green-500 inline-block" />
                  Droit pénal béninois
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleNewDiscussion}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-gray-600 hover:text-green-700 bg-gray-50 hover:bg-green-50 border border-gray-200 hover:border-green-300 rounded-lg transition-all"
            >
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Nouvelle discussion
            </button>
            {activeDiscussion && (
              <button
                onClick={(e) => handleDeleteDiscussion(e, activeDiscussion.id)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-red-500 hover:text-red-700 bg-red-50 hover:bg-red-100 border border-red-200 rounded-lg transition-all"
              >
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                  />
                </svg>
                Supprimer
              </button>
            )}
            <Link href="/dashboard" className="text-xs text-gray-500 hover:text-gray-700 transition-colors px-3 py-1.5 rounded-lg hover:bg-gray-50">
              Retour
            </Link>
          </div>
        </header>

        {/* Zone des messages */}
        <div className="flex-1 overflow-y-auto">
          {messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center px-4 gap-6">
              <div className="w-16 h-16 rounded-2xl bg-green-100 flex items-center justify-center">
                <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                    d="M3 6l3 1m0 0l-3 9a5.002 5.002 0 006.001 0M6 7l3 9M6 7l6-2m6 2l3-1m-3 1l-3 9a5.002 5.002 0 006.001 0M18 7l3 9m-3-9l-6-2m0-2v2m0 16V5m0 16H9m3 0h3"
                  />
                </svg>
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900 mb-2">Assistant Juridique PENALINK</h2>
                <p className="text-sm text-gray-500 max-w-md">
                  Posez vos questions sur le droit pénal béninois.
                  Je m'appuie sur les textes de loi officiels pour vous répondre.
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-lg">
                {[
                  "Qu'est-ce que le vol selon le code pénal béninois ?",
                  "Quelle est la peine pour homicide volontaire ?",
                  "Quels sont les droits d'un gardé à vue ?",
                  "Comment fonctionne la légitime défense ?",
                ].map((suggestion, i) => (
                  <button
                    key={i}
                    onClick={() => { setInput(suggestion); inputRef.current?.focus(); }}
                    className="text-left text-sm px-4 py-3 rounded-xl border border-gray-200 bg-white hover:border-green-400 hover:bg-green-50 text-gray-600 hover:text-green-700 transition-all duration-200 shadow-sm"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="max-w-3xl mx-auto px-4 py-6 space-y-4">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`group flex gap-3 ${message.role === "user" ? "flex-row-reverse" : "flex-row"}`}
                >
                  {/* Avatar */}
                  <div className={`
                    flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center mt-1 text-xs font-bold
                    ${message.role === "user" ? "bg-gray-200 text-gray-600" : "bg-green-600 text-white"}
                  `}>
                    {message.role === "user" ? (
                      <span>{user?.prenom?.charAt(0)}{user?.nom?.charAt(0)}</span>
                    ) : (
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                          d="M3 6l3 1m0 0l-3 9a5.002 5.002 0 006.001 0M6 7l3 9M6 7l6-2m6 2l3-1m-3 1l-3 9a5.002 5.002 0 006.001 0M18 7l3 9m-3-9l-6-2m0-2v2m0 16V5m0 16H9m3 0h3"
                        />
                      </svg>
                    )}
                  </div>

                  {/* Contenu */}
                  <div className={`
                    flex flex-col gap-1 min-w-0
                    ${message.role === "user" ? "items-end" : "items-start"}
                  `} style={{ maxWidth: "calc(100% - 44px)" }}>

                    {/* Nom */}
                    <span className="text-xs text-gray-400 px-1">
                      {message.role === "user" ? `${user?.prenom} ${user?.nom}` : "Assistant Juridique"}
                    </span>

                    {/* Bulle */}
                    <div className={`
                      w-full px-4 py-3 rounded-2xl text-sm leading-relaxed
                      ${message.role === "user"
                        ? "bg-green-600 text-white rounded-tr-none"
                        : "bg-white text-gray-800 rounded-tl-none shadow-sm border border-gray-100"}
                    `}>
                      {message.content ? (
                        message.role === "user" ? (
                          <p className="whitespace-pre-wrap break-words">{message.content}</p>
                        ) : (
                          <div className="prose prose-sm max-w-none break-words">
                            <ReactMarkdown
                              components={{
                                h1: ({ children }) => <h1 className="text-base font-bold mt-2 mb-1">{children}</h1>,
                                h2: ({ children }) => <h2 className="text-sm font-bold mt-2 mb-1">{children}</h2>,
                                h3: ({ children }) => <h3 className="text-sm font-semibold mt-2 mb-1 text-green-700">{children}</h3>,
                                p:  ({ children }) => <p className="mb-2 last:mb-0 break-words">{children}</p>,
                                strong: ({ children }) => <strong className="font-semibold">{children}</strong>,
                                ul: ({ children }) => <ul className="list-disc list-inside mb-2 space-y-1">{children}</ul>,
                                ol: ({ children }) => <ol className="list-decimal list-inside mb-2 space-y-1">{children}</ol>,
                                li: ({ children }) => <li className="text-sm">{children}</li>,
                                hr: () => <hr className="my-2 border-gray-200" />,
                                blockquote: ({ children }) => (
                                  <blockquote className="border-l-4 border-green-400 pl-3 italic text-gray-600 my-2">
                                    {children}
                                  </blockquote>
                                ),
                              }}
                            >
                              {message.content}
                            </ReactMarkdown>
                          </div>
                        )
                      ) : (
                        <span className="flex gap-1 items-center py-1">
                          <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce [animation-delay:0ms]" />
                          <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce [animation-delay:150ms]" />
                          <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce [animation-delay:300ms]" />
                        </span>
                      )}
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity px-1">
                      <button
                        onClick={() => navigator.clipboard.writeText(message.content)}
                        className="p-1 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-colors"
                        title="Copier"
                      >
                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                            d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"
                          />
                        </svg>
                      </button>
                      <button
                        onClick={() => handleDeleteMessage(message.id)}
                        className="p-1 rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-500 transition-colors"
                        title="Supprimer"
                      >
                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                            d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                          />
                        </svg>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
              <div ref={bottomRef} />
            </div>
          )}
        </div>

        {/* Zone de saisie */}
        <div className="flex-shrink-0 bg-white border-t border-gray-100 px-4 py-4">
          <div className="max-w-3xl mx-auto">
            <div className="flex items-end gap-3 bg-gray-50 border border-gray-200 rounded-2xl px-4 py-3 focus-within:border-green-400 focus-within:ring-2 focus-within:ring-green-100 transition-all">
              <textarea
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Posez votre question juridique..."
                disabled={isLoading}
                rows={1}
                className="flex-1 resize-none bg-transparent text-sm text-gray-900 placeholder-gray-400 focus:outline-none disabled:opacity-50 max-h-40 overflow-y-auto"
                style={{ minHeight: "24px" }}
              />
              <button
                onClick={handleSend}
                disabled={!input.trim() || isLoading}
                className="flex-shrink-0 w-9 h-9 rounded-xl bg-green-600 hover:bg-green-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white flex items-center justify-center transition-colors"
              >
                {isLoading ? (
                  <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                  </svg>
                ) : (
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                  </svg>
                )}
              </button>
            </div>
            <p className="text-xs text-gray-400 text-center mt-2">
              Les réponses sont basées sur les textes de loi béninois. Consultez un professionnel pour des conseils juridiques personnels.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}