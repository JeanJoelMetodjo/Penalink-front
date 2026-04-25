"use client";
export const dynamic = "force-dynamic";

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

// ── Icônes inline ─────────────────────────────────────────────────────────────

const IconCompose = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
      d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
    />
  </svg>
);

const IconChat = () => (
  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
      d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
    />
  </svg>
);

const IconTrash = () => (
  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
      d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
    />
  </svg>
);

const IconSend = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
  </svg>
);

const IconSidebar = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
      d="M4 6h16M4 12h16M4 18h7"
    />
  </svg>
);

const IconLogout = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
      d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
    />
  </svg>
);

const Spinner = ({ className = "w-4 h-4" }) => (
  <svg className={`animate-spin ${className}`} fill="none" viewBox="0 0 24 24">
    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
  </svg>
);

// ── Logo assistant ─────────────────────────────────────────────────────────────

const AssistantAvatar = () => (
  <div className="flex-shrink-0 w-7 h-7 rounded-full bg-green-600 flex items-center justify-center mt-0.5">
    <svg className="w-3.5 h-3.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
        d="M3 6l3 1m0 0l-3 9a5.002 5.002 0 006.001 0M6 7l3 9M6 7l6-2m6 2l3-1m-3 1l-3 9a5.002 5.002 0 006.001 0M18 7l3 9m-3-9l-6-2m0-2v2m0 16V5m0 16H9m3 0h3"
      />
    </svg>
  </div>
);

// ── Regroupement des discussions par date ─────────────────────────────────────

function groupByDate(discussions) {
  const now   = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  const groups = { "Aujourd'hui": [], "Hier": [], "7 derniers jours": [], "Plus ancien": [] };

  discussions.forEach((d) => {
    const date    = new Date(d.date_debut);
    const dateDay = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    const diff    = Math.floor((today - dateDay) / (1000 * 60 * 60 * 24));

    if (diff === 0)       groups["Aujourd'hui"].push(d);
    else if (diff === 1)  groups["Hier"].push(d);
    else if (diff <= 7)   groups["7 derniers jours"].push(d);
    else                  groups["Plus ancien"].push(d);
  });

  return Object.entries(groups).filter(([, items]) => items.length > 0);
}

// ── Composant principal ────────────────────────────────────────────────────────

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
  const [copiedId, setCopiedId]                     = useState(null);
  const bottomRef                                   = useRef(null);
  const inputRef                                    = useRef(null);
  const textareaRef                                 = useRef(null);

  useAuth();

  useEffect(() => {
    getMe().then(setUser).catch(() => {});
    fetchDiscussions();
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Auto-resize textarea
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = Math.min(el.scrollHeight, 160) + "px";
  }, [input]);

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
      setMessages(list.map((m) => ({
        id:      m.id,
        role:    m.role === "assistant" ? "assistant" : "user",
        content: m.contenu,
      })));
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

  const handleCopy = (id, content) => {
    navigator.clipboard.writeText(content);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  const handleSendDirect = (text) => {
    setInput(text);
    // On pousse le texte directement sans passer par l'état input
    handleSendText(text);
  };

  const handleSend = () => handleSendText(input);

  const handleSendText = async (text) => {
    const question = (text ?? input).trim();
    if (!question || isLoading) return;

    let discussion = activeDiscussion;

    if (!discussion) {
      try {
        discussion = await createDiscussion(question.slice(0, 60));
        setDiscussions((prev) => [discussion, ...prev]);
        setActiveDiscussion(discussion);
      } catch { return; }
    }

    const userMsg = { id: Date.now(), role: "user", content: question };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsLoading(true);
    inputRef.current?.blur();

    try { await createMessage(question, discussion.id); } catch {}

    const chatHistory = messages
      .filter((m) => m.content)
      .map((m) => ({ role: m.role === "user" ? "user" : "assistant", content: m.content }));

    const assistantId = Date.now() + 1;
    setMessages((prev) => [...prev, { id: assistantId, role: "assistant", content: "" }]);

    try {
      const response = await fetch(`${CHATBOT_URL}/api/v1/chat/stream`, {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({ question, session_id: sessionId, chat_history: chatHistory }),
      });

      if (!response.ok) throw new Error();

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
            msg.id === assistantId ? { ...msg, content: msg.content + chunk } : msg
          )
        );
      }

      try { await createAssistantMessage(fullAnswer, discussion.id); } catch {}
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

  const grouped = groupByDate(discussions);

  const suggestions = [
    { label: "Vol simple",        text: "Qu'est-ce que le vol selon le code pénal béninois ?" },
    { label: "Homicide",          text: "Quelle est la peine pour homicide volontaire ?" },
    { label: "Garde à vue",       text: "Quels sont les droits d'un gardé à vue ?" },
    { label: "Légitime défense",  text: "Comment fonctionne la légitime défense au Bénin ?" },
  ];

  return (
    <div className="flex h-screen bg-white overflow-hidden">

      {/* ── Sidebar ─────────────────────────────────────────────────────────── */}
      <aside className={`
        flex-shrink-0 flex flex-col bg-[#171717] transition-all duration-300
        ${sidebarOpen ? "w-64" : "w-0 overflow-hidden"}
      `}>

        {/* Top */}
        <div className="flex items-center justify-between px-3 pt-4 pb-2">
          <Link
            href="/dashboard"
            className="flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-white/5 transition-colors"
          >
            <div className="w-6 h-6 rounded bg-green-600 flex items-center justify-center flex-shrink-0">
              <span className="text-white font-bold text-xs">P</span>
            </div>
            <span className="text-white/90 font-semibold text-sm tracking-tight">Penalink</span>
          </Link>
          <button
            onClick={handleNewDiscussion}
            title="Nouvelle discussion"
            className="p-1.5 rounded-lg text-white/40 hover:text-white hover:bg-white/10 transition-colors"
          >
            <IconCompose />
          </button>
        </div>

        {/* Liste des discussions */}
        <div className="flex-1 overflow-y-auto px-2 py-1 space-y-4">
          {loadingDiscussions ? (
            <div className="flex justify-center py-10">
              <Spinner className="w-4 h-4 text-white/30" />
            </div>
          ) : discussions.length === 0 ? (
            <p className="text-white/25 text-xs text-center py-10">Aucune discussion</p>
          ) : (
            grouped.map(([label, items]) => (
              <div key={label}>
                <p className="px-2 mb-1 text-[11px] font-medium text-white/30 uppercase tracking-wider">
                  {label}
                </p>
                <div className="space-y-0.5">
                  {items.map((d) => (
                    <button
                      key={d.id}
                      onClick={() => handleSelectDiscussion(d)}
                      className={`
                        w-full group flex items-center justify-between px-2 py-2 rounded-lg text-left transition-colors
                        ${activeDiscussion?.id === d.id
                          ? "bg-white/10 text-white"
                          : "text-white/50 hover:bg-white/5 hover:text-white/80"}
                      `}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <IconChat />
                        <span className="text-xs truncate">{d.sujet || "Nouvelle discussion"}</span>
                      </div>
                      <div
                        role="button"
                        onClick={(e) => handleDeleteDiscussion(e, d.id)}
                        aria-disabled={deletingId === d.id}
                        className="flex-shrink-0 opacity-0 group-hover:opacity-100 p-0.5 rounded hover:text-red-400 transition-all"
                      >
                        {deletingId === d.id
                          ? <Spinner className="w-3 h-3" />
                          : <IconTrash />
                        }
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Pied de sidebar */}
        <div className="px-3 py-3 border-t border-white/10">
          <div className="flex items-center justify-between px-2 py-1.5 rounded-lg hover:bg-white/5 transition-colors">
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-7 h-7 rounded-full bg-green-700 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                {user?.prenom?.charAt(0)}{user?.nom?.charAt(0)}
              </div>
              <span className="text-white/70 text-xs font-medium truncate">
                {user?.prenom} {user?.nom}
              </span>
            </div>
            <button
              onClick={signOut}
              title="Déconnexion"
              className="text-white/30 hover:text-red-400 transition-colors flex-shrink-0"
            >
              <IconLogout />
            </button>
          </div>
        </div>
      </aside>

      {/* ── Zone principale ──────────────────────────────────────────────────── */}
      <div className="flex-1 flex flex-col min-w-0 relative">

        {/* Bouton toggle sidebar (visible quand fermée) */}
        {!sidebarOpen && (
          <button
            onClick={() => setSidebarOpen(true)}
            className="absolute top-4 left-4 z-10 p-2 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors"
          >
            <IconSidebar />
          </button>
        )}

        {/* Bouton fermer sidebar (visible quand ouverte, position flottante) */}
        {sidebarOpen && (
          <button
            onClick={() => setSidebarOpen(false)}
            className="absolute top-4 left-4 z-10 p-2 rounded-lg text-gray-300 hover:text-gray-600 hover:bg-gray-100 transition-colors"
          >
            <IconSidebar />
          </button>
        )}

        {/* ── Zone messages ── */}
        <div className="flex-1 overflow-y-auto">
          {messages.length === 0 ? (

            /* État vide */
            <div className="flex flex-col items-center justify-center h-full px-4 gap-8 pt-12">
              <div className="text-center">
                <h1 className="font-serif text-3xl font-bold text-gray-900 mb-2">
                  {user?.prenom ? `Bonjour, ${user.prenom}` : "Assistant Juridique"}
                </h1>
                <p className="text-sm text-gray-400 max-w-sm mx-auto leading-relaxed">
                  Posez votre question sur le droit pénal béninois.
                  Les réponses s'appuient sur les textes de loi officiels.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 w-full max-w-2xl">
                {suggestions.map((s, i) => (
                  <button
                    key={i}
                    onClick={() => handleSendDirect(s.text)}
                    className="text-left p-4 rounded-xl border border-gray-200 bg-white hover:border-green-400 hover:bg-green-50/50 transition-all duration-150 shadow-sm group"
                  >
                    <p className="text-xs font-semibold text-gray-500 group-hover:text-green-700 mb-1">
                      {s.label}
                    </p>
                    <p className="text-xs text-gray-600 leading-relaxed line-clamp-2">
                      {s.text}
                    </p>
                  </button>
                ))}
              </div>
            </div>

          ) : (

            /* Messages */
            <div className="max-w-3xl mx-auto px-6 py-8 space-y-6">
              {messages.map((message) => (
                <div key={message.id} className="group">

                  {message.role === "user" ? (
                    /* Message utilisateur */
                    <div className="flex justify-end">
                      <div className="max-w-[80%]">
                        <div className="bg-gray-100 text-gray-900 rounded-2xl rounded-br-sm px-4 py-3 text-sm leading-relaxed">
                          <p className="whitespace-pre-wrap break-words">{message.content}</p>
                        </div>
                        <div className="flex justify-end mt-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button
                            onClick={() => handleCopy(message.id, message.content)}
                            className="p-1 rounded text-gray-400 hover:text-gray-600 transition-colors"
                            title="Copier"
                          >
                            {copiedId === message.id
                              ? <svg className="w-3 h-3 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                              : <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>
                            }
                          </button>
                          <button
                            onClick={() => handleDeleteMessage(message.id)}
                            className="p-1 rounded text-gray-400 hover:text-red-500 transition-colors"
                            title="Supprimer"
                          >
                            <IconTrash />
                          </button>
                        </div>
                      </div>
                    </div>

                  ) : (
                    /* Message assistant */
                    <div className="flex gap-3">
                      <AssistantAvatar />
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-medium text-gray-400 mb-1.5">Assistant Juridique</p>
                        {message.content ? (
                          <div className="text-sm text-gray-800 leading-relaxed prose prose-sm max-w-none
                            prose-headings:font-semibold prose-headings:text-gray-900
                            prose-h1:text-base prose-h2:text-sm prose-h3:text-sm prose-h3:text-green-700
                            prose-p:mb-2 prose-p:last:mb-0
                            prose-ul:list-disc prose-ul:pl-4 prose-ul:mb-2
                            prose-ol:list-decimal prose-ol:pl-4 prose-ol:mb-2
                            prose-li:text-sm prose-li:mb-0.5
                            prose-blockquote:border-l-4 prose-blockquote:border-green-300
                            prose-blockquote:pl-3 prose-blockquote:italic prose-blockquote:text-gray-500
                            prose-strong:font-semibold prose-strong:text-gray-900
                          ">
                            <ReactMarkdown>{message.content}</ReactMarkdown>
                          </div>
                        ) : (
                          /* Indicateur de frappe */
                          <div className="flex gap-1 items-center h-6 px-1">
                            <span className="w-1.5 h-1.5 bg-gray-300 rounded-full animate-bounce [animation-delay:0ms]" />
                            <span className="w-1.5 h-1.5 bg-gray-300 rounded-full animate-bounce [animation-delay:120ms]" />
                            <span className="w-1.5 h-1.5 bg-gray-300 rounded-full animate-bounce [animation-delay:240ms]" />
                          </div>
                        )}
                        {message.content && (
                          <div className="flex gap-1 mt-2 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button
                              onClick={() => handleCopy(message.id, message.content)}
                              className="p-1 rounded text-gray-400 hover:text-gray-600 transition-colors"
                              title="Copier"
                            >
                              {copiedId === message.id
                                ? <svg className="w-3 h-3 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                                : <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v8a2 2 0 002 2z" /></svg>
                              }
                            </button>
                            <button
                              onClick={() => handleDeleteMessage(message.id)}
                              className="p-1 rounded text-gray-400 hover:text-red-500 transition-colors"
                              title="Supprimer"
                            >
                              <IconTrash />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                </div>
              ))}
              <div ref={bottomRef} />
            </div>
          )}
        </div>

        {/* ── Zone de saisie ── */}
        <div className="flex-shrink-0 px-4 pb-5 pt-2">
          <div className="max-w-3xl mx-auto">
            <div className="relative bg-white border border-gray-200 rounded-2xl shadow-[0_2px_16px_rgba(0,0,0,0.08)] focus-within:border-gray-300 focus-within:shadow-[0_2px_20px_rgba(0,0,0,0.12)] transition-all duration-200">
              <textarea
                ref={(el) => { inputRef.current = el; textareaRef.current = el; }}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Posez votre question juridique..."
                disabled={isLoading}
                rows={1}
                className="w-full resize-none bg-transparent text-sm text-gray-900 placeholder-gray-400 focus:outline-none disabled:opacity-50 px-4 pt-4 pb-12"
                style={{ minHeight: "56px", maxHeight: "160px", overflowY: "auto" }}
              />
              <div className="absolute bottom-3 right-3 flex items-center gap-2">
                <span className="text-xs text-gray-300 hidden sm:inline">
                  {isLoading ? "Génération en cours…" : "Shift+Entrée pour nouvelle ligne"}
                </span>
                <button
                  onClick={handleSend}
                  disabled={!input.trim() || isLoading}
                  className="w-8 h-8 rounded-xl bg-gray-900 hover:bg-gray-700 disabled:bg-gray-200 disabled:cursor-not-allowed text-white flex items-center justify-center transition-colors"
                >
                  {isLoading
                    ? <Spinner className="w-3.5 h-3.5" />
                    : <IconSend />
                  }
                </button>
              </div>
            </div>
            <p className="text-[11px] text-gray-300 text-center mt-2">
              Les réponses sont basées sur les textes de loi béninois — consultez un professionnel pour tout conseil personnel.
            </p>
          </div>
        </div>

      </div>
    </div>
  );
}
