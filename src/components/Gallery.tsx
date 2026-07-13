"use client";

import Image from "next/image";
import { motion } from "framer-motion";

const galleryImages = [
  {
    id: 1,
    url: "/images/gallery-trophy.jpg",
    label: "Şampiyon Berber",
    span: "col-span-1 row-span-2",
  },
  {
    id: 2,
    url: "/images/gallery-shop-interior.jpg",
    label: "Atölyemiz",
    span: "col-span-1 row-span-2",
  },
  {
    id: 3,
    url: "/images/gallery-backstage.jpg",
    label: "Sahne Arkası",
    span: "col-span-1 row-span-1",
  },
  {
    id: 4,
    url: "/images/gallery-competition-1.jpg",
    label: "Yarışma Sahnesi",
    span: "col-span-1 row-span-1",
  },
  {
    id: 5,
    url: "/images/gallery-award.jpg",
    label: "Ödül Töreni",
    span: "col-span-2 row-span-1",
  },
  {
    id: 6,
    url: "/images/gallery-competition-2.jpg",
    label: "Ekip Ruhu",
    span: "col-span-1 row-span-1",
  },
  {
    id: 7,
    url: "/images/gallery-equipment.jpg",
    label: "Profesyonel Ekipman",
    span: "col-span-1 row-span-1",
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

        <div className="grid grid-cols-2 lg:grid-cols-3 grid-flow-row-dense gap-3 auto-rows-[220px]">
          {galleryImages.map((img, index) => (
            <motion.div
              key={img.id}
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className={`relative overflow-hidden rounded-sm group ${img.span}`}
            >
              <Image
                src={img.url}
                alt={img.label}
                fill
                sizes="(max-width: 1024px) 50vw, 33vw"
                className="object-cover object-center transition-transform duration-700 group-hover:scale-105"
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
