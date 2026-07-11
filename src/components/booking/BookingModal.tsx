"use client";

import { useState, useMemo, useEffect, useRef, type ComponentType, type ReactNode } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Scissors,
  Wind,
  Sparkles,
  Baby,
  Check,
  CheckCircle,
  Loader2,
  CalendarDays,
  Clock,
  User,
  Phone,
  AlertCircle,
} from "lucide-react";
import { SERVICES, generateTimeSlots, getTodayString, formatPrice } from "@/lib/data";
import { BookingFormState } from "@/lib/types";
import { insertAppointment, fetchBookedTimesForDate } from "@/lib/supabase";
import { notifyNewAppointment } from "@/lib/notifications";

interface BookingModalProps {
  isOpen: boolean;
  onClose: () => void;
}

// ─── Icon map ────────────────────────────────────────────────────────────────
const ICON_MAP: Record<string, React.ComponentType<{ className?: string; strokeWidth?: number }>> = {
  haircut: Scissors,
  beard: Wind,
  combo: Scissors,
  skincare: Sparkles,
  kids: Baby,
};

// Generated once — shop hours 10:00–21:00 at 30-min intervals
const TIME_SLOTS = generateTimeSlots();

const INITIAL: BookingFormState = {
  selectedServiceId: null,
  selectedDate: "",
  selectedTime: null,
  clientName: "",
  clientPhone: "",
};

// ─── Validation helpers ───────────────────────────────────────────────────────
function isNameValid(v: string) {
  return v.trim().length >= 2;
}
function isPhoneValid(v: string) {
  const digits = v.replace(/\D/g, "");
  return digits.length === 11 && digits.startsWith("0");
}

/** Formats raw digit input into the Turkish phone pattern "0 5XX XXX XX XX". */
function formatPhoneInput(raw: string): string {
  const digits = raw.replace(/\D/g, "").slice(0, 11);
  const groups = [
    digits.slice(0, 1),
    digits.slice(1, 4),
    digits.slice(4, 7),
    digits.slice(7, 9),
    digits.slice(9, 11),
  ].filter(Boolean);
  return groups.join(" ");
}

// ─── Turkish date formatter ───────────────────────────────────────────────────
function formatDateTR(dateStr: string): string {
  if (!dateStr) return "—";
  return new Date(dateStr + "T12:00:00").toLocaleDateString("tr-TR", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
}

type LucideIcon = ComponentType<{ className?: string; strokeWidth?: number }>;

/** Module-level: stable identity so children (inputs) are not remounted each keystroke. */
function SectionLabel({ n, children }: { n: number; children: ReactNode }) {
  return (
    <div className="flex items-center gap-2.5 mb-4">
      <span className="w-5 h-5 rounded-full bg-[#c9a84c]/15 border border-[#c9a84c]/30 text-[#c9a84c] text-[10px] font-bold flex items-center justify-center flex-shrink-0">
        {n}
      </span>
      <span className="text-[11px] font-semibold tracking-widest uppercase text-[#606060]">
        {children}
      </span>
    </div>
  );
}

/** Module-level: stable identity so inputs inside `children` keep focus on parent re-renders. */
function Field({
  icon: Icon,
  label,
  required,
  error,
  children,
}: {
  icon: LucideIcon;
  label: string;
  required?: boolean;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div>
      <div className="flex items-center gap-2 mb-2">
        <Icon className="w-3.5 h-3.5 text-[#505050]" strokeWidth={1.5} />
        <label className="text-[11px] font-semibold tracking-widest uppercase text-[#505050]">
          {label}
          {required && <span className="text-[#c9a84c] ml-0.5">*</span>}
        </label>
      </div>
      {children}
      <AnimatePresence>
        {error && (
          <motion.p
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            className="flex items-center gap-1.5 text-red-400 text-xs mt-1.5"
          >
            <AlertCircle className="w-3 h-3 flex-shrink-0" />
            {error}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────
export default function BookingModal({ isOpen, onClose }: BookingModalProps) {
  const [form, setForm] = useState<BookingFormState>(INITIAL);
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<keyof BookingFormState, string>>>({});
  const [submitAttempted, setSubmitAttempted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [dbError, setDbError] = useState<string | null>(null);
  const [bookedTimes, setBookedTimes] = useState<Set<string>>(() => new Set());
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [slotsFetchError, setSlotsFetchError] = useState<string | null>(null);
  const slotsRequestRef = useRef(0);

  const update = (patch: Partial<BookingFormState>) =>
    setForm((prev) => ({ ...prev, ...patch }));

  const clearError = (key: keyof BookingFormState) => {
    if (fieldErrors[key]) setFieldErrors((p) => ({ ...p, [key]: undefined }));
  };

  // ── Fetch booked slots when date changes ───────────────────────────────────
  useEffect(() => {
    if (!form.selectedDate) {
      setBookedTimes(new Set());
      setLoadingSlots(false);
      setSlotsFetchError(null);
      return;
    }

    const requestId = ++slotsRequestRef.current;
    setLoadingSlots(true);
    setSlotsFetchError(null);
    setBookedTimes(new Set());

    fetchBookedTimesForDate(form.selectedDate).then(({ times, error }) => {
      if (slotsRequestRef.current !== requestId) return;

      setLoadingSlots(false);

      if (error) {
        setSlotsFetchError("Dolu saatler yüklenemedi. Sayfayı yenileyip tekrar deneyin.");
        setBookedTimes(new Set());
        return;
      }

      const next = new Set(times);
      setBookedTimes(next);

      setForm((prev) => {
        if (prev.selectedTime && next.has(prev.selectedTime)) {
          return { ...prev, selectedTime: null };
        }
        return prev;
      });
    });
  }, [form.selectedDate]);

  // ── Derived state ──────────────────────────────────────────────────────────
  const selectedService = useMemo(
    () => SERVICES.find((s) => s.id === form.selectedServiceId) ?? null,
    [form.selectedServiceId]
  );

  // The CTA is enabled only when every required field is valid
  const canConfirm =
    !!form.selectedServiceId &&
    !!form.selectedDate &&
    !!form.selectedTime &&
    isNameValid(form.clientName) &&
    isPhoneValid(form.clientPhone);

  // Summary is "complete" when all data is present (same gate as canConfirm)
  const summaryReady = canConfirm;

  // ── Reset & close ──────────────────────────────────────────────────────────
  const handleClose = () => {
    onClose();
    setTimeout(() => {
      setForm(INITIAL);
      setFieldErrors({});
      setSubmitAttempted(false);
      setIsSuccess(false);
      setDbError(null);
      setBookedTimes(new Set());
      setLoadingSlots(false);
      setSlotsFetchError(null);
      slotsRequestRef.current += 1;
    }, 350);
  };

  // ── Validate & submit ──────────────────────────────────────────────────────
  const handleConfirm = async () => {
    setSubmitAttempted(true);
    setDbError(null);

    const errs: Partial<Record<keyof BookingFormState, string>> = {};
    if (!form.selectedServiceId) errs.selectedServiceId = "Lütfen bir hizmet seçin.";
    if (!form.selectedDate) errs.selectedDate = "Lütfen tarih seçin.";
    if (!form.selectedTime) errs.selectedTime = "Lütfen saat seçin.";
    if (!isNameValid(form.clientName)) errs.clientName = "Ad Soyad zorunludur.";
    if (!isPhoneValid(form.clientPhone)) errs.clientPhone = "Geçerli bir telefon numarası girin.";

    setFieldErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setIsSubmitting(true);

    const { error } = await insertAppointment({
      service_name: selectedService!.name,
      client_name: form.clientName.trim(),
      client_phone: form.clientPhone.trim(),
      appointment_date: form.selectedDate,
      appointment_time: form.selectedTime!,
    });

    setIsSubmitting(false);

    if (error) {
      setDbError("Randevu kaydedilemedi. Lütfen tekrar deneyin.");
      return;
    }

    // Fire push notification to the barber (non-blocking)
    notifyNewAppointment({
      service_name: selectedService!.name,
      client_name: form.clientName.trim(),
      client_phone: form.clientPhone.trim(),
      appointment_date: form.selectedDate,
      appointment_time: form.selectedTime!,
    }).catch((err) => console.warn("[Bildirim] Gönderilemedi:", err));

    setIsSuccess(true);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* ── Backdrop ── */}
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={handleClose}
            className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm"
          />

          {/* ── Modal sheet ── */}
          <motion.div
            key="modal"
            initial={{ opacity: 0, y: 60, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 30, scale: 0.98 }}
            transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-6 pointer-events-none"
          >
            <div className="pointer-events-auto w-full sm:max-w-lg bg-[#0a0a0a] border border-[#1e1e1e] rounded-t-2xl sm:rounded-lg shadow-2xl flex flex-col max-h-[95dvh] sm:max-h-[92vh]">

              {/* ── Modal header ── */}
              <div className="flex items-center justify-between px-6 pt-5 pb-4 border-b border-[#141414] flex-shrink-0">
                <div>
                  <p className="text-[10px] tracking-widest uppercase text-[#c9a84c] font-medium mb-0.5">
                    {isSuccess ? "Tamamlandı" : "Randevu Al"}
                  </p>
                  <h2
                    className="text-white font-bold text-base leading-tight"
                    style={{ fontFamily: "var(--font-playfair)" }}
                  >
                    Furkan Şimşir Berber
                  </h2>
                </div>
                <button
                  onClick={handleClose}
                  className="w-8 h-8 flex items-center justify-center rounded-sm bg-[#141414] hover:bg-[#1f1f1f] text-[#606060] hover:text-white transition-all duration-200"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* ── Body ── */}
              <div className="flex-1 overflow-y-auto overscroll-contain">
                <AnimatePresence mode="wait">

                  {/* ════ SUCCESS STATE ════ */}
                  {isSuccess ? (
                    <motion.div
                      key="success"
                      initial={{ opacity: 0, scale: 0.96 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ duration: 0.3 }}
                      className="p-8 flex flex-col items-center text-center"
                    >
                      <motion.div
                        initial={{ scale: 0, rotate: -15 }}
                        animate={{ scale: 1, rotate: 0 }}
                        transition={{ type: "spring", stiffness: 220, damping: 14, delay: 0.1 }}
                        className="w-20 h-20 rounded-full bg-[#c9a84c]/10 border border-[#c9a84c]/25 flex items-center justify-center mb-6"
                      >
                        <CheckCircle className="w-10 h-10 text-[#c9a84c]" strokeWidth={1.5} />
                      </motion.div>

                      <motion.div
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.28 }}
                      >
                        <h3
                          className="text-xl font-bold text-white mb-2"
                          style={{ fontFamily: "var(--font-playfair)" }}
                        >
                          Randevunuz başarıyla oluşturuldu.
                        </h3>
                        <p className="text-[#606060] text-sm leading-relaxed">
                          Sizi bekliyoruz,{" "}
                          <span className="text-[#a0a0a0] font-medium">{form.clientName}</span>.
                          Kısa süre içinde sizi arayarak randevunuzu onaylayacağız.
                        </p>
                      </motion.div>

                      {/* Confirmation card */}
                      <motion.div
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.42 }}
                        className="mt-6 w-full bg-[#0f0f0f] border border-[#1e1e1e] rounded-sm overflow-hidden"
                      >
                        {[
                          { label: "Hizmet", value: selectedService?.name ?? "—" },
                          { label: "Ücret", value: selectedService ? formatPrice(selectedService.price) : "—" },
                          { label: "Tarih", value: formatDateTR(form.selectedDate) },
                          { label: "Saat", value: form.selectedTime ?? "—" },
                          { label: "Telefon", value: form.clientPhone },
                        ].map((row, i, arr) => (
                          <div
                            key={row.label}
                            className={`flex items-center justify-between px-4 py-3 text-sm ${
                              i < arr.length - 1 ? "border-b border-[#161616]" : ""
                            }`}
                          >
                            <span className="text-[#505050]">{row.label}</span>
                            <span className="text-white font-medium">{row.value}</span>
                          </div>
                        ))}
                      </motion.div>

                      <motion.button
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.56 }}
                        onClick={handleClose}
                        className="mt-6 w-full py-3.5 border border-[#242424] text-[#808080] text-sm tracking-wider uppercase rounded-sm hover:border-[#404040] hover:text-white transition-all duration-200"
                      >
                        Kapat
                      </motion.button>
                    </motion.div>

                  ) : (

                    /* ════ BOOKING FORM ════ */
                    <motion.div
                      key="form"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="p-6 space-y-8"
                    >

                      {/* ── Section 1: Service Selection ── */}
                      <section>
                        <SectionLabel n={1}>Hizmet Seçin</SectionLabel>

                        <div className="flex flex-col gap-2.5">
                          {SERVICES.map((service) => {
                            const Icon = ICON_MAP[service.id] || Scissors;
                            const isSelected = form.selectedServiceId === service.id;

                            return (
                              <motion.button
                                key={service.id}
                                whileTap={{ scale: 0.99 }}
                                onClick={() => {
                                  update({ selectedServiceId: service.id, selectedTime: null });
                                  clearError("selectedServiceId");
                                }}
                                className={`relative w-full text-left p-4 rounded-sm border transition-all duration-200 ${
                                  isSelected
                                    ? "border-[#c9a84c] bg-[#c9a84c]/[0.06]"
                                    : "border-[#1e1e1e] bg-[#0d0d0d] hover:border-[#2c2c2c] hover:bg-[#0f0f0f]"
                                }`}
                              >
                                <div className="flex items-center gap-3.5">
                                  {/* Icon badge */}
                                  <div
                                    className={`w-9 h-9 rounded-sm flex items-center justify-center flex-shrink-0 transition-colors duration-200 ${
                                      isSelected ? "bg-[#c9a84c]/20" : "bg-[#161616]"
                                    }`}
                                  >
                                    <Icon
                                      className={`w-4 h-4 ${isSelected ? "text-[#c9a84c]" : "text-[#4a4a4a]"}`}
                                      strokeWidth={1.5}
                                    />
                                  </div>

                                  {/* Text */}
                                  <div className="flex-1 min-w-0">
                                    <p className={`font-semibold text-sm ${isSelected ? "text-white" : "text-[#c8c8c8]"}`}>
                                      {service.name}
                                    </p>
                                    <p className="text-[#4e4e4e] text-xs leading-snug mt-0.5">
                                      {service.subtitle}
                                    </p>
                                  </div>

                                  {/* Price + duration + checkmark */}
                                  <div className="flex flex-col items-end gap-1.5 flex-shrink-0">
                                    <span
                                      className={`text-sm font-bold tabular-nums ${
                                        isSelected ? "text-white" : "text-[#c8c8c8]"
                                      }`}
                                    >
                                      {formatPrice(service.price)}
                                    </span>
                                    <span className={`text-xs ${isSelected ? "text-[#c9a84c]" : "text-[#4a4a4a]"}`}>
                                      ~{service.duration} dk
                                    </span>
                                    <AnimatePresence>
                                      {isSelected && (
                                        <motion.div
                                          initial={{ scale: 0, opacity: 0 }}
                                          animate={{ scale: 1, opacity: 1 }}
                                          exit={{ scale: 0, opacity: 0 }}
                                          transition={{ type: "spring", stiffness: 300, damping: 20 }}
                                          className="w-5 h-5 rounded-full bg-[#c9a84c] flex items-center justify-center"
                                        >
                                          <Check className="w-3 h-3 text-black" strokeWidth={2.5} />
                                        </motion.div>
                                      )}
                                    </AnimatePresence>
                                  </div>
                                </div>
                              </motion.button>
                            );
                          })}
                        </div>

                        <AnimatePresence>
                          {fieldErrors.selectedServiceId && (
                            <motion.p
                              initial={{ opacity: 0, y: -4 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0 }}
                              className="flex items-center gap-1.5 text-red-400 text-xs mt-2"
                            >
                              <AlertCircle className="w-3 h-3" />
                              {fieldErrors.selectedServiceId}
                            </motion.p>
                          )}
                        </AnimatePresence>
                      </section>

                      {/* ── Section 2: Date & Time ── */}
                      <section>
                        <SectionLabel n={2}>Tarih ve Saat Seçin</SectionLabel>

                        <div className="space-y-4">
                          {/* Date input */}
                          <Field
                            icon={CalendarDays}
                            label="Tarih"
                            error={fieldErrors.selectedDate}
                          >
                            <input
                              type="date"
                              min={getTodayString()}
                              value={form.selectedDate}
                              onChange={(e) => {
                                update({ selectedDate: e.target.value, selectedTime: null });
                                clearError("selectedDate");
                              }}
                              className={`w-full bg-[#0d0d0d] border rounded-sm px-4 py-3 text-sm text-white outline-none transition-all duration-200 focus:ring-1 [color-scheme:dark] cursor-pointer ${
                                fieldErrors.selectedDate
                                  ? "border-red-500/50 focus:border-red-500/60 focus:ring-red-500/15"
                                  : "border-[#1e1e1e] focus:border-[#c9a84c]/50 focus:ring-[#c9a84c]/10"
                              }`}
                            />
                          </Field>

                          {/* Time slots */}
                          <Field
                            icon={Clock}
                            label="Saat"
                            error={fieldErrors.selectedTime}
                          >
                            {!form.selectedDate ? (
                              <p className="text-xs text-[#3a3a3a] pl-0.5">
                                Önce bir tarih seçin.
                              </p>
                            ) : loadingSlots ? (
                              <div className="space-y-2.5">
                                <div className="flex items-center gap-2 text-[#606060] text-xs">
                                  <Loader2 className="w-3.5 h-3.5 animate-spin text-[#c9a84c]" />
                                  <span>Dolu saatler kontrol ediliyor…</span>
                                </div>
                                <div className="grid grid-cols-5 gap-1.5" aria-busy="true">
                                  {TIME_SLOTS.map((slot) => (
                                    <div
                                      key={slot}
                                      className="h-10 rounded-sm bg-[#121212] border border-[#1a1a1a] animate-pulse"
                                      aria-hidden
                                    />
                                  ))}
                                </div>
                              </div>
                            ) : slotsFetchError ? (
                              <p className="text-xs text-amber-500/90 flex items-start gap-2 leading-relaxed">
                                <AlertCircle className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
                                {slotsFetchError}
                              </p>
                            ) : (
                              <>
                                <div className="grid grid-cols-5 gap-1.5">
                                  {TIME_SLOTS.map((slot) => {
                                    const booked = bookedTimes.has(slot);
                                    const active = form.selectedTime === slot && !booked;

                                    if (booked) {
                                      return (
                                        <button
                                          key={slot}
                                          type="button"
                                          disabled
                                          title="Bu saat dolu"
                                          className="py-2.5 text-xs rounded-sm border font-medium border-[#1a1a1a] bg-[#080808] text-[#353535] opacity-50 cursor-not-allowed line-through decoration-[#454545] decoration-1"
                                        >
                                          {slot}
                                        </button>
                                      );
                                    }

                                    return (
                                      <motion.button
                                        key={slot}
                                        type="button"
                                        whileTap={{ scale: 0.95 }}
                                        onClick={() => {
                                          update({ selectedTime: slot });
                                          clearError("selectedTime");
                                        }}
                                        className={`py-2.5 text-xs rounded-sm border font-medium transition-all duration-150 ${
                                          active
                                            ? "bg-[#c9a84c] border-[#c9a84c] text-black"
                                            : "border-[#1e1e1e] text-[#707070] hover:border-[#c9a84c]/30 hover:text-white hover:bg-[#0f0f0f]"
                                        }`}
                                      >
                                        {slot}
                                      </motion.button>
                                    );
                                  })}
                                </div>
                                {bookedTimes.size > 0 && (
                                  <p className="text-[10px] text-[#454545] mt-2 tracking-wide">
                                    Üstü çizili saatler doludur.
                                  </p>
                                )}
                              </>
                            )}
                          </Field>
                        </div>
                      </section>

                      {/* ── Section 3: Client Details ── */}
                      <section>
                        <SectionLabel n={3}>İletişim Bilgileri</SectionLabel>

                        <div className="space-y-3">
                          <Field icon={User} label="Ad Soyad" required error={fieldErrors.clientName}>
                            <input
                              type="text"
                              placeholder="Ahmet Yılmaz"
                              value={form.clientName}
                              onChange={(e) => {
                                update({ clientName: e.target.value });
                                clearError("clientName");
                              }}
                              className={`w-full bg-[#0d0d0d] border rounded-sm px-4 py-3 text-sm text-white placeholder-[#333] outline-none transition-all duration-200 focus:ring-1 ${
                                fieldErrors.clientName
                                  ? "border-red-500/50 focus:border-red-500/60 focus:ring-red-500/15"
                                  : "border-[#1e1e1e] focus:border-[#c9a84c]/50 focus:ring-[#c9a84c]/10"
                              }`}
                            />
                          </Field>

                          <Field
                            icon={Phone}
                            label="Telefon Numarası"
                            required
                            error={fieldErrors.clientPhone}
                          >
                            <div className="relative">
                              <input
                                type="tel"
                                inputMode="numeric"
                                autoComplete="tel"
                                placeholder="0 535 237 36 23"
                                maxLength={15}
                                value={form.clientPhone}
                                onChange={(e) => {
                                  update({ clientPhone: formatPhoneInput(e.target.value) });
                                  clearError("clientPhone");
                                }}
                                className={`w-full bg-[#0d0d0d] border rounded-sm px-4 py-3 pr-10 text-sm text-white placeholder-[#333] outline-none transition-all duration-200 focus:ring-1 tabular-nums ${
                                  fieldErrors.clientPhone
                                    ? "border-red-500/50 focus:border-red-500/60 focus:ring-red-500/15"
                                    : "border-[#1e1e1e] focus:border-[#c9a84c]/50 focus:ring-[#c9a84c]/10"
                                }`}
                              />
                              <AnimatePresence>
                                {isPhoneValid(form.clientPhone) && (
                                  <motion.div
                                    initial={{ opacity: 0, scale: 0.6 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    exit={{ opacity: 0, scale: 0.6 }}
                                    className="absolute right-3 top-1/2 -translate-y-1/2"
                                  >
                                    <Check className="w-4 h-4 text-emerald-500" strokeWidth={2.5} />
                                  </motion.div>
                                )}
                              </AnimatePresence>
                            </div>
                            <p className="text-[10px] text-[#3a3a3a] mt-1.5 tracking-wide">
                              Format: 0 5XX XXX XX XX
                            </p>
                          </Field>
                        </div>
                      </section>

                      {/* ── Live Booking Summary ── */}
                      <section>
                        <SectionLabel n={4}>Randevu Özeti</SectionLabel>

                        <div className="bg-[#0d0d0d] border border-[#1e1e1e] rounded-sm overflow-hidden">
                          {[
                            {
                              label: "Hizmet",
                              value: selectedService?.name,
                              ready: !!form.selectedServiceId,
                            },
                            {
                              label: "Tarih",
                              value: formatDateTR(form.selectedDate),
                              ready: !!form.selectedDate,
                            },
                            {
                              label: "Saat",
                              value: form.selectedTime,
                              ready: !!form.selectedTime,
                            },
                            {
                              label: "Süre",
                              value: selectedService ? `~${selectedService.duration} dakika` : null,
                              ready: !!form.selectedServiceId,
                            },
                            {
                              label: "Ücret",
                              value: selectedService ? formatPrice(selectedService.price) : null,
                              ready: !!form.selectedServiceId,
                            },
                          ].map((row, i, arr) => (
                            <div
                              key={row.label}
                              className={`flex items-center justify-between px-4 py-3 transition-colors duration-300 ${
                                i < arr.length - 1 ? "border-b border-[#161616]" : ""
                              } ${row.ready ? "bg-transparent" : ""}`}
                            >
                              <span className="text-[#505050] text-sm">{row.label}</span>
                              <AnimatePresence mode="wait">
                                {row.ready && row.value ? (
                                  <motion.span
                                    key="value"
                                    initial={{ opacity: 0, x: 6 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: -6 }}
                                    transition={{ duration: 0.18 }}
                                    className="text-white text-sm font-medium text-right max-w-[60%]"
                                  >
                                    {row.value}
                                  </motion.span>
                                ) : (
                                  <motion.span
                                    key="empty"
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    exit={{ opacity: 0 }}
                                    className="text-[#2e2e2e] text-sm"
                                  >
                                    —
                                  </motion.span>
                                )}
                              </AnimatePresence>
                            </div>
                          ))}

                          {/* Readiness indicator */}
                          <div
                            className={`flex items-center gap-2 px-4 py-3 border-t border-[#161616] transition-colors duration-500 ${
                              summaryReady ? "bg-[#c9a84c]/[0.05]" : ""
                            }`}
                          >
                            <div
                              className={`w-1.5 h-1.5 rounded-full transition-colors duration-400 ${
                                summaryReady ? "bg-[#c9a84c]" : "bg-[#2a2a2a]"
                              }`}
                            />
                            <span
                              className={`text-xs tracking-wider transition-colors duration-300 ${
                                summaryReady ? "text-[#c9a84c]" : "text-[#363636]"
                              }`}
                            >
                              {summaryReady ? "Randevunuz onaya hazır" : "Tüm alanları doldurun"}
                            </span>
                          </div>
                        </div>
                      </section>

                      {/* ── DB error banner ── */}
                      <AnimatePresence>
                        {dbError && (
                          <motion.div
                            initial={{ opacity: 0, y: -6 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -6 }}
                            className="flex items-start gap-3 px-4 py-3 bg-red-500/[0.07] border border-red-500/20 rounded-sm"
                          >
                            <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" />
                            <div>
                              <p className="text-red-400 text-sm font-medium">Hata oluştu</p>
                              <p className="text-red-400/70 text-xs mt-0.5">{dbError}</p>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>

                      {/* ── Confirm button ── */}
                      <div className="pb-2">
                        <motion.button
                          onClick={handleConfirm}
                          disabled={isSubmitting || (!canConfirm && submitAttempted)}
                          whileTap={canConfirm ? { scale: 0.99 } : {}}
                          className={`relative w-full py-4 rounded-sm font-semibold text-sm tracking-wider uppercase transition-all duration-300 overflow-hidden ${
                            canConfirm
                              ? "bg-[#c9a84c] text-black hover:bg-[#e2c174] cursor-pointer"
                              : "bg-[#141414] text-[#404040] cursor-not-allowed border border-[#1e1e1e]"
                          }`}
                        >
                          {/* Animated fill when ready */}
                          {canConfirm && (
                            <motion.div
                              layoutId="btn-glow"
                              className="absolute inset-0 bg-[#e2c174]/20 pointer-events-none"
                              initial={false}
                            />
                          )}

                          <AnimatePresence mode="wait">
                            {isSubmitting ? (
                              <motion.span
                                key="loading"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                className="flex items-center justify-center gap-2"
                              >
                                <Loader2 className="w-4 h-4 animate-spin" />
                                Randevu oluşturuluyor...
                              </motion.span>
                            ) : (
                              <motion.span
                                key="label"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                              >
                                Randevuyu Onayla
                              </motion.span>
                            )}
                          </AnimatePresence>
                        </motion.button>

                        {/* Helper text when incomplete */}
                        <AnimatePresence>
                          {!canConfirm && submitAttempted && (
                            <motion.p
                              initial={{ opacity: 0, y: -4 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0 }}
                              className="text-center text-xs text-[#606060] mt-3"
                            >
                              Lütfen tüm alanları eksiksiz doldurun.
                            </motion.p>
                          )}
                        </AnimatePresence>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
