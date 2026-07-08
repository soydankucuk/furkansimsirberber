"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Scissors, Eye, EyeOff, AlertCircle, Loader2, CheckCircle2 } from "lucide-react";
import { signIn } from "@/lib/supabase";

type SubmitState = "idle" | "loading" | "success";

export default function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitState, setSubmitState] = useState<SubmitState>("idle");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email.trim() || !password) {
      setError("E-posta ve şifre zorunludur.");
      return;
    }

    setSubmitState("loading");
    const { error: authError } = await signIn(email.trim(), password);

    if (authError) {
      // Only reset to idle on failure — on success we stay in loading/success
      // until the parent's AnimatePresence swaps this component out.
      setSubmitState("idle");

      if (authError.includes("Invalid login credentials")) {
        setError("E-posta adresi veya şifre hatalı.");
      } else if (authError.includes("Email not confirmed")) {
        setError("E-posta adresiniz henüz onaylanmamış.");
      } else if (authError.includes("too many requests")) {
        setError("Çok fazla deneme yapıldı. Lütfen bir süre bekleyin.");
      } else {
        setError("Giriş başarısız. Lütfen tekrar deneyin.");
      }
      return;
    }

    // Successful sign-in: show success indicator briefly.
    // page.tsx's subscribeToAuthChanges will fire and unmount this component.
    setSubmitState("success");
  };

  const isLoading = submitState === "loading";
  const isSuccess = submitState === "success";
  const isDisabled = isLoading || isSuccess;

  return (
    <div className="min-h-dvh bg-[#0a0a0a] flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-sm"
      >
        {/* Brand mark */}
        <div className="flex flex-col items-center mb-8">
          <div className="w-12 h-12 rounded-full bg-[#c9a84c]/10 border border-[#c9a84c]/30 flex items-center justify-center mb-4">
            <Scissors className="w-5 h-5 text-[#c9a84c]" strokeWidth={1.5} />
          </div>
          <h1
            className="text-2xl font-bold text-white tracking-wide"
            style={{ fontFamily: "var(--font-playfair)" }}
          >
            Furkan Şimşir
          </h1>
          <p className="text-[#505050] text-[11px] tracking-[0.3em] uppercase mt-1.5">
            Yönetici Girişi
          </p>
        </div>

        {/* Card */}
        <form
          onSubmit={handleSubmit}
          className="bg-[#111111] border border-[#1e1e1e] rounded-lg p-6 space-y-4"
          noValidate
        >
          {/* Email */}
          <div>
            <label className="block text-[11px] font-semibold tracking-widest uppercase text-[#505050] mb-2">
              E-posta
            </label>
            <input
              type="email"
              autoComplete="email"
              placeholder="admin@example.com"
              value={email}
              disabled={isDisabled}
              onChange={(e) => {
                setEmail(e.target.value);
                setError(null);
              }}
              className="w-full bg-[#0d0d0d] border border-[#1e1e1e] rounded-sm px-4 py-3 text-sm text-white placeholder-[#333] outline-none transition-all focus:border-[#c9a84c]/50 focus:ring-1 focus:ring-[#c9a84c]/10 disabled:opacity-50 disabled:cursor-not-allowed"
            />
          </div>

          {/* Password */}
          <div>
            <label className="block text-[11px] font-semibold tracking-widest uppercase text-[#505050] mb-2">
              Şifre
            </label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                placeholder="••••••••"
                value={password}
                disabled={isDisabled}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setError(null);
                }}
                className="w-full bg-[#0d0d0d] border border-[#1e1e1e] rounded-sm px-4 py-3 pr-11 text-sm text-white placeholder-[#333] outline-none transition-all focus:border-[#c9a84c]/50 focus:ring-1 focus:ring-[#c9a84c]/10 disabled:opacity-50 disabled:cursor-not-allowed"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                disabled={isDisabled}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#505050] hover:text-[#a0a0a0] transition-colors disabled:pointer-events-none"
                aria-label={showPassword ? "Şifreyi gizle" : "Şifreyi göster"}
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          {/* Error message */}
          <AnimatePresence>
            {error && (
              <motion.div
                key="error"
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.2 }}
                className="flex items-start gap-2 bg-red-500/[0.06] border border-red-500/20 rounded-sm px-3 py-2.5"
              >
                <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-red-400" />
                <span className="text-xs text-red-300">{error}</span>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Submit */}
          <button
            type="submit"
            disabled={isDisabled}
            className={`w-full py-3.5 font-bold text-sm tracking-wider uppercase rounded-sm transition-all duration-200 flex items-center justify-center gap-2 ${
              isSuccess
                ? "bg-emerald-600 text-white cursor-default"
                : "bg-[#c9a84c] text-black hover:bg-[#e2c174] active:bg-[#b89040] disabled:opacity-70 disabled:cursor-not-allowed"
            }`}
          >
            {isSuccess ? (
              <>
                <CheckCircle2 className="w-4 h-4" />
                Giriş yapıldı
              </>
            ) : isLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Giriş yapılıyor...
              </>
            ) : (
              "Giriş Yap"
            )}
          </button>
        </form>

        <p className="text-center text-[#2e2e2e] text-xs mt-6">
          Bu panel yalnızca yetkili personel içindir.
        </p>
      </motion.div>
    </div>
  );
}
