import { Calendar, Clock, Phone, User, Scissors, AlertCircle } from "lucide-react";
import { fetchAppointmentsChronological } from "@/lib/supabase-admin";

export const dynamic = "force-dynamic";

function formatAppointmentDisplay(dateStr: string, timeStr: string): string {
  const d = new Date(`${dateStr}T12:00:00`);
  const datePart = d.toLocaleDateString("tr-TR", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
  const m = String(timeStr).trim().match(/^(\d{1,2}):(\d{2})/);
  const timePart = m ? `${m[1].padStart(2, "0")}:${m[2]}` : timeStr;
  return `${datePart} · ${timePart}`;
}

export default async function YonetimPage() {
  const { data, error } = await fetchAppointmentsChronological();

  return (
    <div className="min-h-dvh bg-[#0a0a0a] text-[#e8e8e8]">
      <header className="sticky top-0 z-10 border-b border-[#1e1e1e] bg-[#0a0a0a]/95 backdrop-blur-md px-4 py-4 pt-[max(1rem,env(safe-area-inset-top))]">
        <div className="mx-auto max-w-lg">
          <p className="text-[10px] font-semibold tracking-[0.2em] uppercase text-[#c9a84c] mb-1">
            Furkan Şimşir
          </p>
          <h1
            className="text-xl font-bold text-white leading-tight"
            style={{ fontFamily: "var(--font-playfair)" }}
          >
            Randevu Yönetimi
          </h1>
          <p className="text-xs text-[#606060] mt-1">
            Yaklaşan randevular önce gösterilir
          </p>
        </div>
      </header>

      <main className="mx-auto max-w-lg px-4 py-5 pb-10">
        {error ? (
          <div
            role="alert"
            className="flex gap-3 rounded-sm border border-red-500/25 bg-red-500/[0.06] p-4 text-sm"
          >
            <AlertCircle className="w-5 h-5 shrink-0 text-red-400" strokeWidth={1.5} />
            <div>
              <p className="font-medium text-red-300">Veri yüklenemedi</p>
              <p className="text-red-400/70 text-xs mt-1 leading-relaxed">
                {error}. Supabase RLS ile anon kullanıcıya{" "}
                <code className="text-red-300/90">appointments</code> tablosunda okuma izni
                verildiğinden emin olun.
              </p>
            </div>
          </div>
        ) : data.length === 0 ? (
          <div className="rounded-sm border border-dashed border-[#2a2a2a] bg-[#111]/80 px-6 py-14 text-center">
            <Scissors className="w-8 h-8 mx-auto text-[#3a3a3a] mb-3" strokeWidth={1.25} />
            <p className="text-[#808080] text-sm">Henüz kayıtlı randevu yok.</p>
          </div>
        ) : (
          <ul className="flex flex-col gap-3">
            {data.map((row) => (
              <li
                key={row.id}
                className="rounded-sm border border-[#1e1e1e] bg-[#121212] p-4 shadow-sm"
              >
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div className="flex items-center gap-2 min-w-0">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-sm bg-[#c9a84c]/10 border border-[#c9a84c]/20">
                      <Scissors className="h-4 w-4 text-[#c9a84c]" strokeWidth={1.5} />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs uppercase tracking-wider text-[#505050]">Hizmet</p>
                      <p className="font-semibold text-white text-sm leading-snug truncate">
                        {row.service_name}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="space-y-2.5 text-sm border-t border-[#1a1a1a] pt-3">
                  <div className="flex items-start gap-2.5">
                    <User className="w-4 h-4 text-[#505050] shrink-0 mt-0.5" strokeWidth={1.5} />
                    <div className="min-w-0">
                      <span className="text-[10px] uppercase tracking-wider text-[#505050] block">
                        Ad Soyad
                      </span>
                      <span className="text-[#d0d0d0]">{row.client_name}</span>
                    </div>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <Phone className="w-4 h-4 text-[#505050] shrink-0 mt-0.5" strokeWidth={1.5} />
                    <div className="min-w-0">
                      <span className="text-[10px] uppercase tracking-wider text-[#505050] block">
                        Telefon
                      </span>
                      <a
                        href={`tel:${row.client_phone.replace(/\s/g, "")}`}
                        className="text-[#c9a84c] hover:underline"
                      >
                        {row.client_phone}
                      </a>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-4 pt-1">
                    <div className="flex items-center gap-1.5 text-xs text-[#707070]">
                      <Calendar className="w-3.5 h-3.5 text-[#505050]" strokeWidth={1.5} />
                      <span>{formatAppointmentDisplay(row.appointment_date, row.appointment_time)}</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-xs text-[#505050]">
                      <Clock className="w-3.5 h-3.5" strokeWidth={1.5} />
                      <span>
                        Kayıt:{" "}
                        {new Date(row.created_at).toLocaleString("tr-TR", {
                          day: "numeric",
                          month: "short",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </main>
    </div>
  );
}
