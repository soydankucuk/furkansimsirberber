"use client";

import { useState, useEffect } from "react";
import type { Session } from "@supabase/supabase-js";
import { motion, AnimatePresence } from "framer-motion";
import { subscribeToAuthChanges } from "@/lib/supabase";
import LoginForm from "@/components/admin/LoginForm";
import AdminDashboard from "@/components/admin/AdminDashboard";

// Supabase v2 fires INITIAL_SESSION via onAuthStateChange immediately on
// subscription, so a separate getSession() call is redundant and creates a
// race condition. We rely on a single source of truth.

const fade = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  exit: { opacity: 0 },
  transition: { duration: 0.2, ease: "easeInOut" as const },
};

export default function AdminPage() {
  // undefined → checking | null → unauthenticated | Session → authenticated
  const [session, setSession] = useState<Session | null | undefined>(undefined);

  useEffect(() => {
    // onAuthStateChange fires INITIAL_SESSION synchronously on mount,
    // populating `session` without a separate async getSession() call.
    return subscribeToAuthChanges(setSession);
  }, []);

  return (
    <AnimatePresence mode="wait">
      {session === undefined && (
        <motion.div
          key="loading"
          {...fade}
          className="min-h-dvh bg-[#0a0a0a] flex items-center justify-center"
        >
          <div className="flex flex-col items-center gap-3">
            <div className="w-8 h-8 rounded-full border-2 border-[#c9a84c]/30 border-t-[#c9a84c] animate-spin" />
            <p className="text-[#606060] text-xs tracking-wider">Yükleniyor...</p>
          </div>
        </motion.div>
      )}

      {session === null && (
        <motion.div key="login" {...fade}>
          <LoginForm />
        </motion.div>
      )}

      {session != null && session !== undefined && (
        <motion.div key="dashboard" {...fade}>
          <AdminDashboard userEmail={session.user.email ?? ""} />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
