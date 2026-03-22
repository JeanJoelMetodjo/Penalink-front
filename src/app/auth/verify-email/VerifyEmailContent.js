"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { verifyEmail, resendOTP } from "@/lib/api";

export default function VerifyEmailContent() {
  const router                    = useRouter();
  const searchParams              = useSearchParams();
  const email                     = searchParams?.get("email") || "";
  const [otp, setOtp]             = useState(["", "", "", "", "", ""]);
  const [loading, setLoading]     = useState(false);
  const [error, setError]         = useState(null);
  const [success, setSuccess]     = useState(false);
  const [resending, setResending] = useState(false);
  const [resendSuccess, setResendSuccess] = useState(false);
  const [countdown, setCountdown] = useState(60);
  const inputs                    = useRef([]);

  useEffect(() => {
    inputs.current[0]?.focus();
  }, []);

  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [countdown]);

  const handleChange = (index, value) => {
    if (!/^\d*$/.test(value)) return;
    const newOtp    = [...otp];
    newOtp[index]   = value.slice(-1);
    setOtp(newOtp);
    if (value && index < 5) {
      inputs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      inputs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    const newOtp = [...otp];
    pasted.split("").forEach((char, i) => {
      if (i < 6) newOtp[i] = char;
    });
    setOtp(newOtp);
    inputs.current[Math.min(pasted.length, 5)]?.focus();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const code = otp.join("");
    if (code.length < 6) {
      setError("Veuillez entrer le code complet à 6 chiffres.");
      return;
    }
    setError(null);
    setLoading(true);
    try {
      await verifyEmail({ email, code });
      setSuccess(true);
      setTimeout(() => router.push("/auth/login?verified=true"), 2500);
    } catch (err) {
      setError(err.message);
      // Vider les champs en cas d'erreur
      setOtp(["", "", "", "", "", ""]);
      inputs.current[0]?.focus();
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (!email) {
      setError("Adresse e-mail introuvable. Veuillez vous réinscrire.");
      return;
    }
    setResending(true);
    setError(null);
    setResendSuccess(false);
    try {
      await resendOTP(email);
      setResendSuccess(true);
      setCountdown(60);
      setOtp(["", "", "", "", "", ""]);
      inputs.current[0]?.focus();
    } catch (err) {
      setError(err.message);
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-white flex items-center justify-center px-4">
      <div className="w-full max-w-md">

        {/* Logo */}
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl bg-green-600 flex items-center justify-center">
              <span className="text-white font-bold">P</span>
            </div>
            <span className="font-bold text-gray-900 text-xl">PENALINK</span>
          </Link>
          <div className="mt-6 w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
              />
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-gray-900">
            Vérifiez votre email
          </h1>
          <p className="mt-2 text-sm text-gray-500">
            Un code à 6 chiffres a été envoyé à{" "}
            {email
              ? <span className="font-medium text-gray-700">{email}</span>
              : "votre adresse e-mail"
            }.
            Saisissez-le ci-dessous pour activer votre compte.
          </p>
        </div>

        {/* Card */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">

          {success ? (
            <div className="text-center py-4">
              <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <h3 className="font-semibold text-gray-900 mb-1">Compte vérifié !</h3>
              <p className="text-sm text-gray-500">
                Votre compte a été activé avec succès. Redirection vers la connexion...
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">

              {/* Erreur */}
              {error && (
                <div className="px-4 py-3 rounded-xl bg-red-50 border border-red-100 text-sm text-red-600 flex items-start gap-2">
                  <svg className="w-4 h-4 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                      d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                  <span>{error}</span>
                </div>
              )}

              {/* Succès renvoi */}
              {resendSuccess && (
                <div className="px-4 py-3 rounded-xl bg-green-50 border border-green-100 text-sm text-green-700 flex items-start gap-2">
                  <svg className="w-4 h-4 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  <span>Nouveau code envoyé à {email}. Vérifiez votre boîte de réception.</span>
                </div>
              )}

              {/* Champs OTP */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-4 text-center">
                  Code de vérification
                </label>
                <div className="flex gap-2 justify-center" onPaste={handlePaste}>
                  {otp.map((digit, index) => (
                    <input
                      key={index}
                      ref={(el) => (inputs.current[index] = el)}
                      type="text"
                      inputMode="numeric"
                      value={digit}
                      onChange={(e) => handleChange(index, e.target.value)}
                      onKeyDown={(e) => handleKeyDown(index, e)}
                      maxLength={1}
                      className={`w-11 h-12 text-center text-lg font-bold rounded-xl border transition-all focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent ${
                        digit
                          ? "border-green-400 bg-green-50 text-green-700"
                          : "border-gray-200 text-gray-900"
                      }`}
                    />
                  ))}
                </div>
                <p className="text-xs text-gray-400 text-center mt-2">
                  Le code est valable 30 minutes
                </p>
              </div>

              {/* Bouton */}
              <button
                type="submit"
                disabled={loading || otp.join("").length < 6}
                className="w-full py-2.5 bg-green-600 hover:bg-green-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white text-sm font-medium rounded-xl transition-all duration-200 shadow-sm hover:shadow-md flex items-center justify-center gap-2"
              >
                {loading && (
                  <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                  </svg>
                )}
                {loading ? "Vérification en cours..." : "Vérifier mon compte"}
              </button>

              {/* Renvoi du code */}
              <div className="text-center pt-1">
                <p className="text-xs text-gray-400 mb-2">
                  Vous n'avez pas reçu le code ? Vérifiez vos spams.
                </p>
                {countdown > 0 ? (
                  <p className="text-sm text-gray-500">
                    Renvoyer le code dans{" "}
                    <span className="font-medium text-green-600">{countdown}s</span>
                  </p>
                ) : (
                  <button
                    type="button"
                    onClick={handleResend}
                    disabled={resending}
                    className="text-sm text-green-600 hover:text-green-700 font-medium transition-colors disabled:opacity-50 underline underline-offset-2"
                  >
                    {resending ? "Envoi en cours..." : "Renvoyer le code"}
                  </button>
                )}
              </div>
            </form>
          )}
        </div>

        <p className="text-center text-sm text-gray-500 mt-6">
          Mauvais compte ?{" "}
          <Link
            href="/auth/register"
            className="text-green-600 hover:text-green-700 font-medium transition-colors"
          >
            Revenir à l'inscription
          </Link>
        </p>
      </div>
    </div>
  );
}