"use client";

import { Scissors, MapPin, Phone, Clock, Globe, Share2 } from "lucide-react";

export default function Footer() {
  return (
    <footer id="iletisim" className="bg-[#0a0a0a] border-t border-[#141414]">
      <div className="max-w-7xl mx-auto px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 mb-12">
          <div>
            <div className="flex items-center gap-2.5 mb-4">
              <div className="w-8 h-8 rounded-full bg-[#c9a84c]/10 border border-[#c9a84c]/30 flex items-center justify-center">
                <Scissors className="w-4 h-4 text-[#c9a84c]" strokeWidth={1.5} />
              </div>
              <span
                className="text-lg font-bold tracking-wide uppercase text-white"
                style={{ fontFamily: "var(--font-playfair)" }}
              >
                Furkan Şimşir
              </span>
            </div>
            <p className="text-[#606060] text-sm leading-relaxed max-w-xs">
              Modern beyefendi için premium erkek bakımı. Her kesimde ustalık,
              her ziyarette mükemmellik.
            </p>
            <div className="flex items-center gap-3 mt-6">
              {[Globe, Share2].map((Icon, i) => (
                <a
                  key={i}
                  href="#"
                  className="w-9 h-9 rounded-sm bg-[#141414] border border-[#242424] flex items-center justify-center text-[#606060] hover:text-[#c9a84c] hover:border-[#c9a84c]/30 transition-all duration-200"
                >
                  <Icon className="w-4 h-4" strokeWidth={1.5} />
                </a>
              ))}
            </div>
          </div>

          <div>
            <h4 className="text-white font-semibold text-sm tracking-widest uppercase mb-5">
              Bize Ulaşın
            </h4>
            <ul className="space-y-3">
              {[
                {
                  icon: MapPin,
                  text: "Reşadiye Mahallesi, Yunus Emre Caddesi, 5. Sokak No:2, Furkan Şimşir Berber",
                },
                { icon: Phone, text: "0 552 663 85 65" },
                { icon: Clock, text: "Pzt–Cmt: 10:00 – 21:00" },
              ].map(({ icon: Icon, text }, i) => (
                <li key={i} className="flex items-start gap-3">
                  <Icon className="w-4 h-4 text-[#c9a84c] mt-0.5 flex-shrink-0" strokeWidth={1.5} />
                  <span className="text-[#606060] text-sm">{text}</span>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-white font-semibold text-sm tracking-widest uppercase mb-5">
              Hızlı Bağlantılar
            </h4>
            <ul className="space-y-2.5">
              {[
                { label: "Hizmetler", href: "#hizmetler" },
                { label: "Galeri", href: "#galeri" },
                { label: "Yorumlar", href: "#yorumlar" },
                { label: "Randevu Al", href: "#" },
              ].map((item) => (
                <li key={item.label}>
                  <a
                    href={item.href}
                    className="text-[#606060] text-sm hover:text-[#c9a84c] transition-colors duration-200"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="border-t border-[#141414] pt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-[#404040] text-xs tracking-wider">
            © 2026 Furkan Şimşir Berber. Tüm hakları saklıdır.
          </p>
          <p className="text-[#404040] text-xs tracking-wider">
            Ustalıkla tasarlandı.
          </p>
        </div>
      </div>
    </footer>
  );
}
