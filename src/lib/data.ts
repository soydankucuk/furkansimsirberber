import { Service, Testimonial } from "./types";

export const SERVICES: Service[] = [
  {
    id: "haircut",
    name: "Sadece Saç Kesimi",
    subtitle: "Yüz şekline özel hassas kesim ve şekillendirme.",
    duration: 30,
  },
  {
    id: "beard",
    name: "Sadece Sakal Kesimi",
    subtitle: "Uzman sakal şekillendirme, sıcak havlu ve sakal yağı.",
    duration: 20,
  },
  {
    id: "combo",
    name: "Saç ve Sakal Kesimi",
    subtitle: "Tam paket bakım; saç ve sakal bir arada, premium deneyim.",
    duration: 50,
  },
];

export const TESTIMONIALS: Testimonial[] = [
  {
    id: "1",
    name: "Mert A.",
    rating: 5,
    text: "Şehrin en iyi berberi. Detaylara verilen özen ve atmosfer gerçekten üst düzey.",
    service: "Saç Kesimi",
  },
  {
    id: "2",
    name: "Kerem T.",
    rating: 5,
    text: "3 yıldır buradayım. Sakal şekillendirme her seferinde mükemmel çıkıyor.",
    service: "Sakal Kesimi",
  },
  {
    id: "3",
    name: "Burak Y.",
    rating: 5,
    text: "Online randevu aldım, bekleme yok, mükemmel kesim. Her şey pürüzsüz ve premium.",
    service: "Saç ve Sakal",
  },
  {
    id: "4",
    name: "Emre K.",
    rating: 5,
    text: "Sakal şekillendirme görünümümü tamamen değiştirdi. Gerçek ustalar bunlar.",
    service: "Sakal Kesimi",
  },
];

const SHOP_OPEN = 11;
const SHOP_CLOSE = 21;

export function generateTimeSlots(): string[] {
  const slots: string[] = [];
  for (let hour = SHOP_OPEN; hour < SHOP_CLOSE; hour++) {
    for (const minute of [0, 30]) {
      slots.push(
        `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`
      );
    }
  }
  return slots;
}

export function getTodayString(): string {
  return new Date().toISOString().split("T")[0];
}
