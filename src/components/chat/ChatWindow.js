/**
 * ChatWindow.js
 * -------------
 * Composant principal du chatbot.
 * Assemble tous les sous-composants.
 */
"use client";
import { useChat } from "@/hooks/useChat";
import ChatMessage from "./ChatMessage";
import ChatInput from "./ChatInput";

export default function ChatWindow() {
  const {
    messages,
    isLoading,
    error,
    bottomRef,
    sendMessage,
    resetChat,
  } = useChat();

  return (
    <div className="flex flex-col h-screen bg-gray-50">

      {/* ── Header ── */}
      <div className="flex items-center justify-between px-6 py-4 bg-white border-b border-gray-200 shadow-sm">
        <div className="flex items-center gap-3">
          {/* Logo */}
          <div className="w-10 h-10 rounded-full bg-green-600 flex items-center justify-center text-white font-bold text-lg">
            J
          </div>
          <div>
            <h1 className="text-base font-semibold text-gray-900">
              Assistant Juridique
            </h1>
            <p className="text-xs text-green-600 flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-green-500 inline-block" />
              En ligne — Droit pénal béninois
            </p>
          </div>
        </div>

        {/* Bouton réinitialiser */}
        <button
          onClick={resetChat}
          className="text-sm text-gray-500 hover:text-red-500 flex items-center gap-1 transition-colors duration-200"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
            />
          </svg>
          Nouvelle conversation
        </button>
      </div>

      {/* ── Zone des messages ── */}
      <div className="flex-1 overflow-y-auto px-4 py-6">

        {/* Message de bienvenue */}
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-center gap-4">
            <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center">
              <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M3 6l3 1m0 0l-3 9a5.002 5.002 0 006.001 0M6 7l3 9M6 7l6-2m6 2l3-1m-3 1l-3 9a5.002 5.002 0 006.001 0M18 7l3 9m-3-9l-6-2m0-2v2m0 16V5m0 16H9m3 0h3"
                />
              </svg>
            </div>
            <div>
              <h2 className="text-lg font-semibold text-gray-800 mb-1">
                Bienvenue sur PENALINK
              </h2>
              <p className="text-sm text-gray-500 max-w-sm">
                Posez vos questions sur le droit pénal béninois.
                Je m'appuie sur les textes de loi officiels pour vous répondre.
              </p>
            </div>

            {/* Suggestions de questions */}
            <div className="grid grid-cols-1 gap-2 mt-2 w-full max-w-md">
              {[
                "Qu'est-ce que le vol selon le code pénal béninois ?",
                "Quelle est la peine pour homicide volontaire ?",
                "Quels sont les droits d'un gardé à vue ?",
              ].map((suggestion, i) => (
                <button
                  key={i}
                  onClick={() => sendMessage(suggestion)}
                  className="text-left text-sm px-4 py-3 rounded-xl border border-gray-200 bg-white hover:border-green-400 hover:text-green-700 text-gray-600 transition-all duration-200 shadow-sm"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Liste des messages */}
        {messages.map((message) => (
          <ChatMessage key={message.id} message={message} />
        ))}

        {/* Message d'erreur */}
        {error && (
          <div className="flex justify-center my-2">
            <span className="text-xs text-red-500 bg-red-50 px-3 py-1 rounded-full border border-red-200">
              erreur {error}
            </span>
          </div>
        )}

        {/* Ancre pour le scroll automatique */}
        <div ref={bottomRef} />
      </div>

      {/* ── Zone de saisie ── */}
      <ChatInput onSend={sendMessage} isLoading={isLoading} />

    </div>
  );
}