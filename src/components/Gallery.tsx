"use client";

import { motion } from "framer-motion";

const galleryImages = [
  {
    id: 1,
    url: "https://images.unsplash.com/photo-1599351431202-1e0f0137899a?auto=format&fit=crop&w=800&q=80",
    label: "Klasik Taper",
    span: "col-span-1 row-span-2",
  },
  {
    id: 2,
    url: "https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=800&q=80",
    label: "Hassas Fade",
    span: "col-span-1 row-span-1",
  },
  {
    id: 3,
    url: "https://images.unsplash.com/photo-1622286342621-4bd786c2447c?auto=format&fit=crop&w=800&q=80",
    label: "Sakal Şekillendirme",
    span: "col-span-1 row-span-1",
  },
  {
    id: 4,
    url: "https://images.unsplash.com/photo-1585747860715-2ba37e788b70?auto=format&fit=crop&w=800&q=80",
    label: "Sıcak Havlu Tıraş",
    span: "col-span-2 row-span-1",
  },
];

export default function Gallery() {
  return (
    <section id="galeri" className="py-28 bg-[#0a0a0a]">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="max-w-lg mb-16"
        >
          <span className="text-xs tracking-widest uppercase text-[#c9a84c] font-medium mb-3 block">
            Çalışmalarımız
          </span>
          <h2
            className="text-4xl lg:text-5xl font-bold text-white mb-4"
            style={{ fontFamily: "var(--font-playfair)" }}
          >
            Ustalık Kendini Gösterir
          </h2>
          <p className="text-[#a0a0a0] leading-relaxed">
            Her kesim bir hikâye anlatır. Sunduğumuz her hizmette hassasiyet,
            sanatçılık ve özen.
          </p>
        </motion.div>

        <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 auto-rows-[220px]">
          {galleryImages.map((img, index) => (
            <motion.div
              key={img.id}
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className={`relative overflow-hidden rounded-sm group ${img.span}`}
            >
              <div
                className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-105"
                style={{ backgroundImage: `url('${img.url}')` }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              <div className="absolute bottom-4 left-4 opacity-0 group-hover:opacity-100 transition-all duration-300 translate-y-2 group-hover:translate-y-0">
                <span className="text-white font-medium text-sm tracking-wider uppercase">
                  {img.label}
                </span>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
