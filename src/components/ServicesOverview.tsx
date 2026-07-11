"use client";

import { motion, Variants } from "framer-motion";
import { Scissors, Wind, Sparkles, Baby, ArrowRight } from "lucide-react";
import { SERVICES, formatPrice } from "@/lib/data";

const iconMap: Record<string, React.ComponentType<{ className?: string; strokeWidth?: number }>> = {
  haircut: Scissors,
  beard: Wind,
  combo: Scissors,
  skincare: Sparkles,
  kids: Baby,
};

const containerVariants: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.12 } },
};

const cardVariants: Variants = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" as const } },
};

interface ServicesOverviewProps {
  onBookClick: () => void;
}

export default function ServicesOverview({ onBookClick }: ServicesOverviewProps) {
  return (
    <section id="hizmetler" className="py-28 bg-[#080808]">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="max-w-lg mb-16"
        >
          <span className="text-xs tracking-widest uppercase text-[#c9a84c] font-medium mb-3 block">
            Hizmetlerimiz
          </span>
          <h2
            className="text-4xl lg:text-5xl font-bold text-white mb-4"
            style={{ fontFamily: "var(--font-playfair)" }}
          >
            Modern Beyefendi için Tasarlandı
          </h2>
          <p className="text-[#a0a0a0] leading-relaxed">
            Her hizmet, premium aletler ve ürünlerle titizlikle gerçekleştirilir.
            Randevu alırken ihtiyacınıza en uygun seçeneği belirleyin.
          </p>
        </motion.div>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-50px" }}
          className="grid grid-cols-1 sm:grid-cols-3 gap-4"
        >
          {SERVICES.map((service) => {
            const Icon = iconMap[service.id] || Scissors;
            return (
              <motion.div
                key={service.id}
                variants={cardVariants}
                whileHover={{ y: -4 }}
                onClick={onBookClick}
                className="group relative bg-[#0f0f0f] border border-[#1a1a1a] hover:border-[#c9a84c]/30 rounded-sm p-6 cursor-pointer transition-all duration-300 overflow-hidden"
              >
                <div className="absolute inset-0 bg-gradient-to-br from-[#c9a84c]/0 group-hover:from-[#c9a84c]/[0.03] transition-all duration-500 pointer-events-none" />

                <div className="w-10 h-10 rounded-sm bg-[#c9a84c]/10 flex items-center justify-center group-hover:bg-[#c9a84c]/15 transition-colors duration-300 mb-5">
                  <Icon className="w-5 h-5 text-[#c9a84c]" strokeWidth={1.5} />
                </div>

                <div className="flex items-start justify-between gap-3 mb-2">
                  <h3 className="text-white font-semibold text-lg group-hover:text-[#e2c174] transition-colors duration-200">
                    {service.name}
                  </h3>
                  <span className="flex-shrink-0 text-sm font-bold text-[#c9a84c] tabular-nums">
                    {formatPrice(service.price)}
                  </span>
                </div>
                <p className="text-[#606060] text-sm leading-relaxed mb-4">
                  {service.subtitle}
                </p>

                <div className="flex items-center justify-between">
                  <span className="text-xs text-[#606060] tracking-wider">
                    ~{service.duration} dk
                  </span>
                  <ArrowRight className="w-4 h-4 text-[#c9a84c] opacity-0 group-hover:opacity-100 transition-all duration-200 -translate-x-2 group-hover:translate-x-0" />
                </div>
              </motion.div>
            );
          })}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="mt-12 text-center"
        >
          <button
            onClick={onBookClick}
            className="inline-flex items-center gap-2 px-8 py-4 border border-[#c9a84c]/40 text-[#c9a84c] text-sm font-medium tracking-wider uppercase rounded-sm hover:bg-[#c9a84c] hover:text-black transition-all duration-300"
          >
            Randevu Al
            <ArrowRight className="w-4 h-4" />
          </button>
        </motion.div>
      </div>
    </section>
  );
}
