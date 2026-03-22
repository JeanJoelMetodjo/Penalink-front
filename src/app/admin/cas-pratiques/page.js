"use client";

import { Suspense } from "react";
import AdminCasPratiquesContent from "./AdminCasPratiquesContent";
import Loader from "@/components/ui/Loader";

export default function AdminCasPratiquesPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <Loader text="Chargement..." />
      </div>
    }>
      <AdminCasPratiquesContent />
    </Suspense>
  );
}