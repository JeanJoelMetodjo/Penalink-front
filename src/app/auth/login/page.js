"use client";

export const dynamic = 'force-dynamic';

import { Suspense } from "react";
import LoginContent from "./LoginContent";
import Loader from "@/components/ui/Loader";

export default function LoginPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <Loader text="Chargement..." />
      </div>
    }>
      <LoginContent />
    </Suspense>
  );
}