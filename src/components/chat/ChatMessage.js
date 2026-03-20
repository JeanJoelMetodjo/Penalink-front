"use client";

/**
 * ChatMessage.js
 * --------------
 * Composant affichant un message (utilisateur ou assistant).
 */

import ReactMarkdown from "react-markdown";

export default function ChatMessage({ message }) {
  const isUser = message.role === "user";

  return (
    <div className={`flex w-full mb-4 ${isUser ? "justify-end" : "justify-start"}`}>

      {/* Avatar assistant */}
      {!isUser && (
        <div className="flex-shrink-0 w-8 h-8 rounded-full bg-green-600 flex items-center justify-center text-white text-sm font-bold mr-2">
          J
        </div>
      )}

      <div className={`max-w-[75%] flex flex-col ${isUser ? "items-end" : "items-start"}`}>

        {/* Bulle de message */}
        <div
          className={`px-4 py-3 rounded-2xl text-sm leading-relaxed ${
            isUser
              ? "bg-green-600 text-white rounded-br-none"
              : "bg-white text-gray-800 rounded-bl-none shadow-sm border border-gray-100"
          }`}
        >
          {message.content ? (
            isUser ? (
              // Message utilisateur → texte simple
              <p>{message.content}</p>
            ) : (
              // Message assistant → rendu Markdown
              <ReactMarkdown
                components={{
                  h1: ({ children }) => <h1 className="text-lg font-bold mt-2 mb-1">{children}</h1>,
                  h2: ({ children }) => <h2 className="text-base font-bold mt-2 mb-1">{children}</h2>,
                  h3: ({ children }) => <h3 className="text-sm font-bold mt-2 mb-1 text-green-700">{children}</h3>,
                  p:  ({ children }) => <p className="mb-2 last:mb-0">{children}</p>,
                  strong: ({ children }) => <strong className="font-semibold text-gray-900">{children}</strong>,
                  ul: ({ children }) => <ul className="list-disc list-inside mb-2 space-y-1">{children}</ul>,
                  ol: ({ children }) => <ol className="list-decimal list-inside mb-2 space-y-1">{children}</ol>,
                  li: ({ children }) => <li className="text-sm">{children}</li>,
                  hr: () => <hr className="my-2 border-gray-200" />,
                  blockquote: ({ children }) => (
                    <blockquote className="border-l-4 border-green-400 pl-3 italic text-gray-600 my-2">
                      {children}
                    </blockquote>
                  ),
                  code: ({ children }) => (
                    <code className="bg-gray-100 text-green-700 px-1 py-0.5 rounded text-xs font-mono">
                      {children}
                    </code>
                  ),
                }}
              >
                {message.content}
              </ReactMarkdown>
            )
          ) : (
            // Indicateur de chargement
            <span className="flex gap-1 items-center">
              <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce [animation-delay:0ms]" />
              <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce [animation-delay:150ms]" />
              <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce [animation-delay:300ms]" />
            </span>
          )}
        </div>

        {/* Sources juridiques */}
        {!isUser && message.sources?.length > 0 && (
          <div className="mt-1 flex flex-wrap gap-1">
            {message.sources.map((source, index) => (
              <span
                key={index}
                className="text-xs bg-green-50 text-green-700 border border-green-200 px-2 py-0.5 rounded-full"
              >
                📄 {source}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Avatar utilisateur */}
      {isUser && (
        <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gray-300 flex items-center justify-center text-gray-700 text-sm font-bold ml-2">
          U
        </div>
      )}
    </div>
  );
}