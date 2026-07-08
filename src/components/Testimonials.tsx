"use client";

import { motion } from "framer-motion";
import { Star, Quote } from "lucide-react";
import { TESTIMONIALS } from "@/lib/data";

export default function Testimonials() {
  return (
    <section id="yorumlar" className="py-28 bg-[#080808] relative overflow-hidden">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-[#c9a84c]/[0.025] rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 lg:px-8 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <span className="text-xs tracking-widest uppercase text-[#c9a84c] font-medium mb-3 block">
            Müşteri Yorumları
          </span>
          <h2
            className="text-4xl lg:text-5xl font-bold text-white"
            style={{ fontFamily: "var(--font-playfair)" }}
          >
            Müşterilerimiz Ne Diyor?
          </h2>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {TESTIMONIALS.map((testimonial, index) => (
            <motion.div
              key={testimonial.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className="bg-[#0f0f0f] border border-[#1a1a1a] rounded-sm p-6 flex flex-col gap-4"
            >
              <Quote className="w-6 h-6 text-[#c9a84c]/50" strokeWidth={1.5} />
              <p className="text-[#a0a0a0] text-sm leading-relaxed flex-1">
                &ldquo;{testimonial.text}&rdquo;
              </p>
              <div>
                <div className="flex gap-0.5 mb-2">
                  {Array.from({ length: testimonial.rating }).map((_, i) => (
                    <Star key={i} className="w-3.5 h-3.5 text-[#c9a84c] fill-[#c9a84c]" />
                  ))}
                </div>
                <div className="font-semibold text-white text-sm">{testimonial.name}</div>
                <div className="text-xs text-[#606060] tracking-wide">{testimonial.service}</div>
              </div>
            </motion.div>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="mt-16 flex flex-wrap items-center justify-center gap-8 text-center"
        >
          {[
            { value: "500+", label: "5 yıldızlı yorum" },
            { value: "%98", label: "Tekrar gelen müşteri" },
            { value: "4.9", label: "Google puanı" },
          ].map((item) => (
            <div key={item.label} className="flex flex-col items-center">
              <span
                className="text-3xl font-bold gold-gradient"
                style={{ fontFamily: "var(--font-playfair)" }}
              >
                {item.value}
              </span>
              <span className="text-xs text-[#606060] tracking-widest uppercase mt-1">
                {item.label}
              </span>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
