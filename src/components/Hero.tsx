"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowRight, Star } from "lucide-react";

interface HeroProps {
  onBookClick: () => void;
}

export default function Hero({ onBookClick }: HeroProps) {
  return (
    <section className="relative min-h-screen flex items-center overflow-hidden">
      <div className="absolute inset-0 z-0">
        <Image
          src="/images/hero-shave.jpg"
          alt="Furkan Şimşir sıcak havlu ve buharla sakal tıraşı yapıyor"
          fill
          preload
          sizes="100vw"
          className="object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#080808] via-[#080808]/85 to-[#080808]/40" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#080808] via-transparent to-[#080808]/30" />
      </div>

      <div className="absolute left-0 top-0 bottom-0 w-px bg-gradient-to-b from-transparent via-[#c9a84c]/30 to-transparent" />

      <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-8 pt-24 pb-20">
        <div className="max-w-2xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-[#c9a84c]/30 bg-[#c9a84c]/5 mb-8"
          >
            <Star className="w-3 h-3 text-[#c9a84c] fill-[#c9a84c]" />
            <span className="text-xs text-[#c9a84c] tracking-widest uppercase font-medium">
              Premium Erkek Bakımı
            </span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.35 }}
            className="text-5xl sm:text-6xl lg:text-7xl font-bold leading-[1.05] mb-6"
            style={{ fontFamily: "var(--font-playfair)" }}
          >
            Ustalığın{" "}
            <span className="gold-gradient">Sanatı.</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.5 }}
            className="text-lg text-[#a0a0a0] leading-relaxed mb-10 max-w-lg"
          >
            Hassasiyet gelenekle buluştuğunda. Usta berberlerimiz her detayda
            fark yaratan bir deneyim sunar.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.65 }}
            className="flex flex-col sm:flex-row items-start sm:items-center gap-4"
          >
            <button
              onClick={onBookClick}
              className="group flex items-center gap-2 px-8 py-4 bg-[#c9a84c] text-black font-semibold tracking-wider uppercase text-sm rounded-sm hover:bg-[#e2c174] active:scale-95 transition-all duration-200"
            >
              Randevu Al
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-200" />
            </button>
            <a
              href="#hizmetler"
              className="text-sm text-[#a0a0a0] hover:text-white tracking-wider uppercase transition-colors duration-200 underline underline-offset-4 decoration-[#c9a84c]/40 hover:decoration-[#c9a84c]"
            >
              Hizmetleri Gör
            </a>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.8 }}
            className="flex items-center gap-10 mt-16 pt-10 border-t border-[#1a1a1a]"
          >
            {[
              { value: "12+", label: "Yıl Deneyim" },
              { value: "5K+", label: "Mutlu Müşteri" },
              { value: "4.9★", label: "Ortalama Puan" },
            ].map((stat) => (
              <div key={stat.label}>
                <div
                  className="text-2xl font-bold text-white mb-0.5"
                  style={{ fontFamily: "var(--font-playfair)" }}
                >
                  {stat.value}
                </div>
                <div className="text-xs text-[#606060] tracking-wider uppercase">
                  {stat.label}
                </div>
              </div>
            ))}
          </motion.div>
        </div>
      </div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.2, duration: 0.6 }}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
      >
        <span className="text-[10px] tracking-widest uppercase text-[#606060]">Kaydır</span>
        <motion.div
          animate={{ y: [0, 6, 0] }}
          transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
          className="w-px h-8 bg-gradient-to-b from-[#c9a84c]/60 to-transparent"
        />
      </motion.div>
    </section>
  );
}
