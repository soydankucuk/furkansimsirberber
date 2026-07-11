export interface Service {
  id: string;
  name: string;
  subtitle: string;
  duration: number; // dakika
  price: number; // TL
}

export interface BookingFormState {
  selectedServiceId: string | null;
  selectedDate: string; // YYYY-MM-DD
  selectedTime: string | null;
  clientName: string;
  clientPhone: string;
}

export interface Testimonial {
  id: string;
  name: string;
  rating: number;
  text: string;
  service: string;
}

// ─── Admin dashboard ─────────────────────────────────────────────────────────
export type AppointmentStatus = "pending" | "approved" | "cancelled" | "completed";

export interface Appointment {
  id: string;
  created_at: string;
  service_name: string;
  client_name: string;
  client_phone: string;
  appointment_date: string; // YYYY-MM-DD
  appointment_time: string; // HH:MM
  status: AppointmentStatus;
}
