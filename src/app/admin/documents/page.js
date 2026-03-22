"use client";

import { Suspense } from "react";
import AdminDocumentsContent from "./AdminDocumentsContent";
import Loader from "@/components/ui/Loader";

export default function AdminDocumentsPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <Loader text="Chargement..." />
      </div>
    }>
      <AdminDocumentsContent />
    </Suspense>
  );
}