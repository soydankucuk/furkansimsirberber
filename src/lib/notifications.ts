// ─────────────────────────────────────────────────────────────────────────────
// Push Notification Integration Point
//
// `notifyNewAppointment` is called by BookingModal immediately after a
// successful Supabase insert. Swap in your real service inside the TODO block.
//
// ── HOW TO ENABLE WITH ONESIGNAL ─────────────────────────────────────────────
// 1. Sign up at https://onesignal.com → create a "Web Push" app
// 2. Install: npm install react-onesignal
// 3. In src/app/layout.tsx add:
//      import OneSignal from "react-onesignal";
//      OneSignal.init({ appId: process.env.NEXT_PUBLIC_ONESIGNAL_APP_ID! });
// 4. Create a server-side API route: src/app/api/notify/route.ts
//    Call the OneSignal REST API there using your REST API Key.
// 5. Replace the TODO block below with a fetch to that route.
//
// ── HOW TO ENABLE WITH NATIVE WEB PUSH (no third-party) ─────────────────────
// 1. npm install web-push
// 2. Generate VAPID keys: node -e "require('web-push').generateVAPIDKeys()"
// 3. Subscribe the browser via:
//      navigator.serviceWorker.ready.then(reg =>
//        reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: VAPID_PUBLIC })
//      )
// 4. Save the subscription object server-side; send from an API route.
// ─────────────────────────────────────────────────────────────────────────────

export interface NewAppointmentPayload {
  service_name: string;
  client_name: string;
  client_phone: string;
  appointment_date: string;
  appointment_time: string;
}

/**
 * Fires a push notification to the barber on each new booking.
 * Currently a no-op placeholder — safe to call in production with no side effects.
 */
export async function notifyNewAppointment(
  appointment: NewAppointmentPayload
): Promise<void> {
  if (process.env.NODE_ENV === "development") {
    console.log("[Bildirim] Yeni randevu oluştu:", appointment);
  }

  // ── TODO: Replace this block ─────────────────────────────────────────────
  //
  // OneSignal (via your own API route):
  //
  // await fetch("/api/notify", {
  //   method: "POST",
  //   headers: { "Content-Type": "application/json" },
  //   body: JSON.stringify({
  //     title: "Yeni Randevu 💈",
  //     body: `${appointment.client_name} · ${appointment.service_name} · ${appointment.appointment_date} ${appointment.appointment_time}`,
  //   }),
  // });
  //
  // ─────────────────────────────────────────────────────────────────────────
}
