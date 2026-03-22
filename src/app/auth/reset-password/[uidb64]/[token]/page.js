"use client";
export const dynamic = 'force-dynamic';
import { Suspense } from "react";
import ResetPasswordContent from "./ResetPasswordContent";
import Loader from "@/components/ui/Loader";

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center bg-gray-50"><Loader text="Chargement..." /></div>}>
      <ResetPasswordContent />
    </Suspense>
  );
}