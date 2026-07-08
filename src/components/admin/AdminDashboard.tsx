"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Scissors, LogOut, RefreshCw, CalendarX2, AlertCircle } from "lucide-react";
import {
  signOut,
  fetchAppointmentsByDate,
  updateAppointmentStatus,
  subscribeToAppointmentsForDate,
} from "@/lib/supabase";
import type { Appointment, AppointmentStatus } from "@/lib/types";
import WeekCalendar from "@/components/admin/WeekCalendar";
import AppointmentCard from "@/components/admin/AppointmentCard";
import AppointmentCardSkeleton from "@/components/admin/AppointmentCardSkeleton";

interface AdminDashboardProps {
  userEmail: string;
}

function toLocalISODate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function formatHeadingDate(iso: string): string {
  return new Date(`${iso}T12:00:00`).toLocaleDateString("tr-TR", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
}

export default function AdminDashboard({ userEmail }: AdminDashboardProps) {
  const [selectedDate, setSelectedDate] = useState(() => toLocalISODate(new Date()));
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [signingOut, setSigningOut] = useState(false);
  const [updatingIds, setUpdatingIds] = useState<Set<string>>(new Set());
  const [actionError, setActionError] = useState<string | null>(null);
  const requestRef = useRef(0);

  const load = useCallback(async (date: string, options?: { silent?: boolean }) => {
    const requestId = ++requestRef.current;
    if (!options?.silent) setLoading(true);
    setError(null);

    const { data, error: fetchError } = await fetchAppointmentsByDate(date);
    if (requestRef.current !== requestId) return;

    setLoading(false);
    if (fetchError) {
      setError(fetchError);
      return;
    }
    setAppointments(data);
  }, []);

  useEffect(() => {
    load(selectedDate);
  }, [selectedDate, load]);

  // Keep the panel live: refetch quietly if the day's data changes elsewhere
  // (e.g. a new booking arrives from the public site).
  useEffect(() => {
    return subscribeToAppointmentsForDate(selectedDate, () => {
      load(selectedDate, { silent: true });
    });
  }, [selectedDate, load]);

  useEffect(() => {
    if (!actionError) return;
    const timer = setTimeout(() => setActionError(null), 4000);
    return () => clearTimeout(timer);
  }, [actionError]);

  const handleSignOut = async () => {
    setSigningOut(true);
    await signOut();
  };

  const handleStatusChange = useCallback(
    async (id: string, status: AppointmentStatus) => {
      const previous = appointments;
      const target = previous.find((a) => a.id === id);
      if (!target || target.status === status) return;

      setUpdatingIds((prev) => new Set(prev).add(id));
      // Optimistic update — UI reflects the new status immediately.
      setAppointments((rows) => rows.map((r) => (r.id === id ? { ...r, status } : r)));

      const { error: updateError } = await updateAppointmentStatus(id, status);

      setUpdatingIds((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });

      if (updateError) {
        // Roll back on failure.
        setAppointments(previous);
        setActionError("Durum güncellenemedi. Lütfen tekrar deneyin.");
      }
    },
    [appointments]
  );

  const pendingCount = appointments.filter((a) => a.status === "pending").length;

  return (
    <div className="min-h-dvh bg-[#080808] text-[#e8e8e8]">
      {/* ── Header ──────────────────────────────────────────────────────── */}
      <header className="sticky top-0 z-20 border-b border-white/[0.06] bg-[#080808]/80 backdrop-blur-xl px-4 pb-4 pt-[max(1rem,env(safe-area-inset-top))]">
        <div className="mx-auto max-w-lg flex items-start justify-between gap-3 mb-4">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 mb-0.5">
              <Scissors className="w-3 h-3 text-[#c9a84c]" strokeWidth={1.5} />
              <span className="text-[10px] font-semibold tracking-[0.25em] uppercase text-[#c9a84c]">
                Furkan Şimşir
              </span>
            </div>
            <h1
              className="text-xl font-bold text-white leading-tight"
              style={{ fontFamily: "var(--font-playfair)" }}
            >
              Randevu Paneli
            </h1>
            <p className="text-[10px] text-[#404040] mt-0.5 truncate max-w-[200px]">
              {userEmail}
            </p>
          </div>

          <div className="flex items-center gap-2 pt-1 flex-shrink-0">
            <motion.button
              whileTap={{ scale: 0.92 }}
              onClick={() => load(selectedDate)}
              disabled={loading}
              title="Yenile"
              className="w-9 h-9 flex items-center justify-center rounded-2xl bg-white/[0.05] border border-white/[0.08] text-[#909090] hover:text-white hover:bg-white/[0.08] transition-all disabled:opacity-40"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
            </motion.button>
            <motion.button
              whileTap={{ scale: 0.92 }}
              onClick={handleSignOut}
              disabled={signingOut}
              className="w-9 h-9 flex items-center justify-center rounded-2xl bg-white/[0.05] border border-white/[0.08] text-[#909090] hover:text-red-400 hover:border-red-500/30 transition-all disabled:opacity-40"
            >
              <LogOut className="w-4 h-4" />
            </motion.button>
          </div>
        </div>

        <WeekCalendar selectedDate={selectedDate} onSelect={setSelectedDate} />
      </header>

      <main className="mx-auto max-w-lg px-4 py-5 pb-14">
        {/* ── Selected day heading ──────────────────────────────────────── */}
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-semibold text-[#c8c8c8] capitalize">
            {formatHeadingDate(selectedDate)}
          </h2>
          {!loading && !error && appointments.length > 0 && (
            <span className="text-[11px] text-[#606060] tabular-nums">
              {appointments.length} randevu
              {pendingCount > 0 ? ` · ${pendingCount} bekliyor` : ""}
            </span>
          )}
        </div>

        {/* ── Action error toast ────────────────────────────────────────── */}
        <AnimatePresence>
          {actionError && (
            <motion.div
              initial={{ opacity: 0, y: -8, height: 0 }}
              animate={{ opacity: 1, y: 0, height: "auto" }}
              exit={{ opacity: 0, y: -8, height: 0 }}
              className="flex items-center gap-2.5 rounded-2xl border border-red-500/20 bg-red-500/[0.08] px-4 py-3 mb-4 overflow-hidden"
            >
              <AlertCircle className="w-4 h-4 shrink-0 text-red-400" strokeWidth={1.75} />
              <p className="text-xs text-red-300">{actionError}</p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── Content ───────────────────────────────────────────────────── */}
        {error ? (
          <div className="flex gap-3 rounded-3xl border border-red-500/20 bg-red-500/[0.06] p-4 text-sm">
            <AlertCircle className="w-5 h-5 shrink-0 text-red-400" strokeWidth={1.5} />
            <div className="min-w-0">
              <p className="font-medium text-red-300 mb-1">Veri yüklenemedi</p>
              <p className="text-red-400/80 text-xs font-mono break-all leading-relaxed mb-2">
                {error}
              </p>
              <p className="text-red-400/50 text-xs leading-relaxed">
                Supabase SQL Editörü&apos;nde{" "}
                <code className="text-red-300/70">scripts/add-appointment-status.sql</code>{" "}
                dosyasını çalıştırdığınızdan emin olun.
              </p>
            </div>
          </div>
        ) : loading ? (
          <div className="flex flex-col gap-3">
            {[1, 2, 3].map((i) => (
              <AppointmentCardSkeleton key={i} />
            ))}
          </div>
        ) : appointments.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-white/[0.08] bg-white/[0.02] px-6 py-16 text-center">
            <CalendarX2 className="w-8 h-8 mx-auto text-[#333] mb-3" strokeWidth={1.25} />
            <p className="text-[#606060] text-sm">Bu tarihte randevu bulunmuyor.</p>
          </div>
        ) : (
          <ul className="flex flex-col gap-3">
            <AnimatePresence initial={false}>
              {appointments.map((appointment) => (
                <AppointmentCard
                  key={appointment.id}
                  appointment={appointment}
                  isUpdating={updatingIds.has(appointment.id)}
                  onStatusChange={handleStatusChange}
                />
              ))}
            </AnimatePresence>
          </ul>
        )}
      </main>
    </div>
  );
}
