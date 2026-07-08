import { createClient } from "@supabase/supabase-js";

export interface AppointmentAdminRow {
  id: string;
  created_at: string;
  service_name: string;
  client_name: string;
  client_phone: string;
  appointment_date: string;
  appointment_time: string;
}

function getEnv() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key || url === "your-project-url") return null;
  return { url, key };
}

/**
 * Sunucu bileşenleri için: tüm randevuları tarih + saate göre sıralı getirir (en yakın önce).
 */
export async function fetchAppointmentsChronological(): Promise<{
  data: AppointmentAdminRow[];
  error: string | null;
}> {
  const env = getEnv();
  if (!env) {
    return { data: [], error: "Supabase ortam değişkenleri tanımlı değil." };
  }

  const supabase = createClient(env.url, env.key);

  const { data, error } = await supabase
    .from("appointments")
    .select("id, created_at, service_name, client_name, client_phone, appointment_date, appointment_time")
    .order("appointment_date", { ascending: true })
    .order("appointment_time", { ascending: true });

  if (error) {
    console.error("[Supabase] yönetim listesi:", error.message);
    return { data: [], error: error.message };
  }

  const rows = (data ?? []) as AppointmentAdminRow[];

  // Metin saatleri için güvenli sıralama (ör. "9:30" / "09:00")
  const normalized = [...rows].sort((a, b) => {
    const da = `${a.appointment_date}T${normalizeTimeForSort(a.appointment_time)}`;
    const db = `${b.appointment_date}T${normalizeTimeForSort(b.appointment_time)}`;
    return da.localeCompare(db);
  });

  return { data: normalized, error: null };
}

function normalizeTimeForSort(t: string): string {
  const m = String(t).trim().match(/^(\d{1,2}):(\d{2})/);
  if (!m) return "00:00:00";
  return `${m[1].padStart(2, "0")}:${m[2]}:00`;
}
