/**
 * chatbot/page.js
 * ---------------
 * Page du chatbot juridique.
 */

import ChatWindow from "@/components/chat/ChatWindow";
import ChatAuthGuard from "@/components/chat/ChatAuthGuard";

export const metadata = {
  title:       "Assistant Juridique — PENALINK",
  description: "Posez vos questions sur le droit pénal béninois.",
};

export default function ChatbotPage() {
  return (
    <ChatAuthGuard>
      <ChatWindow />
    </ChatAuthGuard>
  );
}