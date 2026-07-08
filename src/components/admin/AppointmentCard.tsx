"use client";

import { motion } from "framer-motion";
import {
  Clock,
  User,
  Phone,
  Scissors,
  CheckCircle2,
  XCircle,
  CheckCheck,
  Loader2,
} from "lucide-react";
import type { Appointment, AppointmentStatus } from "@/lib/types";

interface AppointmentCardProps {
  appointment: Appointment;
  isUpdating: boolean;
  onStatusChange: (id: string, status: AppointmentStatus) => void;
}

const STATUS_META: Record<
  AppointmentStatus,
  { label: string; dot: string; badge: string }
> = {
  pending: {
    label: "Beklemede",
    dot: "bg-amber-400",
    badge: "text-amber-300 bg-amber-400/10 border-amber-400/20",
  },
  approved: {
    label: "Onaylandı",
    dot: "bg-emerald-400",
    badge: "text-emerald-300 bg-emerald-400/10 border-emerald-400/20",
  },
  cancelled: {
    label: "İptal Edildi",
    dot: "bg-red-400",
    badge: "text-red-300 bg-red-400/10 border-red-400/20",
  },
  completed: {
    label: "Tamamlandı",
    dot: "bg-neutral-400",
    badge: "text-neutral-300 bg-neutral-400/10 border-neutral-400/20",
  },
};

function normalizeTime(raw: string): string {
  const m = String(raw).trim().match(/^(\d{1,2}):(\d{2})/);
  return m ? `${m[1].padStart(2, "0")}:${m[2]}` : raw;
}

interface ActionButtonConfig {
  status: AppointmentStatus;
  label: string;
  icon: typeof CheckCircle2;
  activeClasses: string;
  idleClasses: string;
}

const ACTIONS: ActionButtonConfig[] = [
  {
    status: "approved",
    label: "Onayla",
    icon: CheckCircle2,
    activeClasses: "bg-emerald-500 text-white shadow-emerald-500/30",
    idleClasses:
      "bg-emerald-400/[0.08] text-emerald-300 border border-emerald-400/20 hover:bg-emerald-400/[0.14]",
  },
  {
    status: "cancelled",
    label: "İptal Et",
    icon: XCircle,
    activeClasses: "bg-red-500 text-white shadow-red-500/30",
    idleClasses:
      "bg-red-400/[0.08] text-red-300 border border-red-400/20 hover:bg-red-400/[0.14]",
  },
  {
    status: "completed",
    label: "Tamamlandı",
    icon: CheckCheck,
    activeClasses: "bg-neutral-500 text-white shadow-neutral-500/20",
    idleClasses:
      "bg-neutral-400/[0.08] text-neutral-300 border border-neutral-400/20 hover:bg-neutral-400/[0.14]",
  },
];

export default function AppointmentCard({
  appointment,
  isUpdating,
  onStatusChange,
}: AppointmentCardProps) {
  const meta = STATUS_META[appointment.status];

  return (
    <motion.li
      layout
      initial={{ opacity: 0, y: 12, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
      className="relative rounded-3xl border border-white/[0.08] bg-white/[0.04] backdrop-blur-xl shadow-[0_8px_30px_-10px_rgba(0,0,0,0.6)] p-5 overflow-hidden"
    >
      {/* Time + status */}
      <div className="flex items-start justify-between gap-3 mb-4">
        <div className="flex items-center gap-2.5">
          <div className="w-11 h-11 rounded-2xl bg-[#c9a84c]/10 border border-[#c9a84c]/20 flex items-center justify-center flex-shrink-0">
            <Clock className="w-5 h-5 text-[#c9a84c]" strokeWidth={1.75} />
          </div>
          <div>
            <p className="text-lg font-bold text-white leading-none tabular-nums">
              {normalizeTime(appointment.appointment_time)}
            </p>
            <p className="text-[11px] text-[#606060] mt-1">Randevu Saati</p>
          </div>
        </div>

        <span
          className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full border text-[10px] font-semibold tracking-wide ${meta.badge}`}
        >
          <span className={`w-1.5 h-1.5 rounded-full ${meta.dot}`} />
          {meta.label}
        </span>
      </div>

      {/* Client + service details */}
      <div className="space-y-2 rounded-2xl bg-black/20 border border-white/[0.05] p-3.5 mb-4">
        <div className="flex items-center gap-2.5">
          <User className="w-4 h-4 text-[#707070] flex-shrink-0" strokeWidth={1.5} />
          <span className="text-sm font-medium text-[#e8e8e8] truncate">
            {appointment.client_name}
          </span>
        </div>
        <a
          href={`tel:${appointment.client_phone.replace(/\s/g, "")}`}
          className="flex items-center gap-2.5"
        >
          <Phone className="w-4 h-4 text-[#707070] flex-shrink-0" strokeWidth={1.5} />
          <span className="text-sm text-[#c9a84c]">{appointment.client_phone}</span>
        </a>
        <div className="flex items-center gap-2.5">
          <Scissors className="w-4 h-4 text-[#707070] flex-shrink-0" strokeWidth={1.5} />
          <span className="text-sm text-[#a8a8a8] truncate">{appointment.service_name}</span>
        </div>
      </div>

      {/* Action controls */}
      <div className="grid grid-cols-3 gap-2">
        {ACTIONS.map((action) => {
          const Icon = action.icon;
          const isActive = appointment.status === action.status;
          const showSpinner = isUpdating;

          return (
            <motion.button
              key={action.status}
              type="button"
              whileTap={{ scale: 0.95 }}
              disabled={isUpdating}
              onClick={() => onStatusChange(appointment.id, action.status)}
              className={`flex flex-col items-center justify-center gap-1 py-2.5 rounded-2xl text-[11px] font-semibold transition-all duration-200 disabled:cursor-not-allowed ${
                isActive ? `${action.activeClasses} shadow-lg` : action.idleClasses
              } ${isUpdating && !isActive ? "opacity-40" : ""}`}
            >
              {showSpinner && isActive ? (
                <Loader2 className="w-4 h-4 animate-spin" strokeWidth={2} />
              ) : (
                <Icon className="w-4 h-4" strokeWidth={2} />
              )}
              <span className="leading-none">{action.label}</span>
            </motion.button>
          );
        })}
      </div>
    </motion.li>
  );
}
