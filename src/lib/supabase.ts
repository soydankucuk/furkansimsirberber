import { createClient, SupabaseClient, type Session } from "@supabase/supabase-js";
import type { Appointment, AppointmentStatus } from "./types";

// ─── Lazy singleton — only instantiated on first call (client-side safe) ─────
let _client: SupabaseClient | null = null;

function getClient(): SupabaseClient {
  if (_client) return _client;

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key || url === "your-project-url") {
    throw new Error(
      "Supabase bağlantısı kurulamadı. " +
        "NEXT_PUBLIC_SUPABASE_URL ve NEXT_PUBLIC_SUPABASE_ANON_KEY " +
        "değerlerini .env.local dosyasına ekleyin."
    );
  }

  _client = createClient(url, key);
  return _client;
}

// ─── Typed row for the appointments table ────────────────────────────────────
export interface AppointmentRow {
  service_name: string;
  client_name: string;
  client_phone: string;
  appointment_date: string; // YYYY-MM-DD
  appointment_time: string; // HH:MM
}

/** Normalizes DB time strings ("09:00:00", "9:30") to slot keys "09:00", "09:30". */
function normalizeSlotTime(raw: string | null | undefined): string {
  if (raw == null || raw === "") return "";
  const s = String(raw).trim();
  const m = s.match(/^(\d{1,2}):(\d{2})/);
  if (m) return `${m[1].padStart(2, "0")}:${m[2]}`;
  return s.length >= 5 ? s.slice(0, 5) : s;
}

/**
 * Returns distinct appointment_time values already booked for this calendar day.
 *
 * Supabase SQL (run once if SELECT fails for anon):
 *
 * create policy "Herkese açık dolu saatleri okuma"
 *   on public.appointments for select to anon using (true);
 */
export async function fetchBookedTimesForDate(
  appointmentDate: string
): Promise<{ times: string[]; error: string | null }> {
  try {
    const supabase = getClient();
    const { data, error } = await supabase
      .from("appointments")
      .select("appointment_time")
      .eq("appointment_date", appointmentDate);

    if (error) {
      console.error("[Supabase] fetch booked times:", error.message);
      return { times: [], error: error.message };
    }

    const normalized = (data ?? [])
      .map((row: { appointment_time: string }) => normalizeSlotTime(row.appointment_time))
      .filter(Boolean);

    return { times: [...new Set(normalized)], error: null };
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Bilinmeyen hata";
    console.error("[Supabase] fetch booked times:", msg);
    return { times: [], error: msg };
  }
}

// ─── Auth ─────────────────────────────────────────────────────────────────────

export async function signIn(
  email: string,
  password: string
): Promise<{ session: Session | null; error: string | null }> {
  try {
    const { data, error } = await getClient().auth.signInWithPassword({ email, password });
    if (error) return { session: null, error: error.message };
    return { session: data.session, error: null };
  } catch (err) {
    return { session: null, error: err instanceof Error ? err.message : "Giriş başarısız" };
  }
}

export async function signOut(): Promise<void> {
  await getClient().auth.signOut();
}

export async function getAuthSession(): Promise<Session | null> {
  const { data } = await getClient().auth.getSession();
  return data.session;
}

/** Returns a cleanup function that unsubscribes from auth state changes. */
export function subscribeToAuthChanges(
  callback: (session: Session | null) => void
): () => void {
  const {
    data: { subscription },
  } = getClient().auth.onAuthStateChange((_, session) => callback(session));
  return () => subscription.unsubscribe();
}

// ─── Admin: appointments scoped to a single calendar day ─────────────────────
//
// Requires a `status` column on `public.appointments` (see
// scripts/add-appointment-status.sql for the one-time migration + RLS
// policies needed for the admin dashboard to read/write it).

const APPOINTMENT_COLUMNS =
  "id, created_at, service_name, client_name, client_phone, appointment_date, appointment_time, status";

export async function fetchAppointmentsByDate(
  appointmentDate: string
): Promise<{ data: Appointment[]; error: string | null }> {
  try {
    const { data, error } = await getClient()
      .from("appointments")
      .select(APPOINTMENT_COLUMNS)
      .eq("appointment_date", appointmentDate)
      .order("appointment_time", { ascending: true });

    if (error) {
      console.error("[Supabase] fetch appointments by date:", error.message);
      return { data: [], error: error.message };
    }

    const rows = (data ?? []).map((row) => ({
      ...row,
      status: (row.status ?? "pending") as AppointmentStatus,
    })) as Appointment[];

    return { data: rows, error: null };
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Bilinmeyen hata";
    console.error("[Supabase] fetch appointments by date:", msg);
    return { data: [], error: msg };
  }
}

export async function updateAppointmentStatus(
  id: string,
  status: AppointmentStatus
): Promise<{ error: string | null }> {
  try {
    const { error } = await getClient().from("appointments").update({ status }).eq("id", id);
    if (error) {
      console.error("[Supabase] update appointment status:", error.message);
      return { error: error.message };
    }
    return { error: null };
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Bilinmeyen hata";
    console.error("[Supabase] update appointment status:", msg);
    return { error: msg };
  }
}

/**
 * Subscribes to Realtime changes for a single calendar day so the dashboard
 * stays in sync if an appointment is created/edited elsewhere (e.g. a new
 * booking coming in from the public site while the panel is open).
 * Returns a cleanup function that removes the channel.
 */
export function subscribeToAppointmentsForDate(
  appointmentDate: string,
  onChange: () => void
): () => void {
  const supabase = getClient();
  const channel = supabase
    .channel(`appointments-${appointmentDate}`)
    .on(
      "postgres_changes",
      {
        event: "*",
        schema: "public",
        table: "appointments",
        filter: `appointment_date=eq.${appointmentDate}`,
      },
      () => onChange()
    )
    .subscribe();

  return () => {
    supabase.removeChannel(channel);
  };
}

// ─── Public helper ───────────────────────────────────────────────────────────
export async function insertAppointment(
  data: AppointmentRow
): Promise<{ error: string | null }> {
  try {
    const supabase = getClient();
    const { error } = await supabase.from("appointments").insert(data);

    if (error) {
      console.error("[Supabase] insert error:", error.message);
      return { error: error.message };
    }

    return { error: null };
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Bilinmeyen hata";
    console.error("[Supabase] client error:", msg);
    return { error: msg };
  }
}
