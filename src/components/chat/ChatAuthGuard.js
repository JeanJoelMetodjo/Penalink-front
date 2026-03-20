"use client";

import { useAuth } from "@/hooks/useAuth";

export default function ChatAuthGuard({ children }) {
  useAuth();
  return <>{children}</>;
}