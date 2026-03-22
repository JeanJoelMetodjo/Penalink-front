"use client";
export const dynamic = 'force-dynamic';
import { Suspense } from "react";
import CasPratiqueDetailContent from "./CasPratiqueDetailContent";
import Loader from "@/components/ui/Loader";

export default function CasPratiqueDetailPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center bg-gray-50"><Loader text="Chargement..." /></div>}>
      <CasPratiqueDetailContent />
    </Suspense>
  );
}