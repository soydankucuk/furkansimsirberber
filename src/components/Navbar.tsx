"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X, Scissors, Lock } from "lucide-react";

interface NavbarProps {
  onBookClick: () => void;
}

const navLinks = [
  { label: "Hizmetler", href: "#hizmetler" },
  { label: "Galeri", href: "#galeri" },
  { label: "Yorumlar", href: "#yorumlar" },
  { label: "İletişim", href: "#iletisim" },
];

export default function Navbar({ onBookClick }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <>
      <motion.header
        initial={{ y: -80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
          scrolled
            ? "bg-[#080808]/95 backdrop-blur-xl border-b border-[#242424]"
            : "bg-transparent"
        }`}
      >
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="flex items-center justify-between py-4">
            <a href="#" className="flex items-center gap-2.5 group">
              <div className="w-8 h-8 rounded-full bg-[#c9a84c]/10 border border-[#c9a84c]/30 flex items-center justify-center group-hover:bg-[#c9a84c]/20 transition-all duration-300">
                <Scissors className="w-4 h-4 text-[#c9a84c]" strokeWidth={1.5} />
              </div>
              <span
                className="text-lg font-bold tracking-wide uppercase text-white"
                style={{ fontFamily: "var(--font-playfair)" }}
              >
                Furkan Şimşir
              </span>
            </a>

            <nav className="hidden md:flex items-center gap-8">
              {navLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  className="text-sm text-[#a0a0a0] hover:text-white tracking-wider uppercase transition-colors duration-200 relative group"
                >
                  {link.label}
                  <span className="absolute -bottom-0.5 left-0 w-0 h-px bg-[#c9a84c] group-hover:w-full transition-all duration-300" />
                </a>
              ))}
            </nav>

            <div className="hidden md:flex items-center gap-3">
              <button
                onClick={onBookClick}
                className="px-5 py-2.5 text-sm font-medium tracking-wider uppercase bg-[#c9a84c] text-black rounded-sm hover:bg-[#e2c174] active:scale-95 transition-all duration-200"
              >
                Randevu Al
              </button>
              <Link
                href="/admin"
                title="Yönetici Girişi"
                aria-label="Yönetici Girişi"
                className="w-10 h-10 flex items-center justify-center rounded-full border border-white/10 text-[#707070] hover:text-[#c9a84c] hover:border-[#c9a84c]/30 transition-all duration-200"
              >
                <Lock className="w-4 h-4" strokeWidth={1.5} />
              </Link>
            </div>

            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="md:hidden text-white p-2"
              aria-label="Menüyü aç"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </motion.header>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-40 bg-[#080808]/98 backdrop-blur-xl flex flex-col pt-24 px-8"
          >
            <nav className="flex flex-col gap-6">
              {navLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="text-2xl font-light tracking-widest uppercase text-white border-b border-[#1a1a1a] pb-6"
                >
                  {link.label}
                </a>
              ))}
              <button
                onClick={() => {
                  setMobileOpen(false);
                  onBookClick();
                }}
                className="mt-4 w-full py-4 text-sm font-medium tracking-widest uppercase bg-[#c9a84c] text-black rounded-sm"
              >
                Randevu Al
              </button>
              <Link
                href="/admin"
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-center gap-2 mt-2 py-3 text-xs tracking-widest uppercase text-[#606060] hover:text-[#c9a84c] transition-colors duration-200"
              >
                <Lock className="w-3.5 h-3.5" strokeWidth={1.5} />
                Yönetici Girişi
              </Link>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
